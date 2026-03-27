'use client';

import { cn } from '@/lib/utils';

interface ProgressBarProps {
  progress: number; // 0-100
  label?: string;
  className?: string;
  showPercentage?: boolean;
}

export function ProgressBar({ 
  progress, 
  label, 
  className,
  showPercentage = true 
}: ProgressBarProps) {
  const clampedProgress = Math.max(0, Math.min(100, progress));

  return (
    <div className={cn('w-full', className)}>
      {label && (
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-foreground">{label}</span>
          {showPercentage && (
            <span className="text-sm text-muted-foreground">
              {Math.round(clampedProgress)}%
            </span>
          )}
        </div>
      )}
      <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
        <div
          className="h-full bg-primary transition-all duration-300 ease-out rounded-full"
          style={{ width: `${clampedProgress}%` }}
        />
      </div>
    </div>
  );
}

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function LoadingSpinner({ size = 'md', className }: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-6 w-6',
    lg: 'h-8 w-8'
  };

  return (
    <div className={cn('animate-spin', sizeClasses[size], className)}>
      <svg
        className="h-full w-full"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
      >
        <circle
          className="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="4"
        />
        <path
          className="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
        />
      </svg>
    </div>
  );
}

interface ProcessingStatusProps {
  status: 'idle' | 'uploading' | 'parsing' | 'complete' | 'error';
  progress?: number;
  message?: string;
  className?: string;
}

export function ProcessingStatus({ 
  status, 
  progress = 0, 
  message, 
  className 
}: ProcessingStatusProps) {
  const getStatusConfig = () => {
    switch (status) {
      case 'uploading':
        return {
          icon: <LoadingSpinner size="sm" />,
          color: 'text-blue-600',
          bgColor: 'bg-blue-50',
          borderColor: 'border-blue-200'
        };
      case 'parsing':
        return {
          icon: <LoadingSpinner size="sm" />,
          color: 'text-yellow-600',
          bgColor: 'bg-yellow-50',
          borderColor: 'border-yellow-200'
        };
      case 'complete':
        return {
          icon: <div className="h-4 w-4 rounded-full bg-green-500" />,
          color: 'text-green-600',
          bgColor: 'bg-green-50',
          borderColor: 'border-green-200'
        };
      case 'error':
        return {
          icon: <div className="h-4 w-4 rounded-full bg-red-500" />,
          color: 'text-red-600',
          bgColor: 'bg-red-50',
          borderColor: 'border-red-200'
        };
      default:
        return {
          icon: null,
          color: 'text-gray-600',
          bgColor: 'bg-gray-50',
          borderColor: 'border-gray-200'
        };
    }
  };

  const config = getStatusConfig();

  if (status === 'idle') return null;

  return (
    <div className={cn(
      'p-4 rounded-lg border',
      config.bgColor,
      config.borderColor,
      className
    )}>
      <div className="flex items-center space-x-3">
        {config.icon}
        <div className="flex-1">
          <div className={cn('text-sm font-medium', config.color)}>
            {message || getDefaultMessage(status)}
          </div>
          {(status === 'uploading' || status === 'parsing') && progress > 0 && (
            <ProgressBar 
              progress={progress} 
              className="mt-2"
              showPercentage={false}
            />
          )}
        </div>
      </div>
    </div>
  );
}

function getDefaultMessage(status: string): string {
  switch (status) {
    case 'uploading':
      return 'Uploading file...';
    case 'parsing':
      return 'Processing file...';
    case 'complete':
      return 'File processed successfully!';
    case 'error':
      return 'Error processing file';
    default:
      return '';
  }
}
