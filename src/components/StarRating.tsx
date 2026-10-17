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
