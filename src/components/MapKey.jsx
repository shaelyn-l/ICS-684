import { PERIOD_HEADINGS } from '../config/periods.js'
import SiteLegend from './SiteLegend.jsx'
import StationLegend from './StationLegend.jsx'
import './MapKey.css'

// The side panel's Key: only the key for what the map is showing right now.
// Zoomed in to a site: the station color key (all seasons).
// Otherwise (overview): the site circle key for the season.
// Under either key, a link opens the "About the data" page (onExplain).
// encodings: which site measures are on (Story mode, Step 6.2); the site key shows only those rows.
// onOpenChapter (Explore mode only): the key's "i" tips link to the story chapter
// that explains each measure.
export default function MapKey({ focusedSite, period, encodings, onOpenChapter, onExplain }) {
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
        : <SiteLegend encodings={encodings} onOpenChapter={onOpenChapter} />}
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
