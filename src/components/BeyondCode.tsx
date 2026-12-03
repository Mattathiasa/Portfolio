import { useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Piano, Keyboard, Music, Guitar, Goal, Dribbble, Volleyball, Car, Bike,
  Dumbbell, Trophy, Gamepad2, Camera, Activity, ArrowUpRight,
} from 'lucide-react';
import { getBeyondSkills } from '@/lib/firestore';
import { isFirebaseConfigured } from '@/lib/firebase';
import { DEFAULT_BEYOND } from '@/data/defaults';
import { useContent } from '@/hooks/useContent';
import { StarRating } from '@/components/StarRating';
import { gsap, useGSAP } from '@/lib/gsap';

// Static allow-list rather than a dynamic import, so the icons stay in the main
// chunk and the admin can offer a closed set to pick from.
export const BEYOND_ICONS = {
  Piano, Keyboard, Music, Guitar, Goal, Dribbble, Volleyball, Car, Bike,
  Dumbbell, Trophy, Gamepad2, Camera, Activity,
} as const;

export type BeyondIconName = keyof typeof BEYOND_ICONS;

export const BeyondCode = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const { c } = useContent();

  const { data: saved } = useQuery({
    queryKey: ['beyond'],
    queryFn: getBeyondSkills,
    enabled: isFirebaseConfigured,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  const skills = (saved && saved.length > 0 ? saved : DEFAULT_BEYOND)
    .slice()
    .sort((a, b) => a.order - b.order);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const mm = gsap.matchMedia();
      mm.add(
        {
          motionOk: '(prefers-reduced-motion: no-preference)',
          reduced: '(prefers-reduced-motion: reduce)',
        },
        (ctx) => {
          const reveals = gsap.utils.toArray<HTMLElement>('[data-reveal]', section);
          if (ctx.conditions?.reduced) {
            gsap.set(reveals, { opacity: 1, y: 0 });
            return;
          }
          reveals.forEach((el) => {
            gsap.from(el, {
              y: 24,
              opacity: 0,
              duration: 0.8,
              ease: 'power3.out',
              scrollTrigger: { trigger: el, start: 'top 88%', once: true },
            });
          });
        }
      );
    },
    { scope: sectionRef, dependencies: [skills.length], revertOnUpdate: true }
  );

  if (skills.length === 0) return null;

  return (
    <section
      id="beyond"
      ref={sectionRef}
      className="relative border-t hairline [scroll-margin-top:64px]"
    >
      <div className="section-shell">
        <div data-reveal className="mb-[clamp(32px,5vh,56px)] flex items-end justify-between gap-6">
          <div>
            <h2>{c('beyondHeading')}</h2>
            <p className="mt-3 max-w-[48ch] text-[15px] text-foreground/60">
              {c('beyondSubtitle')}
            </p>
          </div>
          <span className="mono-label shrink-0 pb-2">{c('beyondIndexLabel')}</span>
        </div>

        {/* Same 1px-divider cell grid as the Stack section, so it reads as a pair. */}
        <div
          data-reveal
          className="grid gap-px overflow-hidden rounded-md border hairline bg-foreground/10 sm:grid-cols-2 lg:grid-cols-3"
        >
          {skills.map((skill) => {
            const Icon = BEYOND_ICONS[skill.icon as BeyondIconName] ?? Activity;
            return (
              <div key={skill.id} className="flex flex-col gap-3 bg-card p-6">
                <div className="flex items-start justify-between gap-4">
                  <Icon className="h-5 w-5 shrink-0 text-accent" aria-hidden />
                  {skill.years && <span className="mono-label !text-[10px]">{skill.years}</span>}
                </div>

                <h3 className="!text-[22px]">{skill.name}</h3>

                <div className="flex items-center gap-2">
                  <StarRating rating={skill.rating} size="md" />
                  <span className="mono-label !text-[10px]">{skill.rating}/5</span>
                </div>

                <p className="text-[15px] leading-[1.55] text-foreground/70">{skill.note}</p>

                {skill.link && (
                  <a
                    href={skill.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-warm
                    className="mono-label !text-[11px] mt-auto inline-flex items-center gap-1.5 transition-colors hover:text-accent"
                  >
                    See it <ArrowUpRight className="h-3 w-3" aria-hidden />
                  </a>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
