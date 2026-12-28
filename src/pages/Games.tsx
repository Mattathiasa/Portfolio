import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Navigation } from '@/components/Navigation';
import { Footer } from '@/components/Footer';
import { GameActions, GameCover, GameRating } from '@/components/GameParts';
import { SmoothScrollProvider } from '@/providers/SmoothScrollProvider';
import { useContent } from '@/hooks/useContent';
import { useGames } from '@/hooks/useGames';
import { useWarmLinks } from '@/hooks/useWarmLinks';

const Games = () => {
  const mainRef = useRef<HTMLElement>(null);
  const { c } = useContent();
  const { games, isLoading } = useGames();
  useWarmLinks(mainRef, games);

  useEffect(() => {
    const prev = document.title;
    document.title = 'Games · Mattathias Abraham';
    window.scrollTo(0, 0);
    return () => {
      document.title = prev;
    };
  }, []);

  return (
    <SmoothScrollProvider>
      <div className="relative min-h-screen">
        <Navigation />
        <main ref={mainRef} className="relative z-10">
          <section className="section-shell">
            <p className="mono-label mb-5">
              <Link to="/" className="transition-colors hover:text-accent">
                ← {c('brandLabel')}
              </Link>
            </p>
            <h1 className="!text-[clamp(44px,8vw,104px)]">{c('gamesHeading')}</h1>
            <p className="mt-5 max-w-[52ch] text-[17px] text-foreground/75">{c('gamesSubtitle')}</p>

            <ul
              aria-busy={isLoading}
              className="mt-[clamp(40px,7vh,72px)] grid gap-x-8 gap-y-14 md:grid-cols-2"
            >
              {isLoading &&
                [0, 1, 2, 3].map((i) => (
                  <li key={i} className="flex flex-col gap-4">
                    <div className="aspect-[16/10] w-full animate-pulse rounded-md bg-foreground/10" />
                    <div className="h-8 w-1/2 animate-pulse rounded bg-foreground/10" />
                    <div className="h-4 w-full animate-pulse rounded bg-foreground/10" />
                  </li>
                ))}
              {games.map((game, i) => (
                <li key={game.slug} className="flex flex-col">
                  <Link
                    to={`/games/${game.slug}`}
                    className="group block"
                    aria-label={`${game.name}: rules and details`}
                  >
                    <GameCover
                      game={game}
                      eager={i < 2}
                      className="rounded-md border hairline transition-colors group-hover:border-accent/60"
                    />
                    <h2 className="mt-5 !text-[clamp(30px,3.2vw,44px)] transition-colors group-hover:text-accent">
                      {game.name}
                    </h2>
                  </Link>
                  <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1.5">
                    <GameRating game={game} />
                    <p className="font-mono text-[11px] text-foreground/60">
                      {[game.info.players, game.info.platform].filter(Boolean).join(' · ')}
                    </p>
                  </div>
                  <p className="mb-6 mt-3 max-w-[58ch] text-foreground/80">{game.about}</p>
                  <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-3">
                    <GameActions game={game} />
                    <Link
                      to={`/games/${game.slug}`}
                      className="inline-flex min-h-11 items-center font-mono text-xs uppercase tracking-[0.06em] text-foreground/70 underline decoration-foreground/25 underline-offset-4 transition-colors hover:text-accent"
                      aria-label={`How to play ${game.name}`}
                    >
                      How to play
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </main>
        <Footer />
      </div>
    </SmoothScrollProvider>
  );
};

export default Games;
