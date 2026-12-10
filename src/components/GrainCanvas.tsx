import { useEffect, useRef } from 'react';

export function GrainCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = 220;
    canvas.height = 220;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const draw = () => {
      const imgData = ctx.createImageData(220, 220);
      for (let i = 0; i < imgData.data.length; i += 4) {
        const v = Math.random() * 255;
        imgData.data[i] = v;
        imgData.data[i + 1] = v;
        imgData.data[i + 2] = v;
        imgData.data[i + 3] = 255;
      }
      ctx.putImageData(imgData, 0, 0);
    };

    draw();
    if (reducedMotion) return;

    const interval = window.setInterval(draw, 110);
    return () => window.clearInterval(interval);
  }, []);

  return <canvas ref={canvasRef} id="grain" aria-hidden="true" />;
}
