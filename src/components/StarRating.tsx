import { Star } from 'lucide-react';

// Read-only 5-star display. No rating set yet = treated as 5 (every project
// shows a full rating until the admin dials it down for a specific project).
export const StarRating = ({ rating }: { rating?: number }) => {
  const value = rating ?? 5;
  return (
    <div className="flex items-center gap-0.5" aria-label={`${value} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          className={`h-3.5 w-3.5 ${
            i < value ? 'fill-amber-400 text-amber-400' : 'text-foreground/20'
          }`}
        />
      ))}
    </div>
  );
};

// Pill shown next to the stars on 5-star projects (including unrated ones,
// since unset defaults to 5 — becomes selective as other ratings are dialed down).
export const TopRatedBadge = ({ rating }: { rating?: number }) => {
  if ((rating ?? 5) !== 5) return null;
  return (
    <span className="rounded-full border border-accent/40 bg-accent/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.06em] text-accent">
      Top rated
    </span>
  );
};
