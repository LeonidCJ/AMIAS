'use client';

import React from 'react';
import Image, { ImageProps } from 'next/image';

const CONFIGURED_PUBLIC_HOSTS = (() => {
  const hosts = new Set<string>(['res.cloudinary.com']);
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (apiUrl) {
    try {
      const parsed = new URL(apiUrl);
      if (parsed.hostname !== 'localhost' && parsed.hostname !== '127.0.0.1') {
        hosts.add(parsed.hostname);
      }
    } catch {
      // Ignore malformed env var
    }
  }
  return hosts;
})();

function shouldBypassOptimizer(src: ImageProps['src']): boolean {
  if (typeof src !== 'string') return false;
  if (src.startsWith('/')) return false;
  if (src.startsWith('data:') || src.startsWith('blob:')) return true;
  try {
    const parsed = new URL(src);
    return !CONFIGURED_PUBLIC_HOSTS.has(parsed.hostname);
  } catch {
    return true;
  }
}

export const BrandImage: React.FC<ImageProps> = ({ src, alt, unoptimized, ...rest }) => {
  const bypass = unoptimized ?? shouldBypassOptimizer(src);
  return <Image src={src} alt={alt} unoptimized={bypass} {...rest} />;
};
