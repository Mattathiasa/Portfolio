import { Star } from 'lucide-react';

const SIZES = {
  sm: 'h-3.5 w-3.5',
  md: 'h-[18px] w-[18px]',
} as const;

// Read-only star display supporting half steps (the ranking derives values like
// 4.5). No rating set yet = treated as 5, so projects look complete until the
// admin runs the ranking.
export const StarRating = ({
  rating,
  size = 'sm',
}: {
  rating?: number;
  size?: keyof typeof SIZES;
}) => {
  const value = rating ?? 5;
  const dim = SIZES[size];

  return (
    <div className="flex items-center gap-0.5" aria-label={`${value} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, i) => {
        const full = value >= i + 1;
        const half = !full && value >= i + 0.5;
        return (
          <span key={i} className={`relative inline-block ${dim}`}>
            <Star
              className={`${dim} ${full ? 'fill-amber-400 text-amber-400' : 'text-foreground/20'}`}
            />
            {/* Half star: the filled copy clipped to the left half, laid over
                the empty one. */}
            {half && (
              <span className="pointer-events-none absolute inset-0 overflow-hidden [clip-path:inset(0_50%_0_0)]">
                <Star className={`${dim} fill-amber-400 text-amber-400`} />
              </span>
            )}
          </span>
        );
      })}
    </div>
  );
};

// Pill shown next to the stars on the single best project. Once a ranking is
// saved exactly one project scores 5, so this is genuinely exclusive; before
// that, unrated projects all default to 5 and all show it.
export const TopRatedBadge = ({ rating }: { rating?: number }) => {
  if ((rating ?? 5) !== 5) return null;
  return (
    <span className="rounded-full border border-accent/40 bg-accent/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.06em] text-accent">
      Top rated
    </span>
  );
};
