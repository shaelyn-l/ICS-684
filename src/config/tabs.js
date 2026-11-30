// Top bar tabs (Step 2.7). Each tab opens its page in the info overlay.
// To add a tab, add an entry here with its content component.
import AboutData from '../content/aboutData.jsx'
import DataSources from '../content/dataSources.jsx'

export const TOP_BAR_TITLE = 'Hawaiʻi Island Avian Malaria'

export const TABS = [
  { id: 'about-data', label: 'About the data', Content: AboutData },
  { id: 'data-sources', label: 'Data sources', Content: DataSources },
]
