import React, { useState } from 'react';
import { optimizeImageUrl } from '@/src/lib/utils';

interface OptimizedImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  className?: string;
  width?: number | string;
  height?: number | string;
  targetWidth?: number;
  quality?: number;
  fetchPriority?: 'high' | 'low' | 'auto';
  loading?: 'lazy' | 'eager';
  decoding?: 'async' | 'sync' | 'auto';
  fallbackSrc?: string;
}

export const OptimizedImage: React.FC<OptimizedImageProps> = ({
  src,
  alt,
  className = '',
  width,
  height,
  targetWidth = 800,
  quality = 75,
  fetchPriority = 'auto',
  loading = 'lazy',
  decoding = 'async',
  fallbackSrc,
  onError,
  ...props
}) => {
  const [imgError, setImgError] = useState(false);

  const optimizedSrc = optimizeImageUrl(src, targetWidth, quality);
  const currentSrc = imgError && fallbackSrc ? fallbackSrc : (optimizedSrc || src);

  return (
    <img
      src={currentSrc}
      alt={alt}
      className={className}
      width={width}
      height={height}
      loading={loading}
      decoding={decoding}
      fetchPriority={fetchPriority}
      onError={(e) => {
        setImgError(true);
        if (onError) onError(e);
      }}
      {...props}
    />
  );
};

export default OptimizedImage;
