import { PERIOD_HEADINGS } from '../config/periods.js'
import { SITE_SUMMARY_METRICS, metres, number, siteMetricValue } from './siteSummary.js'
import './SiteCard.css'

// Summary of the focused site, the top card of the left column shown while zoomed
// in to its stations (the site's own circle is hidden then, so it doesn't cover
// them). Only measures that follow the season buttons; the all-seasons honeycreeper
// species are in their own card below (SpeciesCard).
// site: the site's sites.geojson properties. summary: its site_summary.json row for
// the selected period. onBack: return to the overview. badge: a number shown before
// the title when a story chapter refers to this card by number (or null).
export default function SiteCard({ site: p, summary, period, onBack, badge = null }) {
  return (
    <section className="site-card" aria-label={`${p.site} site summary`}>
      <div className="site-card__title">
        {badge != null && <span className="story-badge" aria-hidden="true">{badge}</span>}
        <strong>{p.site}</strong> · {p.site_name ?? 'Site name not available'}
      </div>
      <div className="site-card__meta">
        {metres(p.elevation_m)} ({number(p.elevation_min_m)}–{metres(p.elevation_max_m)})
      </div>

      <div className="site-card__period">Site as a whole · {PERIOD_HEADINGS[period]}</div>
      <dl className="site-card__data">
        {SITE_SUMMARY_METRICS.map((metric) => (
          <div key={metric.key}>
            {/* Worded like the site key (and the hover popup); "Culex" in italics. */}
            <dt>
              {(metric.short ?? metric.label).startsWith('Culex ')
                ? <><i>Culex</i>{(metric.short ?? metric.label).slice('Culex'.length)}</>
                : (metric.short ?? metric.label)}
            </dt>
            <dd>{summary ? siteMetricValue(p.site, summary, metric) : 'No data'}</dd>
          </div>
        ))}
      </dl>

      <button type="button" className="site-card__back" onClick={onBack}>
        ← Back to overview
      </button>
    </section>
  )
}
