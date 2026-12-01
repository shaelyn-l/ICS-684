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
//   emphasizeBands (optional): true points readers at the risk bands in the Study
//     Site Elevations strip (opens it, pulses and labels the bands, fades the rest).
//   emphasizeCards (optional): true points readers at the left-column cards of the
//     zoomed-in site (numbered badges 1 and 2, a staggered glow, species card
//     expanded, profile strip minimized). Use with a site. In the text, refer to the
//     cards with <span className="story-badge">1</span> and ...>2</span>.
//   steps (optional): [{ card, text }] splits a chapter into steps. `text` above is
//     shown first; each Next reveals the next step's paragraph (earlier ones fade)
//     before moving to the next chapter. With emphasizeCards, `card` (1 or 2) is the
//     card highlighted during that step. A step can also set its own `period`
//     (season); then a banner on the map names the season at each step.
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
          The nine sites climb the mountain, from 41 m above sea level at Malama Ki Forest Reserve (MAL) to 1,786 m at Solomon's Watering Hole (SOL).
          The strip below the map is a side view of that slope, taken along the dashed line on the
          map.
        </p>
        <p>
          Air gets cooler as you climb. The malaria parasite can't develop inside a mosquito below
          about 13°C, so cool, high forest can be a refuge for birds. The colored bands show
         where risk is high, moderate or low.
        </p>
      </>
    ),
    site: null,
    period: 'all',
    encodings: [],
    showProfileLine: true,
    emphasizeBands: true,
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
          the slope at Pu'u Unit (PUU), Waiakea Forest Reserve (WAI) and Cooper Center (COO). At
          the top, CJ Ralph (CJR) and Solomon's Watering Hole (SOL) caught almost none.
        </p>
      </>
    ),
    site: null,
    period: 'all',
    encodings: ['color'],
    highlight: ['WAI', 'COO', 'PUU', 'CJR', 'SOL'],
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
          can pass malaria on with every bite. The parasite starts in the gut and moves to the salivar glands. Not every gut infection gets that far. The mosquito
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
    id: 'refuge-up-close',
    title: 'A refuge up close',
    text: (
      <>
        <p>
          This is SOL, the highest site. The cards on the left are its report card.
        </p>
      </>
    ),
    // Two steps: Next reveals the second paragraph and moves the highlight from the
    // site card (1) to the species card (2).
    steps: [
      {
        card: 1,
        text: (
          <p>
            <span className="story-badge">1</span>The site card: only 4.8% of the honeycreepers
            tested here carried malaria, observers saw about 11.4 per count, and traps caught almost
            no <i>Culex</i> in 2,549 nights. These numbers change with the season buttons.
          </p>
        ),
      },
      {
        card: 2,
        text: (
          <p>
            <span className="story-badge">2</span>The honeycreepers recorded here are across all
            seasons, including rare ʻAkiapōlāʻau and
            Hawaiʻi ʻĀkepa. Hover a bird to find it in the share bar.
          </p>
        ),
      },
    ],
    site: 'SOL',
    period: 'all',
    emphasizeCards: true,
  },
  {
    id: 'seasons',
    title: 'Seasons shift the picture',
    text: (
      <p>
        So far the map has combined all seasons. Now the circles show <i>Culex</i> only, one
        season at a time. Watch the three mid-slope sites as you press Next.
      </p>
    ),
    // Two steps that switch the season (dry, then rainy); the banner on the map and the
    // circle colors change with each.
    steps: [
      {
        period: 'dry',
        text: (
          <p>
            <span className="season-chip">Dry season · May–Oct</span>
            Mid-slope traps were busiest: about 2.9 <i>Culex</i> per night at PUU, 1.8 at WAI and
            1.3 at COO.
          </p>
        ),
      },
      {
        period: 'wet',
        text: (
          <p>
            <span className="season-chip">Rainy season · Nov–Apr</span>
            The same sites caught far fewer: about 0.7 at PUU, 0.4 at WAI and 0.5 at COO. Risk
            changes through the year, so the line between dangerous and safer forest isn't fixed.
            In Explore mode you can step through each season from 2002 to 2004.
          </p>
        ),
      },
    ],
    site: null,
    period: 'dry',
    encodings: ['color'],
    highlight: ['WAI', 'COO', 'PUU'],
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
