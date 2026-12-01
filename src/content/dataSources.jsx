// "Data sources" page: which datasets the map uses, where to get them, what each
// one holds, and how the map uses it.
//
// Sources for the facts below: data-pipeline/raw/README.md (links), the dataset
// metadata files (BiocomplexityDR.xml; Island of Hawaii forest bird malaria
// infection data 2001-2005 revised.xml) for authors, dates, and contents, row
// counts of the raw CSVs, and data-pipeline/reports/data_notes.md for how each is
// used. Recheck them if a dataset or the pipeline changes.

import { LICENSE_URLS, SPECIES_PHOTOS, STORY_IMAGES } from '../config/images.jsx'

const ExternalLink = ({ href, children }) => (
  <a href={href} target="_blank" rel="noreferrer">{children}</a>
)

// Display names for the species photo credits (as in species_lookup.csv).
const SPECIES_NAMES = {
  APAP: 'ʻApapane',
  HAAM: 'Hawaiʻi ʻAmakihi',
  IIWI: 'ʻIʻiwi',
  HAAK: 'Hawaiʻi ʻĀkepa',
  HCRE: 'Hawaiʻi Creeper (ʻAlawī)',
  AKIP: 'ʻAkiapōlāʻau',
}

export default function DataSources() {
  return (
    <>
      <p>
        Everything on this map comes from free, public sources. The field data comes from a
        U.S. Geological Survey (USGS) study funded by the National Science Foundation:{' '}
        <i>Biocomplexity of Introduced Avian Diseases in Hawaii</i>. From 2001 to 2005,
        researchers studied mosquitoes, birds, and avian malaria at nine forest sites on the
        eastern slopes of Mauna Loa and Kīlauea, from about 25 m to 1,800 m above sea level. The
        map uses the five full seasons from <strong>May 2002 to October 2004</strong>.
      </p>

      <h2>1. Bird, mosquito, and avian malaria infection data, 2001–2004</h2>
      <table>
        <tbody>
          <tr><th scope="row">Published by</th><td>USGS Pacific Island Ecosystems Research Center, 2023</td></tr>
          <tr>
            <th scope="row">Authors</th>
            <td>K. M. McClure, R. J. Camp, D. A. LaPointe, P. Hart, B. Woodworth, L. Berio Fortini</td>
          </tr>
          <tr><th scope="row">Collected</th><td>June 2001 – December 2004</td></tr>
          <tr>
            <th scope="row">Get it</th>
            <td><ExternalLink href="https://doi.org/10.5066/P95LVJIC">doi.org/10.5066/P95LVJIC</ExternalLink></td>
          </tr>
        </tbody>
      </table>
      <p>Four data files, all from the same 405 sampling stations (45 at each of the nine sites):</p>
      <ul>
        <li>
          <strong>Sampling station coordinates</strong> (405 stations): the location and
          elevation of every station. The map uses these to place the station dots, and averages
          them to place each site and give its elevation.
        </li>
        <li>
          <strong>Mosquito captures</strong> (about 56,600 trap nights): how many{' '}
          <i>Culex</i>, <i>Aedes</i>, and <i>Wyeomyia</i> mosquitoes each trap caught each night,
          4–9 nights per site per month. The map uses the <i>Culex</i> caught in carbon dioxide
          (CO₂) traps for “<i>Culex</i> caught per trap night”.
        </li>
        <li>
          <strong>Mosquito malaria infection</strong> (about 6,800 dissected mosquitoes): for a
          subset of the mosquitoes caught, whether the malaria parasite was found in the gut and
          in the salivary glands under a microscope. The map uses these for the station
          tooltip's infection lines and for the site's mosquito infection rate.
        </li>
        <li>
          <strong>Bird counts</strong> (about 36,600 bird detections): every bird seen or heard
          during 8-minute counts at the stations, about every three months. The map uses these
          for honeycreepers and non-native birds seen per count.
        </li>
      </ul>

      <h2>2. Forest bird malaria infection data, 2001–2005</h2>
      <table>
        <tbody>
          <tr><th scope="row">Published by</th><td>USGS Pacific Island Ecosystems Research Center, 2025</td></tr>
          <tr><th scope="row">Authors</th><td>C. T. Atkinson, B. Woodworth, P. Hart, S. Jarvi</td></tr>
          <tr><th scope="row">Collected</th><td>March 2001 – July 2005</td></tr>
          <tr>
            <th scope="row">Get it</th>
            <td><ExternalLink href="https://doi.org/10.5066/P1475TVO">doi.org/10.5066/P1475TVO</ExternalLink></td>
          </tr>
        </tbody>
      </table>
      <p>
        One data file (about 12,900 capture records) from the same nine sites. Researchers
        caught native and non-native forest birds in mist nets, measured and banded them, took a
        small blood sample, and released them. Each record holds the bird's species, age, sex,
        size and weight, and its malaria test results (blood smear, PCR, and antibody tests),
        combined into an overall infection status.
      </p>
      <p>
        The map uses the infection status of honeycreepers for each site's{' '}
        <strong>honeycreeper infection rate</strong> (the ring around each site circle). A bird
        caught more than once counts only once in each time period.
      </p>


      <h2>4. How the data was prepared</h2>
      <p>
        The raw files were cleaned and summarized with Python scripts in this project's{' '}
        <code>data-pipeline</code> folder, which produce the small data files the map loads. In
        short:
      </p>
      <ul>
        <li>Only the five full survey seasons (May 2002 – October 2004) are used.</li>
        <li>
          Seasons follow Hawaiʻi's climate: dry season May–October, wet (rainy) season
          November–April.
        </li>
        <li>
          Percentages are only shown when at least 20 mosquitoes or birds were tested; missing
          data is shown as missing, never as zero.
        </li>
        <li>Species codes were matched to species names and native or non-native status using the metadata.</li>
        <li>
          Each site's list of honeycreeper species (the photos in the site popup and site card)
          includes every species seen or heard in its bird counts or caught in its mist nets in
          those five seasons.
        </li>
      </ul>

      <h2>5. Photo credits</h2>
      <p>
        All photos come from Wikimedia Commons and are used under the license shown. They were
        resized for the web and are otherwise unchanged.
      </p>
      <ul>
        {[
          ...Object.entries(SPECIES_PHOTOS).map(([code, photo]) => [code, SPECIES_NAMES[code], photo]),
          ...Object.entries(STORY_IMAGES).map(([key, image]) => [key, image.title, image]),
        ].map(([key, name, photo]) => (
          <li key={key}>
            <ExternalLink href={photo.source}>{name}</ExternalLink>: {photo.credit},{' '}
            {LICENSE_URLS[photo.license]
              ? <ExternalLink href={LICENSE_URLS[photo.license]}>{photo.license}</ExternalLink>
              : photo.license}
          </li>
        ))}
      </ul>
    </>
  )
}
