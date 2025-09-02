
import React from 'react';

export const GolfIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <circle cx="12" cy="12" r="3" />
    <path d="M12 15l-1.4 1.4" />
    <path d="M12 15l1.4 1.4" />
    <path d="M12 15V5a7 7 0 0 0-7 7h14a7 7 0 0 0-7-7z" />
    <path d="M12 15v7" />
    <path d="M9 22h6" />
  </svg>
);
