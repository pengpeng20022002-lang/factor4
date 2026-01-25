
import React from 'react';

interface Props {
  content: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const MathDisplay: React.FC<Props> = ({ content, className = '', size = 'md' }) => {
  const sizeClasses = {
    sm: 'text-sm',
    md: 'text-lg',
    lg: 'text-2xl',
    xl: 'text-4xl'
  };

  // Convert ^2 and x² to nice formatting
  const formatted = content
    .replace(/\^2/g, '²')
    .replace(/\*\*2/g, '²')
    .replace(/x2/g, 'x²')
    .replace(/y2/g, 'y²');

  return (
    <div className={`math-font font-bold text-slate-800 tracking-wider ${sizeClasses[size]} ${className}`}>
      {formatted}
    </div>
  );
};

export default MathDisplay;
