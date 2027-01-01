import { memo } from 'react';
import { PaperView } from '../engine/PaperView';
import { foldFigure } from '../figures';
import type { FigureDef } from '../figures/types';
import { styleOf } from '../lib/figure';

export const Portrait = memo(function Portrait({ figure, className, label = true }: { figure: FigureDef; className?: string; label?: boolean }) {
  return <PaperView model={foldFigure(figure).portrait} portrait style={styleOf(figure)} className={className} label={label ? `${figure.name}, folded` : undefined} />;
});
