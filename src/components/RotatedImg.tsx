import { ImgHTMLAttributes, useEffect, useState } from 'react';

const rotatedCache = new Map<string, Promise<string>>();

function getRotatedUrl(src: string, rotateDeg: 90 | -90): Promise<string> {
  const key = `${rotateDeg}:${src}`;
  const existing = rotatedCache.get(key);
  if (existing) return existing;

  const promise = new Promise<string>((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.src = src;

    let settled = false;
    const process = () => {
      if (settled) return;
      settled = true;

      const nw = img.naturalWidth || img.width;
      const nh = img.naturalHeight || img.height;
      if (!nw || !nh) {
        resolve(src);
        return;
      }

      const maxSide = 1800;
      const scale = Math.min(1, maxSide / Math.max(nw, nh));
      const w = Math.max(1, Math.round(nw * scale));
      const h = Math.max(1, Math.round(nh * scale));

      const canvas = document.createElement('canvas');
      canvas.width = h;
      canvas.height = w;
      const ctx = canvas.getContext('2d', { alpha: false });
      if (!ctx) {
        resolve(src);
        return;
      }

      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate((rotateDeg * Math.PI) / 180);
      ctx.drawImage(img, -w / 2, -h / 2, w, h);

      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(URL.createObjectURL(blob));
          } else {
            resolve(canvas.toDataURL('image/jpeg', 0.92));
          }
        },
        'image/jpeg',
        0.92
      );
    };

    img.onload = process;
    img.onerror = () => {
      if (!settled) {
        settled = true;
        resolve(src);
      }
    };
    if (img.complete && img.naturalWidth > 0) {
      process();
    }
  });

  rotatedCache.set(key, promise);
  return promise;
}

interface RotatedImgProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  src: string;
  rotateDeg?: 90 | -90;
}

export function RotatedImg({ src, rotateDeg, alt, ...rest }: RotatedImgProps) {
  const [resolvedSrc, setResolvedSrc] = useState(src);

  useEffect(() => {
    let active = true;
    setResolvedSrc(src);
    if (!rotateDeg) {
      return;
    }

    getRotatedUrl(src, rotateDeg).then((url) => {
      if (active) setResolvedSrc(url);
    });

    return () => {
      active = false;
    };
  }, [src, rotateDeg]);

  return <img src={resolvedSrc} alt={alt} {...rest} />;
}
