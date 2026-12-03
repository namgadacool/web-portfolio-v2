import React, { useState } from 'react';
import { getImageCandidates, loadedImageUrls } from '../../lib/mediaPipeline';
import { shouldInterceptLinkClick } from '../../lib/router';

/**
 * Shared link primitive preserving native Safari Haptic Touch previews and
 * modified/middle clicks while allowing instant SPA interception on primary taps.
 */
export const InterceptedLink = ({ href, onIntercept, children, ...rest }) => (
  <a
    href={href}
    onClick={(e) => {
      if (!shouldInterceptLinkClick(e)) return;
      e.preventDefault();
      if (onIntercept) onIntercept(e);
    }}
    {...rest}
  >
    {children}
  </a>
);

const WorkplacePhotoInner = ({ candidates, alt, fallbackGradient = '', imageClassName = '' }) => {
  const [idx, setIdx] = useState(0);
  const activeSrc = candidates[idx];
  const [loaded, setLoaded] = useState(() =>
    Boolean(activeSrc && loadedImageUrls.has(activeSrc))
  );

  if (!activeSrc) {
    return (
      <div
        className="w-full h-full flex items-end p-5"
        style={{ background: fallbackGradient || '#1D1D1F' }}
      >
        <p className="text-xs font-mono-tech uppercase tracking-widest text-white/75">
          {alt}
        </p>
      </div>
    );
  }

  return (
    <img
      src={activeSrc}
      alt={alt}
      loading="eager"
      decoding="async"
      onLoad={() => {
        loadedImageUrls.add(activeSrc);
        setLoaded(true);
      }}
      onError={() => {
        if (idx < candidates.length - 1) setIdx(idx + 1);
      }}
      className={`w-full h-full object-cover transition-opacity duration-300 ${
        loaded ? 'opacity-100' : 'opacity-0'
      } ${imageClassName}`}
    />
  );
};

export const WorkplacePhoto = ({ src, alt, fallbackGradient = '', imageClassName = '' }) => {
  const candidates = getImageCandidates(src);
  return (
    <WorkplacePhotoInner
      key={src}
      candidates={candidates}
      alt={alt}
      fallbackGradient={fallbackGradient}
      imageClassName={imageClassName}
    />
  );
};
