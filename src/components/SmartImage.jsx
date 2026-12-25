import React, { useState, useEffect } from 'react';

export default function SmartImage({
  src,
  alt = '',
  className = '',
  imgClassName = '',
  loading = 'lazy',
  fetchPriority,
  onClick,
  ...rest
}) {
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);

  useEffect(() => {
    setLoaded(false);
    setErrored(false);
  }, [src]);

  return (
    <div
      className={`relative overflow-hidden bg-[#133028] ${className}`}
      onClick={onClick}
      {...rest}
    >
      <div
        className="absolute inset-0 transition-opacity duration-700"
        style={{
          background:
            'linear-gradient(135deg, #0D231D 0%, #163A30 48%, #8F723B 100%)',
          opacity: loaded && !errored ? 0 : 1,
        }}
      />

      {!errored && src ? (
        <img
          src={src}
          alt={alt}
          loading={loading}
          fetchPriority={fetchPriority}
          onLoad={() => setLoaded(true)}
          onError={() => setErrored(true)}
          className={`block h-full w-full object-cover transition-opacity duration-700 ease-out ${
            loaded ? 'opacity-100' : 'opacity-0'
          } ${imgClassName}`}
        />
      ) : (
        <div className="relative z-10 flex h-full w-full flex-col items-center justify-center p-6 text-center text-[#FAF7F2]/80">
          <span className="font-serif text-3xl italic tracking-widest text-[#C29D59]">
            Visol
          </span>
          {alt && (
            <span className="mt-2 max-w-[220px] text-xs uppercase tracking-[0.2em] text-[#FAF7F2]/60">
              {alt}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
