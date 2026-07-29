import React, { useState } from 'react';

interface OptimizedImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  className?: string;
  width?: number | string;
  height?: number | string;
  fetchpriority?: 'high' | 'low' | 'auto';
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
  fetchpriority = 'auto',
  loading = 'lazy',
  decoding = 'async',
  fallbackSrc,
  onError,
  ...props
}) => {
  const [imgError, setImgError] = useState(false);

  // Generate WebP variant URL if from Unsplash or suitable CDN
  const getWebpUrl = (url: string) => {
    if (!url) return '';
    if (url.includes('images.unsplash.com')) {
      const hasQuery = url.includes('?');
      return `${url}${hasQuery ? '&' : '?'}fm=webp`;
    }
    return url;
  };

  const webpSrc = getWebpUrl(src);
  const currentSrc = imgError && fallbackSrc ? fallbackSrc : src;

  return (
    <picture>
      {webpSrc !== src && !imgError && (
        <source srcSet={webpSrc} type="image/webp" />
      )}
      <img
        src={currentSrc}
        alt={alt}
        className={className}
        width={width}
        height={height}
        loading={loading}
        decoding={decoding}
        // @ts-ignore - fetchpriority prop is valid HTML/DOM attribute in modern browsers
        fetchpriority={fetchpriority}
        onError={(e) => {
          setImgError(true);
          if (onError) onError(e);
        }}
        {...props}
      />
    </picture>
  );
};

export default OptimizedImage;
