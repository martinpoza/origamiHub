import { Heart } from 'lucide-react';
import { journal, useJournal } from '../lib/store';
import type { FigureDef } from '../figures/types';

export function FavoriteButton({ figure, text = false }: { figure: FigureDef; text?: boolean }) {
  const on = useJournal().favorites.includes(figure.id);
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={text ? undefined : on ? `Remove ${figure.name} from favorites` : `Add ${figure.name} to favorites`}
      onClick={() => journal.toggleFavorite(figure.id)}
      className={`inline-flex min-h-11 min-w-11 items-center justify-center gap-2.5 transition-colors duration-300 ${on ? 'text-shu' : 'text-ash hover:text-paper'}`}
    >
      <Heart size={18} strokeWidth={1.4} fill={on ? 'currentColor' : 'none'} />
      {text && <span className="text-sm text-paper">{on ? 'In your favorites' : 'Add to favorites'}</span>}
    </button>
  );
}
