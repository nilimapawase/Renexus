import React from 'react';
import { twMerge } from 'tailwind-merge';

interface ProgressProps {
  value: number;
  max: number;
  className?: string;
}

const Progress: React.FC<ProgressProps> = ({ value, max, className }) => {
  const percentage = (value / max) * 100;

  return (
    <div
      className={twMerge(
        'w-full h-2 bg-gray-200 rounded-full overflow-hidden',
        className
      )}
    >
      <div
        className="h-full bg-blue-600 transition-all duration-300"
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
};

export default Progress; 