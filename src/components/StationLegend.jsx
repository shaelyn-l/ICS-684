import { CULEX_SCALE } from '../config/map.js'
import './StationLegend.css'

// Key for the focused site's station colors: the shared Culex scale (Step 2.6).
export default function StationLegend() {
  const { stops, noDataColor } = CULEX_SCALE
  const gradient = `linear-gradient(to right, ${stops.map(([, c], i) => `${c} ${(i / (stops.length - 1)) * 100}%`).join(', ')})`
  return (
    <div className="station-legend">
      <div className="station-legend__title"><i>Culex</i> caught per trap night</div>
      <div className="station-legend__bar" style={{ background: gradient }} />
      <div className="station-legend__labels">
        {stops.map(([v], i) => (
          <span key={v}>{i === stops.length - 1 ? `${v}+` : v}</span>
        ))}
      </div>
      <div className="station-legend__note">
        Hover a station for details.
      </div>
    </div>
  )
}
