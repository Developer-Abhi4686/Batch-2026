import { ImgHTMLAttributes, useEffect, useState } from 'react';

export interface ReadyPhotoInfo {
  url: string;
  width: number;
  height: number;
}

const rotatedCache = new Map<string, Promise<string>>();
const resolvedUrlCache = new Map<string, string>();
const readyPhotoPromises = new Map<string, Promise<ReadyPhotoInfo | null>>();
const readyPhotoSyncCache = new Map<string, ReadyPhotoInfo>();

export function getReadyPhotoSync(
  src: string,
  rotateDeg?: 90 | -90 | 180
): ReadyPhotoInfo | null {
  return readyPhotoSyncCache.get(`${rotateDeg ?? 0}:${src}`) ?? null;
}

export function preloadReadyPhoto(
  src: string,
  rotateDeg?: 90 | -90 | 180
): Promise<ReadyPhotoInfo | null> {
  const key = `${rotateDeg ?? 0}:${src}`;
  const syncHit = readyPhotoSyncCache.get(key);
  if (syncHit) return Promise.resolve(syncHit);

  const existing = readyPhotoPromises.get(key);
  if (existing) return existing;

  const promise = new Promise<ReadyPhotoInfo | null>((resolve) => {
    const img = new Image();
    img.decoding = 'async';

    let settled = false;
    const done = (info: ReadyPhotoInfo | null) => {
      if (settled) return;
      settled = true;
      if (info) {
        readyPhotoSyncCache.set(key, info);
        resolvedUrlCache.set(key, info.url);
      }
      resolve(info);
    };

    const handleLoaded = () => {
      const nw = img.naturalWidth || img.width;
      const nh = img.naturalHeight || img.height;
      if (!nw || !nh) {
        done(null);
        return;
      }

      if (rotateDeg !== 90 && rotateDeg !== -90 && rotateDeg !== 180) {
        if (typeof img.decode === 'function') {
          img
            .decode()
            .catch(() => {})
            .finally(() => done({ url: src, width: nw, height: nh }));
        } else {
          done({ url: src, width: nw, height: nh });
        }
        return;
      }

      const maxSide = 1800;
      const scale = Math.min(1, maxSide / Math.max(nw, nh));
      const w = Math.max(1, Math.round(nw * scale));
      const h = Math.max(1, Math.round(nh * scale));

      const canvas = document.createElement('canvas');
      const quarterTurn = rotateDeg === 90 || rotateDeg === -90;
      canvas.width = quarterTurn ? h : w;
      canvas.height = quarterTurn ? w : h;
      const ctx = canvas.getContext('2d', { alpha: false });
      if (!ctx) {
        done({ url: src, width: nw, height: nh });
        return;
      }

      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate((rotateDeg * Math.PI) / 180);
      ctx.drawImage(img, -w / 2, -h / 2, w, h);

      const finishRotatedUrl = (url: string) => {
        const rotatedImg = new Image();
        rotatedImg.src = url;
        if (typeof rotatedImg.decode === 'function') {
          rotatedImg
            .decode()
            .catch(() => {})
            .finally(() => done({ url, width: canvas.width, height: canvas.height }));
        } else {
          done({ url, width: canvas.width, height: canvas.height });
        }
      };

      canvas.toBlob(
        (blob) => {
          if (blob) {
            finishRotatedUrl(URL.createObjectURL(blob));
          } else {
            finishRotatedUrl(canvas.toDataURL('image/jpeg', 0.92));
          }
        },
        'image/jpeg',
        0.92
      );
    };

    img.onload = handleLoaded;
    img.onerror = () => done(null);
    img.src = src;

    if (img.complete && img.naturalWidth > 0) {
      handleLoaded();
    }
  });

  readyPhotoPromises.set(key, promise);
  return promise;
}

export function preloadRotatedUrl(src: string, rotateDeg: 90 | -90 | 180): Promise<string> {
  const key = `${rotateDeg}:${src}`;
  const syncHit = resolvedUrlCache.get(key);
  if (syncHit) return Promise.resolve(syncHit);

  const existing = rotatedCache.get(key);
  if (existing) return existing;

  const promise = preloadReadyPhoto(src, rotateDeg).then((info) => info?.url ?? src);
  rotatedCache.set(key, promise);
  return promise;
}

interface RotatedImgProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  src: string;
  rotateDeg?: 90 | -90 | 180;
}

export function RotatedImg({ src, rotateDeg, alt, ...rest }: RotatedImgProps) {
  const syncInitial = rotateDeg ? resolvedUrlCache.get(`${rotateDeg}:${src}`) ?? src : src;
  const [resolvedSrc, setResolvedSrc] = useState(syncInitial);

  useEffect(() => {
    let active = true;
    if (!rotateDeg) {
      setResolvedSrc(src);
      return;
    }

    const syncHit = resolvedUrlCache.get(`${rotateDeg}:${src}`);
    if (syncHit) {
      setResolvedSrc(syncHit);
      return;
    }

    setResolvedSrc(src);
    preloadRotatedUrl(src, rotateDeg).then((url) => {
      if (active) setResolvedSrc(url);
    });

    return () => {
      active = false;
    };
  }, [src, rotateDeg]);

  return <img src={resolvedSrc} alt={alt} {...rest} />;
}
