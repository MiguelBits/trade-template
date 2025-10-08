import React from 'react';
import { Skeleton } from '@/components/ui/skeleton';

interface SkeletonCardProps {
  title?: boolean;
  rows?: number;
  className?: string;
}

export const SkeletonCard: React.FC<SkeletonCardProps> = ({
  title = true,
  rows = 3,
  className = '',
}) => {
  return (
    <div className={`space-y-4 ${className}`}>
      {title && <Skeleton className="h-6 w-1/3" />}
      {Array.from({ length: rows }).map((_, index) => (
        <Skeleton key={index} className="h-4 w-full" />
      ))}
    </div>
  );
};

interface SkeletonTableProps {
  header?: boolean;
  rows?: number;
  columns?: number;
  className?: string;
}

export const SkeletonTable: React.FC<SkeletonTableProps> = ({
  header = true,
  rows = 5,
  columns = 4,
  className = '',
}) => {
  return (
    <div className={`space-y-2 ${className}`}>
      {header && (
        <div className="flex space-x-4 border-b border-zinc-800/30 py-3">
          {Array.from({ length: columns }).map((_, index) => (
            <Skeleton key={index} className="h-5 w-24" />
          ))}
        </div>
      )}
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <div key={rowIndex} className="flex space-x-4 py-4 border-b border-zinc-800/30">
          {Array.from({ length: columns }).map((_, colIndex) => (
            <Skeleton key={colIndex} className="h-5 w-24" />
          ))}
        </div>
      ))}
    </div>
  );
};

interface SkeletonFormProps {
  fields?: number;
  className?: string;
}

export const SkeletonForm: React.FC<SkeletonFormProps> = ({
  fields = 3,
  className = '',
}) => {
  return (
    <div className={`space-y-6 ${className}`}>
      {Array.from({ length: fields }).map((_, index) => (
        <div key={index} className="space-y-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-10 w-full" />
        </div>
      ))}
      <Skeleton className="h-10 w-full" />
    </div>
  );
};

interface SkeletonStatsProps {
  items?: number;
  className?: string;
}

export const SkeletonStats: React.FC<SkeletonStatsProps> = ({
  items = 4,
  className = '',
}) => {
  return (
    <div className={`grid grid-cols-2 md:grid-cols-4 gap-4 ${className}`}>
      {Array.from({ length: items }).map((_, index) => (
        <div key={index} className="space-y-2">
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-8 w-24" />
        </div>
      ))}
    </div>
  );
};

interface SkeletonChartProps {
  height?: string;
  className?: string;
}

export const SkeletonChart: React.FC<SkeletonChartProps> = ({
  height = 'h-64',
  className = '',
}) => {
  return (
    <div className={`space-y-4 ${className}`}>
      <div className="flex justify-end space-x-2">
        <Skeleton className="h-8 w-16" />
        <Skeleton className="h-8 w-16" />
        <Skeleton className="h-8 w-16" />
      </div>
      <Skeleton className={`${height} w-full`} />
    </div>
  );
}; 