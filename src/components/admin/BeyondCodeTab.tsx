import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Plus, Trash2, ArrowUp, ArrowDown, Loader2, Star, StarHalf } from 'lucide-react';
import * as fb from '@/lib/firestore';
import type { BeyondSkill } from '@/types/portfolio';
import { DEFAULT_BEYOND } from '@/data/defaults';
import { BEYOND_ICONS } from '@/components/BeyondCode';
import { StarRating } from '@/components/StarRating';
import { UrlInput } from '@/components/admin/UrlInput';
import { isValidLink } from '@/lib/utils';

const ICON_NAMES = Object.keys(BEYOND_ICONS);

// Half-step picker: each star is two buttons (left half = n - 0.5, right = n).
function HalfStarPicker({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map(n => (
          <span key={n} className="relative inline-flex">
            <button
              type="button"
              aria-label={`Rate ${n - 0.5} stars`}
              onClick={() => onChange(n - 0.5)}
              className="absolute left-0 top-0 z-10 h-full w-1/2"
            />
            <button
              type="button"
              aria-label={`Rate ${n} stars`}
              onClick={() => onChange(n)}
              className="absolute right-0 top-0 z-10 h-full w-1/2"
            />
            <Star
              className={`w-5 h-5 ${value >= n ? 'text-amber-400 fill-amber-400' : 'text-muted-foreground'}`}
            />
            {value >= n - 0.5 && value < n && (
              <StarHalf className="absolute inset-0 w-5 h-5 text-amber-400 fill-amber-400" />
            )}
          </span>
        ))}
      </div>
      <span className="text-xs text-muted-foreground font-mono">{value}/5</span>
    </div>
  );
}

export function BeyondCodeTab() {
  const qc = useQueryClient();
  const [items, setItems] = useState<BeyondSkill[]>(DEFAULT_BEYOND);

  const { data: saved, isLoading } = useQuery({
    queryKey: ['beyond'],
    queryFn: fb.getBeyondSkills,
    staleTime: 5 * 60 * 1000,
  });
  useEffect(() => { if (saved && saved.length > 0) setItems(saved); }, [saved]);

  const saveMut = useMutation({
    // Re-stamp `order` from array position so reordering always persists.
    mutationFn: () => fb.saveBeyondSkills(items.map((s, i) => ({ ...s, order: i }))),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['beyond'] });
      toast.success('Beyond Code saved!');
    },
    onError: (err) => toast.error(`Failed: ${(err as Error).message}`),
  });

  const up = (id: string, patch: Partial<BeyondSkill>) =>
    setItems(prev => prev.map(s => s.id === id ? { ...s, ...patch } : s));

  const move = (index: number, dir: -1 | 1) =>
    setItems(prev => {
      const next = [...prev];
      const target = index + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });

  const add = () =>
    setItems(prev => [...prev, {
      id: `b${Date.now()}`, name: '', icon: 'Activity', rating: 3,
      note: '', years: '', link: '', order: prev.length,
    }]);

  const linksValid = items.every(s => isValidLink(s.link));

  if (isLoading) {
    return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-accent" /></div>;
  }

  return (
    <div className="space-y-5 max-w-2xl">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <p className="text-sm text-muted-foreground">
          The “Beyond Code” cards between Stack and Contact on the homepage.
        </p>
        <div className="flex items-center gap-2 shrink-0">
          <Button variant="outline" size="sm" onClick={add}>
            <Plus className="w-4 h-4 mr-1.5" /> Add
          </Button>
          <Button
            className="bg-accent text-accent-foreground hover:bg-accent/90"
            onClick={() => saveMut.mutate()}
            disabled={saveMut.isPending || !linksValid}
          >
            {saveMut.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />} Save
          </Button>
        </div>
      </div>

      {items.length === 0 && (
        <p className="text-sm text-muted-foreground py-8 text-center">
          No entries — the section is hidden. Add one above.
        </p>
      )}

      {items.map((s, i) => (
        <Card key={s.id} className="glass-card border-accent/10">
          <CardContent className="p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="mono-label !text-[10px]">{String(i + 1).padStart(2, '0')}</span>
                <span className="text-sm font-medium text-foreground truncate">{s.name || 'New skill'}</span>
                <StarRating rating={s.rating} />
              </div>
              <div className="flex items-center gap-0.5 shrink-0">
                <Button size="icon" variant="ghost" className="w-7 h-7" disabled={i === 0} onClick={() => move(i, -1)}>
                  <ArrowUp className="w-3.5 h-3.5" />
                </Button>
                <Button size="icon" variant="ghost" className="w-7 h-7" disabled={i === items.length - 1} onClick={() => move(i, 1)}>
                  <ArrowDown className="w-3.5 h-3.5" />
                </Button>
                <Button size="icon" variant="ghost" className="hover:text-destructive" onClick={() => setItems(prev => prev.filter(x => x.id !== s.id))}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Name</Label>
                <Input value={s.name} onChange={e => up(s.id, { name: e.target.value })} placeholder="Piano / Keyboard" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Icon</Label>
                <select
                  value={s.icon}
                  onChange={e => up(s.id, { icon: e.target.value })}
                  className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm text-foreground outline-none focus:border-accent"
                >
                  {ICON_NAMES.map(n => <option key={n} value={n}>{n}</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Rating</Label>
                <div className="h-10 flex items-center">
                  <HalfStarPicker value={s.rating} onChange={v => up(s.id, { rating: v })} />
                </div>
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Years (optional)</Label>
                <Input value={s.years ?? ''} onChange={e => up(s.id, { years: e.target.value })} placeholder="6 yrs" />
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Note — one line</Label>
              <Textarea
                value={s.note}
                onChange={e => up(s.id, { note: e.target.value })}
                rows={2}
                placeholder="Play mostly by ear — film scores and worship sets."
              />
            </div>

            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Link (optional)</Label>
              <UrlInput value={s.link ?? ''} onChange={v => up(s.id, { link: v })} placeholder="https://…" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
