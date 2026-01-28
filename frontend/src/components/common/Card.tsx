import React from 'react';
import { twMerge } from 'tailwind-merge';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
}

const Card: React.FC<CardProps> = ({ children, className, ...props }) => {
  return (
    <div
      className={twMerge(
        'bg-white dark:bg-gray-800 rounded-lg shadow-sm p-4',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};

export default Card; 