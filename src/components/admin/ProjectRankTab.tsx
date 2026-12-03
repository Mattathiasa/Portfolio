import { useState, useMemo, useEffect, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, RotateCcw, Undo2, Save, Trophy, Equal } from 'lucide-react';
import * as fb from '@/lib/firestore';
import type { Project } from '@/types/portfolio';
import { toProjectMedia } from '@/types/portfolio';
import { DEFAULT_PROJECTS } from '@/data/defaults';
import { StarRating } from '@/components/StarRating';
import { ratingForRank } from '@/lib/rankToStars';
import {
  startDuel, currentPair, answer, isComplete, estimatedTotal,
  type DuelState, type DuelAnswer,
} from '@/lib/rankDuel';

// Cover image, falling back to the bundled asset by title (same trick the
// Projects tab uses for seeded projects that have no uploaded image yet).
const cover = (p: Project) => {
  const media = toProjectMedia(p);
  if (media[0]?.url) return media[0].url;
  return DEFAULT_PROJECTS.find(d => d.title === p.title)?.image ?? '';
};

/** One side of the duel — click anywhere on the card to pick it. */
function DuelCard({
  project, hint, onPick,
}: {
  project: Project;
  hint: string;
  onPick: () => void;
}) {
  const img = cover(project);
  return (
    <button
      type="button"
      onClick={onPick}
      className="group text-left rounded-lg border border-border bg-card overflow-hidden transition-colors hover:border-accent focus-visible:border-accent focus-visible:outline-none"
    >
      <div className="relative aspect-video bg-secondary/40">
        {img ? (
          <img src={img} alt={project.title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground/20 text-5xl font-bold">
            {project.title[0]}
          </div>
        )}
        {project.status && (
          <span className="absolute top-2 right-2 rounded-full border border-accent/30 bg-background/80 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.06em] text-accent backdrop-blur-sm">
            {project.status}
          </span>
        )}
      </div>
      <CardContent className="p-4 space-y-2">
        <h3 className="font-semibold text-foreground group-hover:text-accent transition-colors">
          {project.title}
        </h3>
        <p className="text-xs text-muted-foreground line-clamp-2">{project.description}</p>
        <div className="flex flex-wrap gap-1 pt-1">
          {(project.techStack ?? []).slice(0, 3).map(t => (
            <Badge key={t} variant="outline" className="text-[10px] border-accent/30 text-accent">{t}</Badge>
          ))}
        </div>
        <p className="mono-label !text-[10px] pt-1">{hint}</p>
      </CardContent>
    </button>
  );
}

export function ProjectRankTab() {
  const qc = useQueryClient();

  const { data: projects, isLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: fb.getProjects,
    staleTime: 5 * 60 * 1000,
  });

  // Only projects that are actually on the public site get ranked.
  const rankable = useMemo(
    () => ((projects ?? []) as Project[]).filter(p => p.visible !== false && p.id),
    [projects]
  );

  // History stack: the last entry is current, so Undo is a pop().
  const [history, setHistory] = useState<DuelState<Project>[]>([]);
  const state = history[history.length - 1];

  const reset = useCallback(() => {
    setHistory(rankable.length > 0 ? [startDuel(rankable)] : []);
  }, [rankable]);

  // (Re)seed whenever the project list changes identity.
  useEffect(() => { reset(); }, [reset]);

  const pair = state ? currentPair(state) : null;
  const done = !!state && isComplete(state);
  const total = estimatedTotal(rankable.length);

  const pick = useCallback((choice: DuelAnswer) => {
    setHistory(prev => {
      const cur = prev[prev.length - 1];
      if (!cur) return prev;
      const next = answer(cur, choice);
      return next === cur ? prev : [...prev, next];
    });
  }, []);

  const undo = useCallback(() => {
    setHistory(prev => (prev.length > 1 ? prev.slice(0, -1) : prev));
  }, []);

  // Keyboard: ←/→ pick a side, u undoes.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) return;
      if (e.key === 'u') { undo(); return; }
      if (!pair) return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); pick('candidate'); }
      if (e.key === 'ArrowRight') { e.preventDefault(); pick('against'); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [pair, pick, undo]);

  const saveMut = useMutation({
    mutationFn: () =>
      fb.saveProjectRanking(
        (state?.ranked ?? []).map((p, i) => ({
          id: p.id!,
          order: i,
          rating: ratingForRank(i, state!.ranked.length),
        }))
      ),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['projects'] });
      toast.success('Ranking saved — order and stars updated');
    },
    onError: (err) => toast.error(`Failed: ${(err as Error).message}`),
  });

  if (isLoading) {
    return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-accent" /></div>;
  }

  if (rankable.length < 2) {
    return (
      <p className="text-sm text-muted-foreground py-10 text-center">
        Ranking needs at least 2 visible projects — there {rankable.length === 1 ? 'is 1' : 'are none'} right now.
      </p>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <p className="text-sm text-foreground flex items-center gap-2">
            <Trophy className="w-4 h-4 text-accent" /> Pick your favourite of each pair
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            {rankable.length} visible projects · about {total} question{total !== 1 ? 's' : ''}.
            Saving writes both the star rating and the display order.
          </p>
        </div>
        <Button variant="ghost" size="sm" className="shrink-0" onClick={reset}>
          <RotateCcw className="w-3.5 h-3.5 mr-1.5" /> Restart
        </Button>
      </div>

      {/* ── Duel ── */}
      {pair && state && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <p className="mono-label !text-[11px]">
              Question {state.asked + 1} of ~{total}
            </p>
            <Button
              variant="ghost" size="sm"
              onClick={undo}
              disabled={history.length < 2}
            >
              <Undo2 className="w-3.5 h-3.5 mr-1.5" /> Undo
            </Button>
          </div>

          <div className="grid gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
            <DuelCard project={pair.candidate} hint="← or click" onPick={() => pick('candidate')} />
            <span className="mono-label !text-[11px] text-center sm:px-1">VS</span>
            <DuelCard project={pair.against} hint="→ or click" onPick={() => pick('against')} />
          </div>

          <div className="flex justify-center">
            <Button variant="outline" size="sm" onClick={() => pick('tie')}>
              <Equal className="w-3.5 h-3.5 mr-1.5" /> Too close to call
            </Button>
          </div>
        </div>
      )}

      {/* ── Result ── */}
      {done && state && (
        <div className="space-y-4">
          <p className="mono-label !text-[11px]">Result — best first</p>
          <Card className="glass-card border-accent/10">
            <CardContent className="p-0 divide-y divide-border/50">
              {state.ranked.map((p, i) => (
                <div key={p.id ?? p.title} className="flex items-center gap-3 p-3">
                  <span className="mono-label !text-[11px] w-6 shrink-0">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="flex-1 min-w-0 truncate text-sm text-foreground">{p.title}</span>
                  <StarRating rating={ratingForRank(i, state.ranked.length)} />
                  <span className="mono-label !text-[10px] w-7 text-right shrink-0">
                    {ratingForRank(i, state.ranked.length)}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>

          <div className="flex items-center gap-2 flex-wrap">
            <Button
              className="bg-accent text-accent-foreground hover:bg-accent/90"
              onClick={() => saveMut.mutate()}
              disabled={saveMut.isPending}
            >
              {saveMut.isPending
                ? <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                : <Save className="w-4 h-4 mr-2" />}
              Save ranking + stars
            </Button>
            <Button variant="ghost" onClick={undo} disabled={history.length < 2}>
              <Undo2 className="w-3.5 h-3.5 mr-1.5" /> Undo last pick
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
