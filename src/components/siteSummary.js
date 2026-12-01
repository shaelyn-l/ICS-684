// Site summary content shared by the site popup (overview, on hover) and the site
// card (shown while a site is focused), so both always show the same values.

export const number = (m) => Math.round(m).toLocaleString('en-US')
export const metres = (m) => `${number(m)} m`

// The four site measures shown, each with its sample size (site_summary.json).
// Order matches the site key (SiteLegend): ring, size, color, then mosquito infection,
// which isn't drawn on the map.
// `short` is the label in the hover popup and the site card: worded exactly like the
// site key's titles. `label` is the plain-sentence name.
export const SITE_SUMMARY_METRICS = [
  // Honeycreepers only (the native birds the story is about); also drawn as the ring
  // around each site circle. Null when fewer than 20 were sampled (WAI in every period).
  { key: 'honeycreeper_prevalence_pct', label: 'Honeycreeper infection rate', short: 'Honeycreeper Infection Rate', sample: 'honeycreeper_sampled_n', digits: 1, unit: '%', percentage: true },
  { key: 'honeycreepers_per_count', label: 'Honeycreepers seen per count', short: 'Honeycreepers Seen Per Count', sample: 'bird_counts_n', digits: 2 },
  { key: 'mosquito_per_trap_night', label: 'Culex caught per trap night', short: 'Culex Caught Per Trap Night', sample: 'mosquito_trap_nights', digits: 3 },
  { key: 'mosq_salivary_pct', label: 'Mosquito infection (salivary glands)', short: 'Mosquito Infection (Salivary Glands)', sample: 'mosq_salivary_n', digits: 1, unit: '%', percentage: true },
]

// One measure for the compact hover popup: the value alone (no sample size), or a
// short reason when there's no value, flagged `missing` so it can be greyed out.
// A missing value is never shown as 0.
export function siteMetricShort(site, summary, metric) {
  const value = summary?.[metric.key]
  if (value == null) {
    const n = summary?.[metric.sample] ?? 0
    const tooFew = metric.percentage && n > 0
      || (metric.key === 'mosq_salivary_pct' && ['SOL', 'CJR'].includes(site))
    return { text: tooFew ? '— too few' : '— no data', missing: true }
  }
  return {
    text: `${value.toLocaleString('en-US', { maximumFractionDigits: metric.digits })}${metric.unit ?? ''}`,
    missing: false,
  }
}

// One measure as text: value and sample size, or why there's no value.
export function siteMetricValue(site, summary, metric) {
  const n = summary[metric.sample] ?? 0
  const value = summary[metric.key]
  if (value == null) {
    if (metric.key === 'mosq_salivary_pct' && ['SOL', 'CJR'].includes(site)) {
      return 'Too few mosquitoes to test.'
    }
    if (metric.percentage && n > 0) return `Too few samples (n=${n})`
    return 'No data'
  }
  return `${value.toLocaleString('en-US', { maximumFractionDigits: metric.digits })}${metric.unit ?? ''} (n=${n})`
}
