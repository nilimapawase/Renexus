import React from 'react';
import { twMerge } from 'tailwind-merge';

interface BadgeProps {
  color?: string;
  className?: string;
  children?: React.ReactNode;
}

const Badge: React.FC<BadgeProps> = ({ color = 'gray', className, children }) => {
  const colors = {
    red: 'bg-red-500',
    yellow: 'bg-yellow-500',
    green: 'bg-green-500',
    blue: 'bg-blue-500',
    gray: 'bg-gray-500',
  };

  return (
    <span
      className={twMerge(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
        colors[color as keyof typeof colors],
        className
      )}
    >
      {children}
    </span>
  );
};

export default Badge; 