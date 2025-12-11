import React from 'react';

interface ThreeDotsLoaderProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function ThreeDotsLoader({ size = 'md', className = '' }: ThreeDotsLoaderProps) {
  const sizeClasses = {
    sm: 'w-1.5 h-1.5',
    md: 'w-2 h-2',
    lg: 'w-3 h-3',
  };

  const dotSize = sizeClasses[size];

  return (
    <div className={`flex items-center justify-center space-x-1 ${className}`}>
      <div className={`${dotSize} rounded-full bg-current animate-bounce`} style={{ animationDelay: '0ms' }}></div>
      <div className={`${dotSize} rounded-full bg-current animate-bounce`} style={{ animationDelay: '150ms' }}></div>
      <div className={`${dotSize} rounded-full bg-current animate-bounce`} style={{ animationDelay: '300ms' }}></div>
    </div>
  );
}