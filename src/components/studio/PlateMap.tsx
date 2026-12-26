import type { JSX } from 'preact';
import { useEffect, useRef } from 'preact/hooks';
import type { Bed } from '../../studio/plates';
import type { Drawing, PlateView } from '../../studio/worker';

interface Props {
  plate: PlateView;
  drawings: Drawing[];
  bed: Bed;
  label: string;
}

/** A plate seen from above, with every piece in its colors. */
export default function PlateMap({ plate, drawings, bed, label }: Props): JSX.Element {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const paint = () => {
      const scale = (canvas.clientWidth * Math.min(devicePixelRatio, 2)) / bed.w;
      if (scale === 0) return;
      canvas.width = Math.round(bed.w * scale);
      canvas.height = Math.round(bed.h * scale);
      const c = canvas.getContext('2d')!;
      for (const p of plate.placed) {
        const d = drawings[p.drawing]!;
        // The bed has y up and the canvas has it down.
        c.setTransform(scale, 0, 0, -scale, p.x * scale, (bed.h - p.y) * scale);
        if (p.turned) c.rotate(Math.PI / 2);
        for (const layer of d.layers) {
          c.beginPath();
          for (const ring of layer.rings) {
            for (let i = 0; i < ring.length; i += 2) c[i ? 'lineTo' : 'moveTo'](ring[i]!, ring[i + 1]!);
            c.closePath();
          }
          c.fillStyle = p.colors[layer.slot]!;
          c.fill('evenodd');
          c.lineWidth = 0.3;
          c.strokeStyle = 'rgb(0 0 0 / 0.35)';
          c.stroke();
        }
      }
    };
    paint();
    const observer = new ResizeObserver(paint);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [plate, drawings, bed.w, bed.h]);
  return <canvas ref={ref} class="plate-map" role="img" aria-label={label} style={{ aspectRatio: `${bed.w} / ${bed.h}` }} />;
}
