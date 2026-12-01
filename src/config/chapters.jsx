import { STORY_IMAGES } from './images.jsx'

// Story mode chapters (Phase 6). The side panel shows one chapter at a time, and
// entering a chapter sets the map's existing state:
//   site:   site code to fly to, or null for the overview
//   period: site_summary.json period id for the site circles (see periods.js)
//   encodings (optional): which site measures to draw, any of 'size', 'color',
//     'ring' (ENCODINGS in map.js). Leave it out to show all three; [] draws plain
//     circles. The map key shows only the rows that are on.
//   highlight (optional): site codes to spotlight; the other sites dim on the map
//     and in the profile strip (hovering a site still spotlights it).
//   showProfileLine (optional): true/false shows or hides the profile line for this
//     chapter; the reader's own setting comes back afterwards.
//   stations (optional): false hides the station dots for this chapter.
//   callouts (optional): [{ site, text }] short labels pinned above sites on the
//     map for this chapter (hidden in Explore mode).
//   images (optional): pictures shown under the chapter text, from STORY_IMAGES in
//     images.jsx (each has src, alt, caption and credit). Two or more sit side by side.
// title and text may be JSX (this file is .jsx for that reason). Chapters are shown
// in this order; the last one ends with a "Start exploring" button that switches
// to Explore mode.
//
// DRAFT TEXT (Step 6.4): written from public/data/ for the team to edit. Every
// number was checked against sites.geojson, site_summary.json (period 'all' unless
// noted) and station_summary.json on 2026-11-30; recheck if the pipeline changes.

export const CHAPTERS = [
  {
    id: 'birds',
    title: 'Birds found nowhere else',
    text: (
      <>
        <p>
          Hawaiian honeycreepers are forest birds that evolved in these islands and live nowhere
          else on Earth. Many species are now endangered, and some are already gone. One of the
          biggest threats is avian malaria, a disease carried by mosquitoes.
        </p>
        <p>
          From 2002 to 2004, scientists studied mosquitoes, birds and malaria at nine forest sites
          on the eastern slopes of Mauna Loa and Kīlauea. Each grey circle on the map is one of
          those sites.
        </p>
      </>
    ),
    site: null,
    period: 'all',
    encodings: [],
  },
  {
    id: 'mountain',
    title: 'The mountain is the story',
    text: (
      <>
        <p>
          The nine sites climb the mountain, from 41 m above sea level at MAL to 1,786 m at SOL.
          The strip below the map is a side view of that slope, taken along the dashed line on the
          map.
        </p>
        <p>
          Air gets cooler as you climb. The malaria parasite can't develop inside a mosquito below
          about 13°C, so cool, high forest can be a refuge for birds. The colored bands show
          roughly where risk is high, moderate or low.
        </p>
      </>
    ),
    site: null,
    period: 'all',
    encodings: [],
    showProfileLine: true,
  },
  {
    id: 'culex',
    title: <>Meet <i>Culex</i></>,
    text: (
      <>
        <p>
          Avian malaria is spread mainly by one mosquito: <i>Culex quinquefasciatus</i>, the
          southern house mosquito, which arrived in Hawaiʻi in the 1800s. Each circle is now
          colored by how many <i>Culex</i> a trap caught per night. Darker means more.
        </p>
        <p>
          You might expect the warm lowlands to have the most. Instead, catches peaked partway up
          the slope: about 2 per trap night at PUU and 1 at WAI and COO, against 0.15 at MAL. At
          the top, CJR and SOL caught almost none.
        </p>
      </>
    ),
    site: null,
    period: 'all',
    encodings: ['color'],
    highlight: ['MAL', 'WAI', 'COO', 'PUU'],
    images: [STORY_IMAGES.culex],
  },
  {
    id: 'methods',
    title: 'How scientists measured it',
    text: (
      <>
        <p>
          Each site is a grid of 45 sampling stations covering about 1 km² of forest: five lines,
          called transects, 200 m apart, with a station every 100 m. These dots are PUU's stations.
        </p>
        <p>
          Researchers set overnight traps baited with carbon dioxide to catch mosquitoes, counted
          every bird seen or heard in 8-minute counts, and caught birds in mist nets to take a
          small blood sample. Hover a station to see what was found there.
        </p>
      </>
    ),
    site: 'PUU',
    period: 'all',
    encodings: ['color'],
  },
  {
    id: 'infectious',
    title: 'Infected vs. infectious',
    images: [STORY_IMAGES.amakihiMalaria, STORY_IMAGES.apapaneSmear],
    text: (
      <>
        <p>
          Scientists dissected thousands of the mosquitoes they caught and looked for the malaria
          parasite under a microscope.
        </p>
        <p>
          A parasite in the gut means the mosquito is <strong>infected</strong>: it has fed on a
          sick bird. A parasite in the salivary glands means it is <strong>infectious</strong>: it
          can pass malaria on with every bite. Not every gut infection gets that far. The mosquito
          may die first, or it may be too cold for the parasite to develop.
        </p>
      </>
    ),
    site: 'PUU',
    period: 'all',
    encodings: ['color'],
  },
  {
    id: 'infection',
    title: 'What happens to the birds',
    text: (
      <>
        <p>
          Now each circle has a ring: the share of honeycreepers caught there that carried malaria.
          A fuller ring means more infected birds.
        </p>
        <p>
          At the three low sites, MAL, NAN and BRY, between 70% and 88% of the honeycreepers
          tested were infected. At the two highest sites, CJR and SOL, only about 4–5% were. The
          difference follows elevation: warm lowland forest versus cool upland forest.
        </p>
      </>
    ),
    site: null,
    period: 'all',
    encodings: ['ring'],
    highlight: ['MAL', 'NAN', 'BRY', 'CJR', 'SOL'],
  },
  {
    // Possible addition once checked: Woodworth et al. 2005 (cited in the dataset
    // metadata) on Hawaiʻi ʻAmakihi persisting with malaria at low elevation.
    id: 'refuge',
    title: 'Where the birds survive',
    text: (
      <>
        <p>
          Circle size now shows how many honeycreepers observers saw per 8-minute count. The big
          circles are at the top: about 11.5 per count at CJR and SOL, where mosquitoes are scarce
          and infection is rare. This is what a refuge looks like.
        </p>
        <p>
          But honeycreepers haven't vanished from the lowlands: BRY still averaged about 8.5 per
          count, even though 88% of the birds tested there were infected. Mid-slope WAI had the
          fewest, about 1.4.
        </p>
      </>
    ),
    site: null,
    period: 'all',
    encodings: ['size', 'ring'],
    highlight: ['CJR', 'SOL'],
  },
  {
    id: 'seasons',
    title: 'Seasons shift the picture',
    text: (
      <>
        <p>
          So far the map has combined all seasons. This is the dry season only (May–October), with
          all three measures together.
        </p>
        <p>
          Watch the middle of the slope: PUU's traps caught about 2.9 <i>Culex</i> per night in dry
          seasons, compared with 0.7 in rainy seasons. Risk changes through the year, so the line
          between dangerous and safer forest isn't fixed. In Explore mode you can step through
          each season from 2002 to 2004.
        </p>
      </>
    ),
    site: null,
    period: 'dry',
    highlight: ['PUU'],
  },
  {
    id: 'explore',
    title: "What's next, and your turn",
    text: (
      <>
        <p>
          Warmer temperatures let the parasite develop higher up the mountain. As the climate
          warms, the zone where malaria can spread is expected to move uphill, squeezing the cool
          forest refuges where honeycreepers still do well.
        </p>
        <p>
          Now it's your turn: pick a site, change the season, hover the stations, and use the “i”
          buttons and the About the data page to dig deeper.
        </p>
      </>
    ),
    site: null,
    period: 'all',
  },
]
