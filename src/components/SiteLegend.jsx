import { CULEX_SCALE, ENCODINGS, PREVALENCE_RING, SITE_MARKER, SITE_NEUTRAL, siteRadius } from '../config/map.js'
import InfoTip from './InfoTip.jsx'
import { CHAPTERS } from '../config/chapters.jsx'
import './SiteLegend.css'

// Legend for the site circles (Step 4.1): size = honeycreepers per count, color =
// Culex per trap night, ring = honeycreeper malaria prevalence, all for the selected
// period (named in MapKey's heading). Each title has an "i" tip explaining the measure.
// encodings: which rows to show (Story mode can turn measures off, Step 6.2). With
// none on, a single plain circle stands for a study site.
// Story chapter (id in chapters.jsx) that introduces each measure.
const CHAPTER_FOR = { size: 'refuge', ring: 'infection', color: 'culex' }

// onOpenChapter (Explore mode only): each "i" tip ends with a link to the story
// chapter that introduces the measure.
export default function SiteLegend({ encodings = ENCODINGS, onOpenChapter = null }) {
  const show = (e) => encodings.includes(e)
  const chapterLink = (id) => {
    const i = CHAPTERS.findIndex((c) => c.id === id)
    if (!onOpenChapter || i < 0) return null
    return (
      <button type="button" className="info-tip__link" onClick={() => onOpenChapter(id)}>
        See it in the story: chapter {i + 1}, {CHAPTERS[i].title} →
      </button>
    )
  }
  const { legendValues } = SITE_MARKER.size
  const radii = legendValues.map(siteRadius)
  const pad = 2 // room for the outline
  const height = 2 * Math.max(...radii) + 2 * pad
  const gap = 10
  // Circles side by side, bottoms aligned, each with its value centered below.
  let x = pad
  const circles = legendValues.map((value, i) => {
    const r = radii[i]
    const cx = x + r
    x += 2 * r + gap
    return { value, r, cx }
  })
  const width = x - gap + pad

  const { stops } = CULEX_SCALE
  const gradient = `linear-gradient(to right, ${stops.map(([, c], i) => `${c} ${(i / (stops.length - 1)) * 100}%`).join(', ')})`

  return (
    <div className="site-legend">
      {encodings.length === 0 && (
        <div className="site-legend__plain">
          <svg width="22" height="22" aria-hidden="true">
            <circle
              cx="11"
              cy="11"
              r={SITE_NEUTRAL.radius}
              fill={SITE_NEUTRAL.fill}
              stroke={SITE_MARKER.strokeColor}
              strokeWidth={SITE_MARKER.strokeWidth}
            />
          </svg>
          Study site
        </div>
      )}

      {show('ring') && (
        <>
          <div className="site-legend__title">
            Honeycreeper Infection Rate
            <InfoTip label="honeycreeper infection rate">
              Avian malaria is a disease spread by mosquitoes that kills many honeycreepers.
              Researchers caught honeycreepers, took a small blood sample, and released them. This is
              the percentage of tested birds that carried malaria.
              {chapterLink(CHAPTER_FOR.ring)}
            </InfoTip>
          </div>
          <PrevalenceRings />
        </>
      )}

      {show('size') && (
        <>
          <div className="site-legend__title">
            Honeycreepers Seen Per Count
            <InfoTip label="honeycreepers seen per count">
              Hawaiian honeycreepers are native forest birds found only in Hawaiʻi, and many are
              endangered. Researchers made repeated bird counts at each site, recording every
              honeycreeper seen or heard. This is the average number per count, a measure of how
              many honeycreepers live there. <b>Bigger circle = more honeycreepers.</b>
              {chapterLink(CHAPTER_FOR.size)}
            </InfoTip>
          </div>
          <svg
            className="site-legend__sizes"
            width={width}
            height={height + 16}
            role="img"
            aria-label={`Circle sizes for ${legendValues.join(', ')} honeycreepers per count; larger circles mean more honeycreepers`}
          >
            {circles.map(({ value, r, cx }) => (
              <g key={value}>
                <circle
                  cx={cx}
                  cy={height - pad - r}
                  r={r}
                  fill="#e6e6e6"
                  stroke={SITE_MARKER.strokeColor}
                  strokeWidth={SITE_MARKER.strokeWidth}
                />
                <text x={cx} y={height + 12} textAnchor="middle">{value}</text>
              </g>
            ))}
          </svg>
        </>
      )}

      {show('color') && (
        <>
          <div className="site-legend__title">
            <i>Culex</i> Caught Per Trap Night
            <InfoTip label="Culex caught per trap night">
              <i>Culex quinquefasciatus</i>, the southern house mosquito, is the main carrier of avian
              malaria in Hawaiʻi. Researchers set traps overnight that attract mosquitoes with carbon
              dioxide (CO₂). This is the average number of <i>Culex</i> caught per trap per night, a
              measure of how many mosquitoes are around. <b>Darker orange = more mosquitoes.</b>
              {chapterLink(CHAPTER_FOR.color)}
            </InfoTip>
          </div>
          <div className="site-legend__bar" style={{ background: gradient }} />
          <div className="site-legend__labels">
            {stops.map(([v], i) => (
              <span key={v}>{i === stops.length - 1 ? `${v}+` : v}</span>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

// Sample prevalence rings (drawn like the map's: filled share clockwise from 12
// o'clock), plus the empty ring used when too few honeycreepers were sampled.
function PrevalenceRings() {
  const { legendValues, width, color, trackColor, edgeColor, edgeWidth, noDataEdgeColor } = PREVALENCE_RING
  const outer = 13
  const mid = outer - width / 2
  const circumference = 2 * Math.PI * mid
  const cell = 2 * outer + 4
  const gap = 14
  const items = [...legendValues.map((v) => ({ value: v, label: `${v}%` })), { value: null, label: 'Too few' }]
  return (
    <>
      <svg
        className="site-legend__rings"
        width={items.length * cell + (items.length - 1) * gap + 10} // + room for the wider last label
        height={cell + 16}
        role="img"
        aria-label={`Rings filled ${legendValues.join('%, ')}% of the way around; the filled share is the share of sampled honeycreepers infected. An empty grey ring means too few honeycreepers were sampled.`}
      >
        {items.map(({ value, label }, i) => {
          const cx = i * (cell + gap) + cell / 2
          const cy = cell / 2
          const edge = value == null ? noDataEdgeColor : edgeColor
          return (
            <g key={label}>
              <circle cx={cx} cy={cy} r={mid} fill="none" stroke={trackColor} strokeWidth={width} />
              {value != null && (
                <circle
                  cx={cx}
                  cy={cy}
                  r={mid}
                  fill="none"
                  stroke={color}
                  strokeWidth={width}
                  strokeDasharray={`${(value / 100) * circumference} ${circumference}`}
                  transform={`rotate(-90 ${cx} ${cy})`}
                />
              )}
              <circle cx={cx} cy={cy} r={outer} fill="none" stroke={edge} strokeWidth={edgeWidth} />
              <circle cx={cx} cy={cy} r={outer - width} fill="none" stroke={edge} strokeWidth={edgeWidth} />
              <text x={cx} y={cell + 12} textAnchor="middle">{label}</text>
            </g>
          )
        })}
      </svg>
    </>
  )
}
