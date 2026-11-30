import { PERIOD_HEADINGS } from '../config/periods.js'
import SiteLegend from './SiteLegend.jsx'
import StationLegend from './StationLegend.jsx'
import './MapKey.css'

// The side panel's Key: only the key for what the map is showing right now.
// Zoomed in to a site: the station color key (all seasons).
// Otherwise (overview): the site circle key for the season.
// Under either key, a link opens the "About the data" page (onExplain).
export default function MapKey({ focusedSite, period, onExplain }) {
  const stationView = !!focusedSite
  return (
    <div className="map-key" aria-live="polite">
      <div className="map-key__heading">
        {stationView
          ? `${focusedSite} stations · all seasons`
          : `Site circles · ${PERIOD_HEADINGS[period]}`}
      </div>
      {stationView
        ? <StationLegend />
        : <SiteLegend />}
      <button
        type="button"
        className="map-key__explain"
        aria-haspopup="dialog"
        onClick={(e) => onExplain(e.currentTarget)}
      >
        About the data
      </button>
    </div>
  )
}
