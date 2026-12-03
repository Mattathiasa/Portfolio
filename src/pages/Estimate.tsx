import { useState, useMemo, useEffect, useRef, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import emailjs from '@emailjs/browser';
import { Check, Copy, Mail } from 'lucide-react';
import { Navigation } from '@/components/Navigation';
import { Footer } from '@/components/Footer';
import { SmoothScrollProvider } from '@/providers/SmoothScrollProvider';
import { useContent } from '@/hooks/useContent';
import { gsap, useGSAP } from '@/lib/gsap';
import { getPricing } from '@/lib/firestore';
import { isFirebaseConfigured } from '@/lib/firebase';
import { DEFAULT_PRICING } from '@/data/pricing';
import {
  calculateEstimate, estimateSummaryText, formatUsd,
  type EstimateSelection,
} from '@/lib/estimate';

const inputClass =
  'h-11 w-full rounded-md border border-foreground/15 bg-background px-3.5 text-[15px] text-foreground placeholder:text-foreground/35 outline-none transition-colors focus:border-accent';

/** Shared step wrapper: mono index + heading + body. */
const Step = ({
  index, title, hint, children,
}: {
  index: number;
  title: string;
  hint?: string;
  children: ReactNode;
}) => (
  <div data-reveal className="border-t hairline pt-7">
    <div className="mb-4 flex items-baseline gap-3">
      <span className="mono-label !text-[11px] !text-accent/70">
        {String(index).padStart(2, '0')}
      </span>
      <div>
        <h2 className="!text-[24px]">{title}</h2>
        {hint && <p className="mt-1 text-sm text-foreground/55">{hint}</p>}
      </div>
    </div>
    {children}
  </div>
);

/** Radio pill used for design / timeline / platform / support. */
const Pill = ({
  active, label, note, onClick,
}: {
  active: boolean;
  label: string;
  note?: string;
  onClick: () => void;
}) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={active}
    className={`rounded-md border px-4 py-3 text-left transition-colors ${
      active
        ? 'border-accent bg-accent/10'
        : 'border-foreground/15 hover:border-foreground/40'
    }`}
  >
    <span className={`block font-mono text-[12px] uppercase tracking-[0.06em] ${active ? 'text-accent' : 'text-foreground/70'}`}>
      {label}
    </span>
    {note && <span className="mt-1 block text-[13px] text-foreground/50">{note}</span>}
  </button>
);

const Estimate = () => {
  const mainRef = useRef<HTMLElement>(null);
  const { c } = useContent();

  useEffect(() => {
    const prev = document.title;
    document.title = 'Estimate · Mattathias Abraham';
    window.scrollTo(0, 0);
    return () => { document.title = prev; };
  }, []);

  // Admin-editable overrides, falling back to the bundled defaults.
  const { data: savedPricing } = useQuery({
    queryKey: ['pricing'],
    queryFn: getPricing,
    enabled: isFirebaseConfigured,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
  const cfg = useMemo(() => ({ ...DEFAULT_PRICING, ...(savedPricing ?? {}) }), [savedPricing]);

  const [sel, setSel] = useState<EstimateSelection>(() => ({
    typeId: DEFAULT_PRICING.projectTypes[1].id,     // Web app — the common case
    units: DEFAULT_PRICING.projectTypes[1].defaultUnits,
    featureIds: [],
    designId: 'custom',
    timelineId: 'standard',
    platformId: 'both',
    maintenanceId: 'none',
  }));

  const activeType = cfg.projectTypes.find(t => t.id === sel.typeId) ?? cfg.projectTypes[0];
  const result = useMemo(() => calculateEstimate(sel, cfg), [sel, cfg]);

  // Switching type re-clamps the size into the new range and resets it to that
  // type's sensible default.
  const pickType = (id: string) => {
    const t = cfg.projectTypes.find(x => x.id === id);
    if (!t) return;
    setSel(prev => ({ ...prev, typeId: id, units: t.defaultUnits }));
  };

  const toggleFeature = (id: string) =>
    setSel(prev => ({
      ...prev,
      featureIds: prev.featureIds.includes(id)
        ? prev.featureIds.filter(f => f !== id)
        : [...prev.featureIds, id],
    }));

  // ── Request form (same shape as the Contact section) ──
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', note: '' });
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState('');
  const [copied, setCopied] = useState(false);

  const summary = () => estimateSummaryText(sel, result, cfg);

  const copySummary = async () => {
    try {
      await navigator.clipboard.writeText(summary());
      setCopied(true);
      toast.success('Estimate copied to your clipboard');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Could not copy — select the breakdown manually instead.');
    }
  };

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setStatus('Sending your estimate…');
    try {
      await emailjs.send(
        import.meta.env.VITE_EMAILJS_SERVICE_ID,
        import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
        {
          from_name: form.name,
          from_email: form.email,
          subject: `Project estimate: ${activeType.label} · ${formatUsd(result.usdLow)}–${formatUsd(result.usdHigh)}`,
          message: form.note.trim()
            ? `${summary()}\n\nNOTES FROM CLIENT\n${form.note.trim()}`
            : summary(),
          to_email: 'mattathiasabraham@gmail.com',
        },
        import.meta.env.VITE_EMAILJS_PUBLIC_KEY
      );
      toast.success('Sent — I’ll get back to you shortly.');
      setStatus('Sent — I’ll get back to you shortly.');
      setForm({ name: '', email: '', note: '' });
      setShowForm(false);
    } catch {
      toast.error('Could not send. Copy the summary and email it instead.');
      setStatus('Could not send. Copy the summary and email it instead.');
    } finally {
      setSending(false);
    }
  };

  useGSAP(
    () => {
      const scope = mainRef.current;
      if (!scope) return;
      const mm = gsap.matchMedia();
      mm.add(
        {
          motionOk: '(prefers-reduced-motion: no-preference)',
          reduced: '(prefers-reduced-motion: reduce)',
        },
        (ctx) => {
          const reveals = gsap.utils.toArray<HTMLElement>('[data-reveal]', scope);
          if (ctx.conditions?.reduced) {
            gsap.set(reveals, { opacity: 1, y: 0 });
            return;
          }
          gsap.fromTo(
            reveals,
            { y: 24, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out', stagger: 0.05, overwrite: true }
          );
        }
      );
    },
    { scope: mainRef, dependencies: [activeType.id], revertOnUpdate: true }
  );

  const range = (
    <>
      <p className="font-serif text-[clamp(32px,4vw,44px)] leading-none text-foreground">
        {formatUsd(result.usdLow)} <span className="text-foreground/40">—</span> {formatUsd(result.usdHigh)}
      </p>
      <p className="mt-2 font-mono text-[13px] text-accent">
        ETB {result.etbLow.toLocaleString('en-US')} — {result.etbHigh.toLocaleString('en-US')}
      </p>
      <p className="mono-label !text-[11px] mt-2">
        ~{result.weeksLow}–{result.weeksHigh} weeks
      </p>
    </>
  );

  return (
    <SmoothScrollProvider>
      {/* Bottom padding clears the fixed mobile total bar so it never covers the footer. */}
      <div className="relative min-h-screen pb-[72px] lg:pb-0">
        <Navigation />
        <main ref={mainRef} className="relative z-10">
          {/* ── Header ── */}
          <section className="section-shell !pb-[clamp(24px,4vh,40px)]">
            <p data-reveal className="mono-label mb-5">
              <Link to="/" className="transition-colors hover:text-accent">
                ← {c('brandLabel')}
              </Link>
            </p>
            <h1 data-reveal className="!text-[clamp(40px,7vw,88px)]">{c('estimateHeading')}</h1>
            <p data-reveal className="mt-5 max-w-[56ch] text-[17px] leading-[1.55] text-foreground/70">
              {c('estimateSubtitle')}
            </p>
          </section>

          {/* ── Configurator + summary ── */}
          <section className="section-shell !pt-0">
            <div className="grid gap-10 lg:grid-cols-[1fr_360px] lg:gap-14">
              {/* Left: the steps */}
              <div className="min-w-0 space-y-7">
                <Step index={1} title="What are you building?">
                  <div className="grid gap-3 sm:grid-cols-2">
                    {cfg.projectTypes.map(t => {
                      const active = t.id === sel.typeId;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => pickType(t.id)}
                          aria-pressed={active}
                          className={`rounded-lg border p-5 text-left transition-colors ${
                            active ? 'border-accent bg-accent/[0.07]' : 'border-foreground/15 hover:border-foreground/40'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="!text-[20px]">{t.label}</h3>
                            {active && <Check className="h-4 w-4 shrink-0 text-accent" aria-hidden />}
                          </div>
                          <p className="mt-2 text-[14px] leading-[1.5] text-foreground/60">{t.blurb}</p>
                          <p className="mono-label !text-[10px] mt-3">from {formatUsd(t.baseUsd)}</p>
                        </button>
                      );
                    })}
                  </div>
                </Step>

                <Step
                  index={2}
                  title="How big is it?"
                  hint={`Rough count of ${activeType.unitLabel} — you can change this later.`}
                >
                  <div className="flex items-center gap-5">
                    <input
                      type="range"
                      min={activeType.minUnits}
                      max={activeType.maxUnits}
                      step={1}
                      value={sel.units}
                      onChange={e => setSel(prev => ({ ...prev, units: Number(e.target.value) }))}
                      aria-label={`Number of ${activeType.unitLabel}`}
                      className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-foreground/15 accent-accent [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-accent"
                    />
                    <span className="w-28 shrink-0 text-right font-mono text-sm text-foreground">
                      {sel.units} {sel.units === 1 ? activeType.unitLabelOne : activeType.unitLabel}
                    </span>
                  </div>
                </Step>

                <Step index={3} title="What does it need to do?" hint="Pick everything that applies.">
                  <div className="grid gap-px overflow-hidden rounded-md border hairline bg-foreground/10 sm:grid-cols-2">
                    {cfg.features.map(f => {
                      const active = sel.featureIds.includes(f.id);
                      return (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => toggleFeature(f.id)}
                          aria-pressed={active}
                          className={`flex items-start gap-3 bg-card p-4 text-left transition-colors ${
                            active ? 'bg-accent/[0.07]' : 'hover:bg-secondary/40'
                          }`}
                        >
                          <span
                            aria-hidden
                            className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                              active ? 'border-accent bg-accent text-accent-foreground' : 'border-foreground/30'
                            }`}
                          >
                            {active && <Check className="h-3 w-3" strokeWidth={3} />}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-[15px] text-foreground">{f.label}</span>
                            {f.note && <span className="mt-0.5 block text-[13px] text-foreground/50">{f.note}</span>}
                          </span>
                          <span className="mono-label !text-[10px] shrink-0">+{formatUsd(f.usd)}</span>
                        </button>
                      );
                    })}
                  </div>
                </Step>

                <Step index={4} title="Design">
                  <div className="grid gap-3 sm:grid-cols-3">
                    {cfg.designTiers.map(t => (
                      <Pill
                        key={t.id}
                        active={t.id === sel.designId}
                        label={t.label}
                        note={t.note}
                        onClick={() => setSel(prev => ({ ...prev, designId: t.id }))}
                      />
                    ))}
                  </div>
                </Step>

                <Step index={5} title="Timeline">
                  <div className="grid gap-3 sm:grid-cols-2">
                    {cfg.timelineTiers.map(t => (
                      <Pill
                        key={t.id}
                        active={t.id === sel.timelineId}
                        label={t.label}
                        note={t.note}
                        onClick={() => setSel(prev => ({ ...prev, timelineId: t.id }))}
                      />
                    ))}
                  </div>
                </Step>

                {/* Only mobile builds have a platform choice. */}
                {activeType.mobile && (
                  <Step index={6} title="Platforms">
                    <div className="grid gap-3 sm:grid-cols-3">
                      {cfg.platformTiers.map(t => (
                        <Pill
                          key={t.id}
                          active={t.id === sel.platformId}
                          label={t.label}
                          note={t.note}
                          onClick={() => setSel(prev => ({ ...prev, platformId: t.id }))}
                        />
                      ))}
                    </div>
                  </Step>
                )}

                <Step index={activeType.mobile ? 7 : 6} title="Hosting & support after launch">
                  <div className="grid gap-3 sm:grid-cols-3">
                    {cfg.maintenance.map(m => (
                      <Pill
                        key={m.id}
                        active={m.id === sel.maintenanceId}
                        label={m.label}
                        note={m.note}
                        onClick={() => setSel(prev => ({ ...prev, maintenanceId: m.id }))}
                      />
                    ))}
                  </div>
                </Step>
              </div>

              {/* Right: sticky summary */}
              <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start">
                <div className="rounded-lg border hairline bg-card p-[clamp(20px,3vw,28px)]">
                  <p className="mono-label !text-[11px] mb-3">Your estimate</p>
                  {range}

                  <ul className="mt-6 space-y-2 border-t hairline pt-5">
                    {result.lines.map((l, i) => (
                      <li key={`${l.label}-${i}`} className="flex items-baseline justify-between gap-3 text-[14px]">
                        <span className="min-w-0 text-foreground/70">
                          {l.label}
                          {l.detail && <span className="text-foreground/40"> · {l.detail}</span>}
                        </span>
                        <span className="shrink-0 font-mono text-[13px] text-foreground">
                          {l.usd !== undefined ? formatUsd(l.usd) : `×${l.factor}`}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <p className="mt-5 border-t hairline pt-4 text-sm leading-[1.5] text-foreground/60">
                    {c('estimateDisclaimer')}
                  </p>
                  <p className="mono-label !text-[10px] mt-2">1 USD = {cfg.usdToEtb} ETB</p>

                  <div className="mt-5 space-y-2">
                    <button
                      type="button"
                      onClick={() => setShowForm(v => !v)}
                      aria-expanded={showForm}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-accent px-6 py-3.5 font-mono text-xs uppercase tracking-[0.06em] text-accent-foreground transition-colors hover:bg-accent-hover"
                    >
                      <Mail className="h-3.5 w-3.5" aria-hidden /> {c('estimateCta')}
                    </button>
                    <button
                      type="button"
                      onClick={copySummary}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-foreground/25 px-6 py-3 font-mono text-xs uppercase tracking-[0.06em] text-foreground transition-colors hover:border-accent hover:text-accent"
                    >
                      {copied
                        ? <><Check className="h-3.5 w-3.5" aria-hidden /> Copied</>
                        : <><Copy className="h-3.5 w-3.5" aria-hidden /> Copy summary</>}
                    </button>
                  </div>

                  {showForm && (
                    <form onSubmit={send} className="mt-5 space-y-3 border-t hairline pt-5">
                      <div>
                        <label htmlFor="est-name" className="mono-label !text-[11px]">Name</label>
                        <input
                          id="est-name" name="name" required
                          value={form.name}
                          onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                          className={`${inputClass} mt-1.5`}
                          placeholder="Your name"
                        />
                      </div>
                      <div>
                        <label htmlFor="est-email" className="mono-label !text-[11px]">Email</label>
                        <input
                          id="est-email" name="email" type="email" required
                          value={form.email}
                          onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                          className={`${inputClass} mt-1.5`}
                          placeholder="you@company.com"
                        />
                      </div>
                      <div>
                        <label htmlFor="est-note" className="mono-label !text-[11px]">Anything to add? (optional)</label>
                        <textarea
                          id="est-note" name="note" rows={3}
                          value={form.note}
                          onChange={e => setForm(p => ({ ...p, note: e.target.value.slice(0, 500) }))}
                          className={`${inputClass} mt-1.5 h-auto resize-none py-3 leading-relaxed`}
                          placeholder="Deadline, existing system, anything unusual…"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={sending}
                        className="inline-flex w-full items-center justify-center rounded-full bg-foreground px-6 py-3 font-mono text-xs uppercase tracking-[0.06em] text-background transition-colors hover:bg-accent hover:text-accent-foreground disabled:opacity-60"
                      >
                        {sending ? 'Sending…' : 'Send estimate'}
                      </button>
                      <p className="sr-only" role="status" aria-live="polite">{status}</p>
                    </form>
                  )}
                </div>
              </aside>
            </div>
          </section>
        </main>

        {/* Compact total bar on mobile, where the summary is below the fold. */}
        <div className="fixed inset-x-0 bottom-0 z-30 border-t hairline bg-[rgba(14,25,29,0.95)] px-5 py-3 backdrop-blur-md lg:hidden">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate font-mono text-[15px] text-foreground">
                {formatUsd(result.usdLow)} — {formatUsd(result.usdHigh)}
              </p>
              <p className="truncate font-mono text-[11px] text-accent">
                ETB {result.etbLow.toLocaleString('en-US')} — {result.etbHigh.toLocaleString('en-US')}
              </p>
            </div>
            <a
              href="#est-summary"
              onClick={(e) => {
                e.preventDefault();
                document.querySelector('aside')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              className="shrink-0 rounded-full bg-accent px-4 py-2 font-mono text-[11px] uppercase tracking-[0.06em] text-accent-foreground"
            >
              Breakdown
            </a>
          </div>
        </div>

        <Footer />
      </div>
    </SmoothScrollProvider>
  );
};

export default Estimate;
