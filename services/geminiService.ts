import { GoogleGenAI } from "@google/genai";
import type { SwingAnalysis } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const fileToGenerativePart = async (file: File) => {
  const base64EncodedDataPromise = new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
        if (typeof reader.result === 'string') {
            resolve(reader.result.split(',')[1]);
        } else {
            reject(new Error('Failed to read file as data URL'));
        }
    };
    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(file);
  });

  return {
    inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
  };
};

const parseLineAndUpdate = (line: string, onUpdate: (update: Partial<SwingAnalysis>) => void) => {
    const separatorIndex = line.indexOf(':');
    if (separatorIndex === -1) return;

    const key = line.substring(0, separatorIndex).trim();
    const value = line.substring(separatorIndex + 1).trim();

    const partialUpdate: Partial<SwingAnalysis> = {};
    
    const numericKeys: (keyof SwingAnalysis)[] = [
        'carryDistance', 'totalDistance', 'clubHeadSpeed', 'ballSpeed',
        'smashFactor', 'launchAngle', 'backspin', 'apexHeight'
    ];

    if (numericKeys.includes(key as keyof SwingAnalysis)) {
        const numValue = parseFloat(value);
        if (!isNaN(numValue)) {
            // FIX: The type of `partialUpdate[key]` is inferred as `never` because `key` is a union of all possible keys.
            // By casting `partialUpdate` to `any`, we can safely assign the value, as our logic ensures type correctness.
            (partialUpdate as any)[key] = numValue;
        }
    } else {
         const stringKeys: (keyof SwingAnalysis)[] = [
            'swingTempo', 'swingPath', 'clubType', 'environment', 'feedback'
         ];
         if (stringKeys.includes(key as keyof SwingAnalysis)) {
            // FIX: The type of `partialUpdate[key]` is inferred as `never` because `key` is a union of all possible keys.
            // By casting `partialUpdate` to `any`, we can safely assign the value, as our logic ensures type correctness.
            (partialUpdate as any)[key] = value;
         }
    }

    if (Object.keys(partialUpdate).length > 0) {
        onUpdate(partialUpdate);
    }
};


export const analyzeSwingFromVideoStream = async (
    videoFile: File,
    clubType: string,
    onUpdate: (update: Partial<SwingAnalysis>) => void
): Promise<void> => {
    try {
        const videoPart = await fileToGenerativePart(videoFile);
        const prompt = `당신은 생체 역학과 물리학에 대한 전문적인 지식을 갖춘 세계 최고 수준의 골프 퍼포먼스 AI 분석가입니다. 사용자는 현재 "${clubType}"을(를) 사용하고 있다고 명시했습니다. 당신의 분석은 반드시 이 클럽을 기반으로 해야 합니다.

영상을 분석하고, 가장 중요한 데이터인 '총 비거리'부터 시작하여 다음 성능 지표를 순서대로 계산하세요. 각 결과를 'key: value' 형식으로 한 줄에 하나씩 즉시 출력하세요. JSON이나 마크다운을 사용하지 마세요. 모든 피드백과 텍스트는 한국어로 작성해주세요.

분석할 지표 목록과 순서:
totalDistance: [계산된 총 비거리(미터)]
carryDistance: [계산된 캐리 비거리(미터)]
clubHeadSpeed: [계산된 클럽 헤드 스피드(m/s)]
ballSpeed: [계산된 볼 스피드(m/s)]
smashFactor: [계산된 스매시 팩터]
launchAngle: [계산된 발사각(도)]
backspin: [계산된 백스핀(RPM)]
apexHeight: [계산된 최고 높이(미터)]
swingTempo: [계산된 스윙 템포(예: "3:1")]
swingPath: [분석된 스윙 궤도(예: "인-아웃")]
clubType: ["${clubType}"]
environment: [식별된 환경(예: "실내 시뮬레이터")]
feedback: [개선을 위한 한두 문장의 한국어 피드백]

출력 예시:
totalDistance: 165
carryDistance: 155
...
feedback: 백스윙 시 머리를 조금 더 고정하면 안정성이 향상됩니다.`;

        const responseStream = await ai.models.generateContentStream({
            model: "gemini-2.5-flash",
            contents: {
                parts: [
                    { text: prompt },
                    videoPart
                ]
            },
        });
        
        let accumulatedText = '';
        for await (const chunk of responseStream) {
            accumulatedText += chunk.text;
            let newlineIndex;
            while ((newlineIndex = accumulatedText.indexOf('\n')) !== -1) {
                const line = accumulatedText.substring(0, newlineIndex);
                accumulatedText = accumulatedText.substring(newlineIndex + 1);
                if (line.trim()) {
                    parseLineAndUpdate(line, onUpdate);
                }
            }
        }
        if (accumulatedText.trim()) {
            parseLineAndUpdate(accumulatedText, onUpdate);
        }

    } catch (error) {
        console.error("Error analyzing swing with Gemini API:", error);
        throw new Error("Failed to get analysis from Gemini API.");
    }
};