// "About the data" page (Step 2.7): what each number in the station tooltip and
// the site circles means, how it was measured in the field, and why it matters.
// Opened from the top bar and from the link under the side panel's map key.
//
// Sources for the numbers below: public/data/station_summary.json,
// data-pipeline/reports/data_notes.md, the printed checks of
// data-pipeline/scripts/04b_station_summary.py, data-pipeline/species_lookup.csv,
// and the dataset metadata (raw/biocomplexity_2001_2004/BiocomplexityDR.xml).
// Recheck them if the pipeline changes. (An earlier, longer draft is in git history.)

export default function AboutData() {
  return (
    <>
      <h2>What is <i>Culex</i>?</h2>
      <p>
        <i>Culex quinquefasciatus</i>, the <dfn>southern house mosquito</dfn>, is a mosquito that
        is not native to Hawaiʻi; it arrived in the 1800s. It is the main mosquito that carries{' '}
        <dfn>avian malaria</dfn> (the parasite <i>Plasmodium relictum</i>) from bird to bird in
        Hawaiʻi. When a <i>Culex</i> bites an infected bird, it picks up the parasite, and later
        it can pass it to the next bird it bites.
      </p>
      <p>
        That is why this mosquito matters so much. Hawaiian honeycreepers evolved without
        mosquitoes or malaria, so many die when infected. More <i>Culex</i> generally means more
        chances for malaria to spread. The traps also caught other mosquitoes (<i>Aedes</i> and{' '}
        <i>Wyeomyia</i>), but they don't carry avian malaria, so they aren't shown.
      </p>
      <h3><i>Culex</i> caught per trap night</h3>
      <p>
        Researchers hung traps baited with dry ice (carbon dioxide, which imitates a breathing
        animal) overnight. These catch female mosquitoes looking for a blood meal: the ones about
        to bite birds. A <dfn>trap night</dfn> is one trap running for one night.
      </p>
      <div className="formula">
        <i>Culex</i> per trap night = <i>Culex</i> caught ÷ number of trap nights
      </div>
      <p>
        A value of 2 means a trap at that station caught about two <i>Culex</i> a night, on
        average. The number in brackets, such as “(68 trap nights)”, is how many nights of
        trapping the value is based on.
      </p>

      <h2>Malaria in the gut vs. salivary glands</h2>
      <p>
        To find out whether mosquitoes were carrying malaria, scientists <dfn>dissected</dfn> some
        of the <i>Culex</i> they caught: they removed each mosquito's gut and salivary glands and
        looked at them under a microscope for the parasite.
      </p>
      <p>Inside a mosquito, the parasite develops in steps:</p>
      <ol>
        <li>The mosquito picks it up by feeding on an infected bird.</li>
        <li>The parasite grows in small cysts on the mosquito's <strong>gut</strong>.</li>
        <li>The cysts burst, and the parasite travels to the <strong>salivary glands</strong>.</li>
        <li>Now, every time the mosquito bites, it can inject the parasite into a bird.</li>
      </ol>
      <table>
        <tbody>
          <tr>
            <th scope="row">Malaria in the gut</th>
            <td>
              The mosquito is <strong>infected</strong>: it has fed on an infected bird, but it
              can't pass malaria on yet. This shows how much malaria mosquitoes are picking up
              from birds nearby.
            </td>
          </tr>
          <tr>
            <th scope="row">Malaria in the salivary glands</th>
            <td>
              The mosquito is <strong>infectious</strong>: it can pass malaria to birds when it
              bites. This is the most direct measure of danger to birds.
            </td>
          </tr>
        </tbody>
      </table>
      <p>
        Not every gut infection reaches the
        salivary glands. The mosquito may die first, or it may be too cold for the parasite to finish developing. Below about 13°C it
        can't develop at all, which is why cool, high forests are refuges for honeycreepers.
      </p>
      <p>
        The tooltip shows counts, such as “5 of 50 mosquitoes”: 50 mosquitoes from that station
        were dissected and 5 had the parasite. “No
        mosquitoes tested here” means none from that station were dissected.
      </p>

      <h2>Bird counts: honeycreepers and non-native birds</h2>
      <p>
        About every three months, an observer stood at a station for <strong>8 minutes</strong> and
        recorded every bird they saw or heard. Each of these visits is one{' '}
        <dfn>count session</dfn>. Counts were made at every other station (stations 100, 300,
        500, 700 and 900 on each transect).
      </p>
      <div className="formula">
        Birds observed per count session = birds recorded ÷ number of count sessions
      </div>
      <p>
        So “Honeycreepers observed per count session: 4 (10 count sessions)” means observers
        visited that station 10 times, and on average recorded about 4 honeycreepers per
        8-minute visit. The same count sessions also applied for non-native birds.
      </p>
      <ul>
        <li>
          <strong>Honeycreepers</strong>: native Hawaiian forest birds found nowhere else, and the
          birds most harmed by malaria. Six appear in the data: ʻApapane, Hawaiʻi ʻAmakihi,
          ʻIʻiwi, Hawaiʻi ʻĀkepa, ʻAkiapōlāʻau, and Hawaiʻi Creeper (ʻAlawī).
        </li>
        <li>
          <strong>Non-native birds</strong>: introduced species such as the Warbling White-eye,
          Red-billed Leiothrix, Japanese Bush-warbler, House Finch, and Kalij Pheasant. Many cope
          with malaria far better than honeycreepers.
        </li>
      </ul>

      <h2>Site circles: the whole site</h2>
      <p>
        Zoomed out, each site is one circle. Its values combine all 45 stations at the site,
        and, unlike the station dots (which always show all seasons combined), they change with
        the season buttons. Each circle shows three measures at once:
      </p>
      <ul>
        <li>
          <strong>Size: honeycreepers seen per count.</strong> The site-wide version of the bird
          counts above: honeycreepers recorded per 8-minute count, across all the site's counts.
          Bigger circle = more honeycreepers.
        </li>
        <li>
          <strong>Color: <i>Culex</i> caught per trap night.</strong> The site-wide version of
          the trapping above. Darker orange = more mosquitoes.
        </li>
        <li>
          <strong>Ring: honeycreeper infection rate.</strong> Explained below. Fuller ring = more
          honeycreepers infected.
        </li>
      </ul>
      <h3>Honeycreeper infection rate</h3>
      <p>
        This comes from a separate part of the study. Researchers caught birds in{' '}
        <dfn>mist nets</dfn> (fine nets strung between poles), banded them, took a small blood
        sample, and released them. The blood was tested in a lab for the malaria parasite.
      </p>
      <div className="formula">
        Infection rate = honeycreepers that tested positive ÷ honeycreepers tested
      </div>
      <p>
        A rate of 70% means about 7 in every 10 honeycreepers tested carried malaria. A bird
        caught more than once counts only once. Birds that survive malaria often stay infected
        for life, so this measures how many birds have been infected, not only new infections.
      </p>
      <p>
        An empty grey ring means too few honeycreepers were tested at that site in that season
        for a reliable rate. With only a handful of birds, one bird more or less would swing the
        percentage a lot.
      </p>
    </>
  )
}
