import { memo } from 'react';
import { creasePattern } from '../lib/figure';
import type { FigureDef } from '../figures/types';

/** The figure's sheet opened flat again, showing every fold it has been through. */
export const CreasePattern = memo(function CreasePattern({ figure, className }: { figure: FigureDef; className?: string }) {
  const model = creasePattern(figure);
  const path = model.map((f) => `M${f.paper.map((p) => `${p[0].toFixed(3)} ${(-p[1]).toFixed(3)}`).join('L')}Z`).join('');
  return (
    <svg className={className} viewBox="-1.03 -1.03 2.06 2.06" aria-hidden fill="none" stroke="currentColor" strokeWidth={0.5} strokeLinejoin="round">
      <path d={path} vectorEffect="non-scaling-stroke" />
    </svg>
  );
});
