import type { RoboflowPrediction, YoloAnalysisResults, FrameData, RoboflowConfig } from '../types';

declare var tf: any; // Use global tf object from script tag

const MODEL_INPUT_SIZE = 640;
const TARGET_FPS = 15; // Can be higher with local processing
const CONFIDENCE_THRESHOLD = 0.5;

let model: any = null; // Cached model

const loadModel = async (modelUrl: string) => {
    if (model) return model;
    
    const loadedModel = await tf.loadGraphModel(modelUrl);
    model = loadedModel;
    
    // Warm-up call
    const warmupResult = loadedModel.execute(tf.zeros([1, MODEL_INPUT_SIZE, MODEL_INPUT_SIZE, 3]));
    tf.dispose(warmupResult);

    return loadedModel;
}

const postProcess = async (
    outputTensor: any, 
    videoWidth: number, 
    videoHeight: number,
    classNames: string[]
): Promise<RoboflowPrediction[]> => {
    const [boxes, scores, classes, validDetections] = await tf.image.combinedNonMaxSuppressionAsync(
        tf.expandDims(outputTensor.bbox, 0),
        tf.expandDims(outputTensor.class, 0),
        20, // max boxes
        20, // max boxes per class
        0.2, // iou threshold
        CONFIDENCE_THRESHOLD, // score threshold
    );

    const numDetections = validDetections.dataSync()[0];
    const boxData = boxes.dataSync();
    const scoreData = scores.dataSync();
    const classData = classes.dataSync();

    const predictions: RoboflowPrediction[] = [];
    for (let i = 0; i < numDetections; i++) {
        const bbox = boxData.slice(i * 4, (i + 1) * 4);
        const [y1, x1, y2, x2] = bbox;
        const width = (x2 - x1) * videoWidth;
        const height = (y2 - y1) * videoHeight;
        
        const classId = classData[i];
        
        predictions.push({
            x: (x1 * videoWidth) + (width / 2),
            y: (y1 * videoHeight) + (height / 2),
            width: width,
            height: height,
            class: classNames[classId] || 'unknown',
            confidence: scoreData[i],
            class_id: classId,
        });
    }

    tf.dispose([boxes, scores, classes, validDetections]);
    
    return predictions;
};


export const processVideoForYolo = async (
    videoFile: File,
    config: RoboflowConfig,
    onProgress: (progress: number) => void,
    onFrameData: (frameData: FrameData[]) => void,
    onComplete: (results: YoloAnalysisResults) => void
): Promise<void> => {
    
    const loadedModel = await loadModel(config.modelUrl);
    const classNames = (loadedModel.metadata?.classes || []).map((c: any) => c.name);

    const video = document.createElement('video');
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });

    if (!ctx) throw new Error("Canvas context could not be created.");
    
    const startTime = performance.now();
    
    video.src = URL.createObjectURL(videoFile);
    await new Promise<void>(resolve => {
        video.onloadedmetadata = () => {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            resolve();
        };
    });

    const duration = video.duration;
    const timestamps: number[] = [];
    for (let t = 0; t < duration; t += 1 / TARGET_FPS) {
        timestamps.push(t);
    }
    
    const allFrameData: FrameData[] = [];

    for (let i = 0; i < timestamps.length; i++) {
        const timestamp = timestamps[i];
        video.currentTime = timestamp;
        await new Promise<void>(resolve => video.onseeked = () => resolve());
        
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        const [predictions] = await tf.tidy(() => {
            const frameTensor = tf.browser.fromPixels(canvas);
            const resized = tf.image.resizeBilinear(frameTensor, [MODEL_INPUT_SIZE, MODEL_INPUT_SIZE]);
            const batched = resized.expandDims(0);
            const casted = batched.cast('int32');
            
            const output = loadedModel.execute(casted, ['bbox', 'class']);
            
            return [postProcess(output, video.videoWidth, video.videoHeight, classNames)];
        });

        allFrameData.push({ timestamp, predictions });
        onFrameData([...allFrameData]);
        
        onProgress(Math.round(((i + 1) / timestamps.length) * 100));
    }
    
    const metrics = calculateMetrics(allFrameData, TARGET_FPS);
    
    const endTime = performance.now();
    const results: YoloAnalysisResults = {
        ...metrics,
        processingTime: (endTime - startTime) / 1000,
    };

    onComplete(results);
    URL.revokeObjectURL(video.src);
};


const calculateMetrics = (frames: FrameData[], fps: number): Omit<YoloAnalysisResults, 'processingTime'> => {
    let impactFrameIndex = -1;
    let preImpactBallPos: { x: number; y: number } | null = null;
    let postImpactBallPos: { x: number; y: number } | null = null;
    let preImpactClubPos: { x: number; y: number } | null = null;
    
    for(let i = 0; i < frames.length - 1; i++) {
        const ball = frames[i].predictions.find(p => p.class.toLowerCase().includes('ball'));
        if (ball) {
            const nextBall = frames[i+1]?.predictions.find(p => p.class.toLowerCase().includes('ball'));
            if (nextBall && calculateDistance(ball, nextBall) > ball.width * 0.5) {
                impactFrameIndex = i;
                preImpactBallPos = { x: ball.x, y: ball.y };
                postImpactBallPos = { x: nextBall.x, y: nextBall.y };
                break;
            }
        }
    }

    if (impactFrameIndex === -1) {
        return { estimatedBallSpeed: 0, estimatedClubSpeed: 0, estimatedSmashFactor: 0 };
    }

    const impactClub = frames[impactFrameIndex].predictions.find(p => p.class.toLowerCase().includes('club'));
    const preImpactClub = frames[impactFrameIndex - 1]?.predictions.find(p => p.class.toLowerCase().includes('club'));

    if (impactClub && preImpactClub) {
        preImpactClubPos = { x: preImpactClub.x, y: preImpactClub.y };
    }
    
    const timePerFrame = 1 / fps;
    
    const ballDistance = postImpactBallPos && preImpactBallPos ? calculateDistance(postImpactBallPos, preImpactBallPos) : 0;
    const estimatedBallSpeed = (ballDistance / timePerFrame) || 0;

    const clubDistance = preImpactClubPos && impactClub ? calculateDistance(preImpactClubPos, impactClub) : 0;
    const estimatedClubSpeed = (clubDistance / timePerFrame) || 0;

    const estimatedSmashFactor = (estimatedClubSpeed > 0 ? estimatedBallSpeed / estimatedClubSpeed : 0) || 0;
    
    return {
        estimatedBallSpeed,
        estimatedClubSpeed,
        estimatedSmashFactor: isFinite(estimatedSmashFactor) ? estimatedSmashFactor : 0,
    };
};

const calculateDistance = (p1: {x:number, y:number}, p2: {x:number, y:number}) => {
    return Math.sqrt(Math.pow(p1.x - p2.x, 2) + Math.pow(p1.y - p2.y, 2));
};