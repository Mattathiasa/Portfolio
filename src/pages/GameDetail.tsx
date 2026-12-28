import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { Navigation } from '@/components/Navigation';
import { Footer } from '@/components/Footer';
import { GameActions, GameCover, GameRating } from '@/components/GameParts';
import { SmoothScrollProvider } from '@/providers/SmoothScrollProvider';
import { useContent } from '@/hooks/useContent';
import { useGames } from '@/hooks/useGames';
import { useWarmLinks } from '@/hooks/useWarmLinks';
import { toProjectMedia } from '@/types/portfolio';
import type { GameEntry } from '@/data/games';

function Detail({ game }: { game: GameEntry }) {
  const { c } = useContent();
  const { info, project, name } = game;
  const media = toProjectMedia(project);
  const [active, setActive] = useState(0);
  const facts = [
    { label: 'Players', value: info.players },
    { label: 'Plays on', value: info.platform },
    { label: 'Built with', value: (project.techStack ?? []).slice(0, 4).join(', ') },
  ].filter((f) => f.value);

  return (
    <>
      <h1 className="!text-[clamp(44px,8vw,104px)]">{name}</h1>
      <div className="mt-5">
        <GameRating game={game} />
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1.35fr_1fr] lg:gap-14">
        <div className="min-w-0">
          <GameCover game={game} index={active} eager className="rounded-md border hairline" />
          {media.length > 1 && (
            <ul className="mt-3 flex flex-wrap gap-2">
              {media.map((m, i) => (
                <li key={m.url + i}>
                  <button
                    type="button"
                    onClick={() => setActive(i)}
                    aria-label={`View image ${i + 1} of ${name}`}
                    aria-pressed={i === active}
                    className={`h-14 w-20 overflow-hidden rounded border transition-colors ${
                      i === active ? 'border-accent' : 'border-foreground/15 hover:border-foreground/40'
                    }`}
                  >
                    <img src={m.url} alt="" loading="lazy" className="h-full w-full object-cover" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <p className="max-w-[52ch] text-[19px] text-foreground/90">{game.about}</p>
          <div className="mt-7">
            <GameActions game={game} />
          </div>
          {info.offline && (
            <p className="mt-4 max-w-[46ch] text-sm text-foreground/65">
              This one isn’t working at the moment. The rules are below for when it is back.
            </p>
          )}
          {info.downloadNote && (
            <p className="mt-4 max-w-[46ch] text-sm text-foreground/65">
              {info.downloadUrl ? info.downloadNote : `To install: ${info.downloadNote}`}
            </p>
          )}
          <dl className="mt-8 border-t hairline">
            {facts.map((f) => (
              <div key={f.label} className="flex justify-between gap-6 border-b hairline py-3">
                <dt className="text-sm text-foreground/60">{f.label}</dt>
                <dd className="text-right text-sm">{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {info.howToPlay.length > 0 && (
        <section className="mt-[clamp(56px,9vh,96px)]" aria-labelledby="how-to-play">
          <h2 id="how-to-play">How to play</h2>
          <ol className="mt-8 max-w-[760px] border-t hairline">
            {info.howToPlay.map((step, i) => (
              <li key={i} className="flex gap-6 border-b hairline py-5">
                <span className="w-8 shrink-0 font-serif text-3xl leading-none text-accent" aria-hidden>
                  {i + 1}
                </span>
                <span className="text-[17px] text-foreground/85">{step}</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      {project.challenges && (
        <p className="mt-10 text-foreground/65">
          Curious how it was built?{' '}
          <Link to="/projects" className="text-accent underline underline-offset-4 hover:text-accent-hover">
            See {c('workHeading').toLowerCase()}
          </Link>
        </p>
      )}
    </>
  );
}

const GameDetail = () => {
  const { slug } = useParams();
  const mainRef = useRef<HTMLElement>(null);
  const { games, isLoading } = useGames();
  const game = games.find((g) => g.slug === slug);
  useWarmLinks(mainRef, game);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  const name = game?.name;
  useEffect(() => {
    if (!name) return;
    const prev = document.title;
    document.title = `${name} · Games · Mattathias Abraham`;
    return () => {
      document.title = prev;
    };
  }, [name]);

  return (
    <SmoothScrollProvider>
      <div className="relative min-h-screen">
        <Navigation />
        <main ref={mainRef} className="section-shell relative z-10 min-h-[80vh]">
          <p className="mono-label mb-5">
            <Link to="/games" className="transition-colors hover:text-accent">
              ← All games
            </Link>
          </p>
          {isLoading ? (
            <Loader2 className="h-8 w-8 animate-spin text-accent" aria-label="Loading" />
          ) : game ? (
            <Detail key={game.slug} game={game} />
          ) : (
            <>
              <h1 className="!text-[clamp(40px,6vw,72px)]">No game here</h1>
              <p className="mt-4 text-foreground/75">
                It may have been renamed. Every game is on the games page.
              </p>
            </>
          )}
        </main>
        <Footer />
      </div>
    </SmoothScrollProvider>
  );
};

export default GameDetail;
