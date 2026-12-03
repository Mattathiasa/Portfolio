import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Loader2, RotateCcw } from 'lucide-react';
import * as fb from '@/lib/firestore';
import { DEFAULT_PRICING, type PricingConfig } from '@/data/pricing';

const clone = (c: PricingConfig): PricingConfig => JSON.parse(JSON.stringify(c));

/** Narrow number field — empty input is treated as 0 rather than NaN. */
function Num({
  label, value, onChange, step = 1, suffix,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  step?: number;
  suffix?: string;
}) {
  return (
    <div className="space-y-1">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      <div className="relative">
        <Input
          type="number"
          step={step}
          value={String(value)}
          onChange={e => onChange(e.target.value === '' ? 0 : Number(e.target.value))}
          className={suffix ? 'pr-10' : undefined}
        />
        {suffix && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[11px] text-muted-foreground">
            {suffix}
          </span>
        )}
      </div>
    </div>
  );
}

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <Card className="glass-card border-accent/10">
      <CardContent className="p-4 space-y-3">
        <div>
          <p className="text-sm font-medium text-foreground">{title}</p>
          {hint && <p className="text-xs text-muted-foreground mt-0.5">{hint}</p>}
        </div>
        {children}
      </CardContent>
    </Card>
  );
}

export function PricingTab() {
  const qc = useQueryClient();
  const [cfg, setCfg] = useState<PricingConfig>(() => clone(DEFAULT_PRICING));

  const { data: saved, isLoading } = useQuery({
    queryKey: ['pricing'],
    queryFn: fb.getPricing,
    staleTime: 5 * 60 * 1000,
  });
  // Shallow-merge so keys added to the defaults later still appear.
  useEffect(() => { if (saved) setCfg({ ...clone(DEFAULT_PRICING), ...saved }); }, [saved]);

  const saveMut = useMutation({
    mutationFn: () => fb.savePricing(cfg),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['pricing'] });
      toast.success('Pricing saved — live on /estimate');
    },
    onError: (err) => toast.error(`Failed: ${(err as Error).message}`),
  });

  // Patch one row of one array section by index.
  const patchAt = <K extends keyof PricingConfig>(
    key: K,
    index: number,
    patch: Record<string, unknown>,
  ) =>
    setCfg(prev => {
      const list = prev[key] as unknown as Record<string, unknown>[];
      const next = list.map((row, i) => (i === index ? { ...row, ...patch } : row));
      return { ...prev, [key]: next } as PricingConfig;
    });

  if (isLoading) {
    return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-accent" /></div>;
  }

  return (
    <div className="space-y-5 max-w-2xl">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <p className="text-sm text-muted-foreground">
          Every number the <span className="text-foreground">/estimate</span> page shows. All prices in USD.
        </p>
        <div className="flex items-center gap-2 shrink-0">
          <Button variant="ghost" size="sm" onClick={() => setCfg(clone(DEFAULT_PRICING))}>
            <RotateCcw className="w-3.5 h-3.5 mr-1.5" /> Reset
          </Button>
          <Button
            className="bg-accent text-accent-foreground hover:bg-accent/90"
            onClick={() => saveMut.mutate()}
            disabled={saveMut.isPending}
          >
            {saveMut.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />} Save
          </Button>
        </div>
      </div>

      <Section title="Globals" hint="The exchange rate and how wide the quoted range is.">
        <div className="grid sm:grid-cols-2 gap-3">
          <Num
            label="1 USD in ETB" value={cfg.usdToEtb} suffix="ETB"
            onChange={v => setCfg(p => ({ ...p, usdToEtb: v }))}
          />
          <Num
            label="Range spread" value={cfg.rangeSpread} step={0.01} suffix={`±${Math.round(cfg.rangeSpread * 100)}%`}
            onChange={v => setCfg(p => ({ ...p, rangeSpread: v }))}
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs text-muted-foreground">Disclaimer shown under the total</Label>
          <Textarea
            rows={2}
            value={cfg.disclaimer}
            onChange={e => setCfg(p => ({ ...p, disclaimer: e.target.value }))}
          />
        </div>
      </Section>

      <Section title="Project types" hint="Base price, per-unit price, size range and rough schedule.">
        <div className="space-y-4">
          {cfg.projectTypes.map((t, i) => (
            <div key={t.id} className="space-y-3 rounded-md border border-border/50 p-3">
              <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-accent">{t.label}</p>
              <div className="grid sm:grid-cols-2 gap-3">
                <Num label="Base" value={t.baseUsd} suffix="$"
                  onChange={v => patchAt('projectTypes', i, { baseUsd: v })} />
                <Num label={`Per ${t.unitLabelOne}`} value={t.perUnitUsd} suffix="$"
                  onChange={v => patchAt('projectTypes', i, { perUnitUsd: v })} />
                <Num label="Min units" value={t.minUnits}
                  onChange={v => patchAt('projectTypes', i, { minUnits: v })} />
                <Num label="Max units" value={t.maxUnits}
                  onChange={v => patchAt('projectTypes', i, { maxUnits: v })} />
                <Num label="Default units" value={t.defaultUnits}
                  onChange={v => patchAt('projectTypes', i, { defaultUnits: v })} />
                <Num label="Base weeks" value={t.weeksBase} step={0.5}
                  onChange={v => patchAt('projectTypes', i, { weeksBase: v })} />
                <Num label={`Weeks per ${t.unitLabelOne}`} value={t.weeksPerUnit} step={0.1}
                  onChange={v => patchAt('projectTypes', i, { weeksPerUnit: v })} />
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Features" hint="Flat add-ons the client ticks on.">
        <div className="space-y-2">
          {cfg.features.map((f, i) => (
            <div key={f.id} className="grid grid-cols-[1fr_110px] items-end gap-3">
              <div className="space-y-1 min-w-0">
                <Label className="text-xs text-muted-foreground truncate">{f.label}</Label>
                <Input
                  value={f.note ?? ''}
                  onChange={e => patchAt('features', i, { note: e.target.value })}
                  placeholder="Short explanation shown to the client"
                  className="text-xs"
                />
              </div>
              <Num label="Price" value={f.usd} suffix="$"
                onChange={v => patchAt('features', i, { usd: v })} />
            </div>
          ))}
        </div>
      </Section>

      {([
        ['designTiers', 'Design levels'],
        ['timelineTiers', 'Timeline options'],
        ['platformTiers', 'Mobile platforms'],
      ] as const).map(([key, title]) => (
        <Section key={key} title={title} hint="Multipliers applied to the whole build. 1 = no change.">
          <div className="space-y-2">
            {cfg[key].map((t, i) => (
              <div key={t.id} className="grid grid-cols-[1fr_110px] items-end gap-3">
                <div className="space-y-1 min-w-0">
                  <Label className="text-xs text-muted-foreground truncate">{t.label}</Label>
                  <Input
                    value={t.note ?? ''}
                    onChange={e => patchAt(key, i, { note: e.target.value })}
                    placeholder="Short explanation"
                    className="text-xs"
                  />
                </div>
                <Num label="Multiplier" value={t.factor} step={0.05} suffix="×"
                  onChange={v => patchAt(key, i, { factor: v })} />
              </div>
            ))}
          </div>
        </Section>
      ))}

      <Section title="Hosting & support" hint="Flat add-on after the multipliers.">
        <div className="space-y-2">
          {cfg.maintenance.map((m, i) => (
            <div key={m.id} className="grid grid-cols-[1fr_110px] items-end gap-3">
              <div className="space-y-1 min-w-0">
                <Label className="text-xs text-muted-foreground truncate">{m.label}</Label>
                <Input
                  value={m.note ?? ''}
                  onChange={e => patchAt('maintenance', i, { note: e.target.value })}
                  placeholder="Short explanation"
                  className="text-xs"
                />
              </div>
              <Num label="Price" value={m.usd} suffix="$"
                onChange={v => patchAt('maintenance', i, { usd: v })} />
            </div>
          ))}
        </div>
      </Section>
    </div>
  );
}
