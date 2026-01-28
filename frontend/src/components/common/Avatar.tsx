import React from 'react';
import { twMerge } from 'tailwind-merge';

interface AvatarProps {
  src: string;
  alt: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const Avatar: React.FC<AvatarProps> = ({
  src,
  alt,
  size = 'md',
  className,
}) => {
  const sizes = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12',
  };

  return (
    <img
      src={src}
      alt={alt}
      className={twMerge(
        'rounded-full object-cover',
        sizes[size],
        className
      )}
    />
  );
};

export default Avatar; 