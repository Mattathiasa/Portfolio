import type { PricingConfig, ProjectTypeConfig } from '@/data/pricing';

export interface EstimateSelection {
  typeId: string;
  units: number;
  featureIds: string[];
  designId: string;
  timelineId: string;
  platformId: string;
  maintenanceId: string;
}

/** One row of the breakdown. `usd` for flat adds, `factor` for multipliers. */
export interface EstimateLine {
  label: string;
  detail?: string;
  usd?: number;
  factor?: number;
}

export interface EstimateResult {
  type: ProjectTypeConfig;
  lines: EstimateLine[];
  usdLow: number;
  usdHigh: number;
  etbLow: number;
  etbHigh: number;
  weeksLow: number;
  weeksHigh: number;
}

const roundTo = (n: number, step: number) => Math.round(n / step) * step;

/**
 * (base + units x perUnit + features) x design x timeline x platform
 *   + maintenance, then spread into a range.
 */
export function calculateEstimate(sel: EstimateSelection, cfg: PricingConfig): EstimateResult {
  const type = cfg.projectTypes.find(t => t.id === sel.typeId) ?? cfg.projectTypes[0];
  const units = Math.min(Math.max(sel.units, type.minUnits), type.maxUnits);
  const lines: EstimateLine[] = [];

  lines.push({ label: `Base · ${type.label}`, usd: type.baseUsd });

  const unitsCost = units * type.perUnitUsd;
  lines.push({
    label: `${units} ${units === 1 ? type.unitLabelOne : type.unitLabel}`,
    detail: `$${type.perUnitUsd} each`,
    usd: unitsCost,
  });

  let subtotal = type.baseUsd + unitsCost;

  for (const id of sel.featureIds) {
    const f = cfg.features.find(x => x.id === id);
    if (!f) continue;
    lines.push({ label: f.label, usd: f.usd });
    subtotal += f.usd;
  }

  // Multipliers apply to the whole build, after the flat adds.
  const design = cfg.designTiers.find(t => t.id === sel.designId);
  if (design && design.factor !== 1) {
    lines.push({ label: design.label, factor: design.factor });
  }

  const timeline = cfg.timelineTiers.find(t => t.id === sel.timelineId);
  if (timeline && timeline.factor !== 1) {
    lines.push({ label: `${timeline.label} timeline`, factor: timeline.factor });
  }

  const platform = type.mobile ? cfg.platformTiers.find(t => t.id === sel.platformId) : undefined;
  if (platform && platform.factor !== 1) {
    lines.push({ label: platform.label, factor: platform.factor });
  }

  let total =
    subtotal * (design?.factor ?? 1) * (timeline?.factor ?? 1) * (platform?.factor ?? 1);

  // Maintenance is a flat add-on, not part of the build multiplier.
  const maint = cfg.maintenance.find(m => m.id === sel.maintenanceId);
  if (maint && maint.usd > 0) {
    lines.push({ label: `Support · ${maint.label}`, usd: maint.usd });
    total += maint.usd;
  }

  const usdLow = Math.max(0, roundTo(total * (1 - cfg.rangeSpread), 50));
  const usdHigh = roundTo(total * (1 + cfg.rangeSpread), 50);

  let weeks = type.weeksBase + units * type.weeksPerUnit;
  if (sel.timelineId === 'rush') weeks = weeks / 1.3;
  const weeksLow = Math.max(1, Math.round(weeks));
  const weeksHigh = Math.max(weeksLow + 1, Math.ceil(weeks * 1.25));

  return {
    type,
    lines,
    usdLow,
    usdHigh,
    etbLow: roundTo(usdLow * cfg.usdToEtb, 1000),
    etbHigh: roundTo(usdHigh * cfg.usdToEtb, 1000),
    weeksLow,
    weeksHigh,
  };
}

export const formatUsd = (n: number) => `$${n.toLocaleString('en-US')}`;
export const formatEtb = (n: number) => `ETB ${n.toLocaleString('en-US')}`;

/** Plain-text spec + breakdown — used for the email body and Copy summary. */
export function estimateSummaryText(
  sel: EstimateSelection,
  result: EstimateResult,
  cfg: PricingConfig,
): string {
  const { type } = result;
  const units = Math.min(Math.max(sel.units, type.minUnits), type.maxUnits);
  const name = (list: { id: string; label: string }[], id: string) =>
    list.find(x => x.id === id)?.label ?? '—';

  const out: string[] = [
    'PROJECT ESTIMATE',
    '',
    `Type:        ${type.label}`,
    `Size:        ${units} ${units === 1 ? type.unitLabelOne : type.unitLabel}`,
    `Design:      ${name(cfg.designTiers, sel.designId)}`,
    `Timeline:    ${name(cfg.timelineTiers, sel.timelineId)}`,
  ];

  if (type.mobile) out.push(`Platforms:   ${name(cfg.platformTiers, sel.platformId)}`);
  out.push(`Support:     ${name(cfg.maintenance, sel.maintenanceId)}`);

  const chosen = cfg.features.filter(f => sel.featureIds.includes(f.id));
  out.push('', `Features:    ${chosen.length ? chosen.map(f => f.label).join(', ') : 'none selected'}`);

  out.push('', 'BREAKDOWN');
  for (const l of result.lines) {
    const right = l.usd !== undefined ? formatUsd(l.usd) : `x${l.factor}`;
    const label = l.detail ? `${l.label} (${l.detail})` : l.label;
    out.push(`  ${label.padEnd(36)} ${right}`);
  }

  out.push(
    '',
    'ESTIMATE',
    `  ${formatUsd(result.usdLow)} — ${formatUsd(result.usdHigh)}`,
    `  ${formatEtb(result.etbLow)} — ${result.etbHigh.toLocaleString('en-US')}`,
    `  ~${result.weeksLow}–${result.weeksHigh} weeks`,
    '',
    `(1 USD = ${cfg.usdToEtb} ETB)`,
    cfg.disclaimer,
  );

  return out.join('\n');
}
