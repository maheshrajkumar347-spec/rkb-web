import { useState } from 'react';
import { IMAGES } from '../../data/catalog';

interface ProductImageProps {
  src: string;
  alt: string;
  className?: string;
  loading?: 'lazy' | 'eager';
}

/**
 * Renders bright, uncropped product imagery with preserved aspect ratio
 * and clean fallback handling if an asset fails to load.
 */
export function ProductImage({
  src,
  alt,
  className = '',
  loading = 'lazy',
}: ProductImageProps) {
  const [imgSrc, setImgSrc] = useState(src);

  if (imgSrc !== src && src && imgSrc !== IMAGES.logo) {
    setImgSrc(src);
  }

  return (
    <img
      src={imgSrc || IMAGES.logo}
      alt={alt}
      loading={loading}
      onError={() => {
        if (imgSrc !== IMAGES.logo) setImgSrc(IMAGES.logo);
      }}
      className={className}
    />
  );
}
