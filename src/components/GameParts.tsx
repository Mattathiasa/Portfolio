import type { GameEntry } from '@/data/games';
import { toProjectMedia } from '@/types/portfolio';
import { StarRating } from '@/components/StarRating';
import { useContent } from '@/hooks/useContent';

const secondary =
  'inline-flex min-h-11 items-center rounded-full border border-foreground/25 px-5 py-2 font-mono text-xs uppercase tracking-[0.06em] text-foreground transition-colors hover:border-accent hover:text-accent';

/** Play / Download / Landing page. A link the game doesn't have gets no button. */
export function GameActions({ game }: { game: GameEntry }) {
  const { info, name, playUrl } = game;
  const external = { target: '_blank', rel: 'noopener noreferrer' };
  const primary =
    'inline-flex min-h-11 items-center rounded-full bg-accent px-6 py-2 font-mono text-xs uppercase tracking-[0.06em] text-accent-foreground transition-colors hover:bg-accent-hover';

  return (
    <div className="flex flex-wrap items-center gap-3">
      {playUrl && (
        <a href={playUrl} data-warm {...external} className={primary} aria-label={`Play ${name}`}>
          Play now
        </a>
      )}
      {info.offline && (
        <span className="inline-flex min-h-11 items-center rounded-full border border-dashed border-foreground/25 px-5 py-2 font-mono text-xs uppercase tracking-[0.06em] text-foreground/60">
          Not playable right now
        </span>
      )}
      {info.downloadUrl && (
        <a
          href={info.downloadUrl}
          {...external}
          className={playUrl ? secondary : primary}
          aria-label={`Download ${name}`}
        >
          Download
        </a>
      )}
      {info.landingUrl && (
        <a href={info.landingUrl} {...external} className={secondary} aria-label={`${name} landing page`}>
          Landing page
        </a>
      )}
    </div>
  );
}

/** The rating set in Admin. Unrated games show nothing rather than a default. */
export function GameRating({ game }: { game: GameEntry }) {
  const { c } = useContent();
  const { rating } = game.project;
  if (rating === undefined) return null;
  return (
    <div className="flex items-center gap-2.5">
      <StarRating rating={rating} />
      <span className="font-mono text-[11px] text-foreground/60">
        {rating} · {c('gamesRatingLabel')}
      </span>
    </div>
  );
}

export function GameCover({
  game,
  index = 0,
  eager = false,
  className = '',
}: {
  game: GameEntry;
  index?: number;
  eager?: boolean;
  className?: string;
}) {
  const media = toProjectMedia(game.project);
  const image = media[index] ?? media[0];
  return (
    <div className={`aspect-[16/10] w-full overflow-hidden bg-secondary ${className}`}>
      {image && (
        <img
          src={image.url}
          alt={`${game.name} screenshot`}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          className={`h-full w-full ${image.fit === 'contain' ? 'object-contain' : 'object-cover object-top'}`}
        />
      )}
    </div>
  );
}
