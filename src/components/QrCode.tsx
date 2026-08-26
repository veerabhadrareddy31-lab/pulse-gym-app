import { useEffect, useRef, useState, type ReactNode } from 'react';
import QRCode from 'qrcode';

interface Props {
  value: string;
  size?: number;
  className?: string;
  children?: (dataUrl: string) => ReactNode;
}

/**
 * Renders a QR code to a canvas. Optionally exposes the generated data URL
 * via a render-prop so parents can use it for downloads.
 */
export function QrCode({ value, size = 200, className, children }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [dataUrl, setDataUrl] = useState('');

  useEffect(() => {
    let cancelled = false;
    const canvas = canvasRef.current;
    if (!canvas) return;
    QRCode.toCanvas(
      canvas,
      value,
      { width: size, margin: 1, color: { dark: '#070b11', light: '#ffffff' }, errorCorrectionLevel: 'M' },
      (err) => {
        if (err || cancelled) return;
        setDataUrl(canvas.toDataURL('image/png'));
      }
    );
    return () => { cancelled = true; };
  }, [value, size]);

  return (
    <div className={className} style={{ width: size, height: size }}>
      <canvas ref={canvasRef} width={size} height={size} className="rounded-lg bg-white p-1" />
      {children && dataUrl ? children(dataUrl) : null}
    </div>
  );
}
