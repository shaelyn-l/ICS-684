# Hawaiʻi Island Avian Malaria Story Map — Build Plan

An interactive web application telling the story of avian malaria and Hawaiian honeycreepers on Hawaiʻi Island, using a 3D terrain map, environmental layers, field data from nine study sites, and a flat comparison view.

This plan is written to be fed to Claude Code **one step at a time**. Each step has a goal, a prompt you can paste, and a "done when" check. Finish and check each step before starting the next, so any problem is easy to trace to the step that caused it.

---

## How to use this plan with Claude Code

1. Put this file in the root of the repository as `PLAN.md`.
2. Start each Claude Code session with: *"Read PLAN.md. We are doing Step X.Y only."* Then paste that step's prompt.
3. After each step: run the app or script, check the "done when" list, then commit (`git commit -m "Step X.Y: ..."`).
4. If something breaks, you know it came from the most recent step. Ask Claude Code to fix it before moving on.

### Ground rules for Claude Code (include in every session)

- Do **only** the current step. Don't start later steps or refactor unrelated files.
- Don't change the data file formats in `public/data/` without updating the **Data contract** section of this plan.
- Keep dependencies free and open source. No API keys or paid services.
- Explain any new dependency before adding it.
- When a step is finished, summarize what changed and how to test it.

---

## Tech stack (all free, shareable among team members)

| Part | Choice | Why |
|---|---|---|
| Web framework | **React + Vite** | Free, widely documented, components keep map, charts, and story separate |
| Map | **MapLibre GL JS** | Free and open source, 3D terrain, no account or token |
| Terrain tiles | **AWS Terrain Tiles (Terrarium format)** to start; optionally self-generated tiles from the USGS 10 m DEM later | Free, no key, works with MapLibre immediately |
| Charts | **D3** | Flat bar chart view and small linked charts |
| Guided story | Story mode in the side panel (Phase 6), no extra library | Back / Next chapters drive the existing map state |
| Data processing | **Python** (pandas, geopandas, pyproj, rasterio, shapely) | Handles CSVs, coordinate conversion, and rasters |
| Collaboration | **GitHub** repository | Shared code, issues, and history |
| Hosting | **GitHub Pages** (or Netlify/Vercel free tier) | Free public link for the team and viewers |

---

## Folder structure

```
/
├── PLAN.md                  ← this file
├── README.md                ← setup instructions for teammates
├── data-pipeline/           ← Python scripts (run locally, not part of the website)
│   ├── requirements.txt
│   ├── raw/                 ← downloaded source data (large files git-ignored)
│   ├── scripts/             ← one script per processing step (01–04b, run in order)
│   ├── processed/           ← CSV copies of the processed summaries (easy to open and read)
│   ├── species_lookup.csv   ← species codes, merges, native/honeycreeper status (Step 1.3)
│   └── reports/             ← data_notes.md: known data issues and decisions
├── public/
│   └── data/                ← processed, web-ready files the app loads
└── src/                     ← React app
    ├── components/          ← Map, LayerControls, SeasonButtons, SitePicker, StationTooltip, TopBar, InfoOverlay, FlatChart, Story...
    ├── config/              ← colors, layer settings, chapter definitions
    └── App.jsx
```

---

## Source data you need to download (into `data-pipeline/raw/`)

| Folder name | Dataset | Link |
|---|---|---|
| `biocomplexity_2001_2004/` | Island of Hawaiʻi bird, mosquito, and avian malaria infection data 2001–2004: all four CSVs plus the XML metadata | https://usgs.gov/data/island-hawaii-bird-mosquito-and-avian-malaria-infection-data-2001-2004 |
| `bird_malaria_2001_2005/` | Island of Hawaiʻi forest bird malaria infection data 2001–2005: CSV plus metadata | https://data.usgs.gov/datacatalog/data/USGS:671c19e5d34efed56210f490 |
| `land_cover/` | Hawaiʻi Land Cover and Habitat Status (Carbon Assessment of Hawaiʻi) | https://www.usgs.gov/data/hawaii-land-cover-and-habitat-status |
| `temperature/` | Climate of Hawaiʻi air temperature GIS layers (mean annual, and monthly if available) | https://www.hawaii.edu/climate-data-portal/climate-atlas/ |
| `dem/` | USGS 10 m DEM, Big Island (PacIOOS). Optional at first, since terrain tiles cover the visual. Needed for area calculations. | https://pae-paha.pacioos.hawaii.edu/erddap/griddap/usgs_dem_10m_bigisland.html |

Later phases (not needed for the core story):
- Fortini et al. 2015 species range projections: https://www.sciencebase.gov/catalog/item/55e108e0e4b05561fa20652f
- Predicted malaria risk 2098–2100: https://sciencebase.gov/catalog/item/57ec5fbce4b090825010b908

Key reference for the malaria temperature thresholds (13°C refuge limit, reduced development below 21°C): LaPointe, Goff & Atkinson 2010, https://pubs.usgs.gov/publication/70200648

---

## Data contract (what the app expects in `public/data/`)

Claude Code should create these exact files and fields. If a step needs to change them, update this section first.

**`stations.geojson`**: Point features, one per sampling point (site + station + transect; 405 total).
Properties: `site`, `station`, `transect`, `elevation_m`, `has_mosquito_traps` (true/false), `has_bird_counts` (true/false)

**`sites.geojson`**: Point features, one per site (the centroid of its stations).
Properties: `site`, `site_name` (from the XML metadata, or `null` if not found), `elevation_m` (mean of stations), `elevation_min_m`, `elevation_max_m`, `n_stations`

**`site_summary.json`**: Measures per site per time period.
```json
[
  {
    "site": "COO",
    "period": "2002-dry",
    "mosquito_per_trap_night": 1.4,      "mosquito_trap_nights": 52,
    "mosq_midgut_pct": 4.2,              "mosq_midgut_n": 95,
    "mosq_salivary_pct": 1.1,            "mosq_salivary_n": 93,
    "bird_prevalence_pct": 22.0,         "bird_sampled_n": 41,
    "honeycreeper_prevalence_pct": 18.5, "honeycreeper_sampled_n": 27,
    "honeycreepers_per_count": 3.1,      "nonnative_birds_per_count": 5.2,   "bird_counts_n": 30
  }
]
```

| Field | Definition |
|---|---|
| `site` | Site code, one of the nine in `sites.geojson`. |
| `period` | One of eight values. Five Hawaiian seasons (wet Nov–Apr, dry May–Oct; wet seasons labeled by start year, so `2002-wet` = Nov 2002–Apr 2003): `2002-dry`, `2002-wet`, `2003-dry`, `2003-wet`, `2004-dry`. Three combined periods: `all` (all five seasons together), `dry` (the three dry seasons), `wet` (the two wet seasons). Samples from Jan–Apr 2002 and Nov–Dec 2004 are dropped from every period, including the combined ones. |
| `mosquito_per_trap_night` | *Culex* caught in CO2 traps ÷ `mosquito_trap_nights`. Uses the `culex` column only (the only malaria vector). Gravid traps are not used for abundance. |
| `mosquito_trap_nights` | CO2 trap rows in the mosquito capture file for this site-period (one row = one trap set for one night). |
| `mosq_midgut_pct` | % of dissected *Culex* with `midgut_infection` = yes. Period assigned by `date_collected`. |
| `mosq_midgut_n` | Dissected mosquitoes with a recorded `midgut_infection`. Blank = not examined, excluded. |
| `mosq_salivary_pct` | % of dissected *Culex* with `salivary_infection` = yes. Period assigned by `date_collected`. |
| `mosq_salivary_n` | Dissected mosquitoes with a recorded `salivary_infection`. Blank = not examined, excluded. |
| `bird_prevalence_pct` | % of sampled birds (all species) infected, from `INFECTION_STATUS`. |
| `bird_sampled_n` | Unique birds (`BANDNUMBER`) sampled in this site-period, counting each bird once. A bird is a unique site + period + band number + species; unbanded (`NB`) rows count as one bird each. A bird with several results in the period is positive if any is `P`, negative if any is `N` and none `P`, and excluded if all are `U` (see data_notes.md). |
| `honeycreeper_prevalence_pct` | Same as `bird_prevalence_pct`, restricted to species with `honeycreeper = true` in `species_lookup.csv`. |
| `honeycreeper_sampled_n` | Same as `bird_sampled_n`, restricted to honeycreepers. |
| `honeycreepers_per_count` | Honeycreeper detections ÷ `bird_counts_n`. This is the app's "native bird abundance" measure. Native non-honeycreepers (ʻŌmaʻo, ʻElepaio, ʻIo) are in neither abundance field. |
| `nonnative_birds_per_count` | Detections of species with `native = false` ÷ `bird_counts_n`. |
| `bird_counts_n` | Counting events: unique site + station + transect + date in the bird count file. Stations 100, 300, 500, 700, 900 only (station 200 rows dropped). Events recorded as `NOBI` (no birds detected) are included. |

Rules:
- Missing data is `null`, never `0`. A measure is `null` when its sample size is 0. A true zero (counts or dissections done, nothing found) is `0`.
- Every percentage has its own sample size next to it.
- Percentages (`mosq_midgut_pct`, `mosq_salivary_pct`, `bird_prevalence_pct`, `honeycreeper_prevalence_pct`) are `null` when their sample size is below 20. The sample size is still filled in, and the app shows "too few samples".
- Abundance measures (`mosquito_per_trap_night`, `honeycreepers_per_count`, `nonnative_birds_per_count`) are shown whenever their sample size is above 0.
- Species are matched through `canonical_code` in `species_lookup.csv`, never the raw code.

**`station_summary.json`**: Measures per sampling point, totaled across all five seasons combined (May 2002 – Oct 2004, the same `all` period as `site_summary.json`). One record per site + station + transect (405 records).
```json
[
  {
    "site": "COO", "station": 300, "transect": 400,
    "culex_per_trap_night": 0.84,   "trap_nights": 64,
    "mosq_midgut_n": 31,            "mosq_midgut_infected": 2,
    "mosq_salivary_n": 31,          "mosq_salivary_infected": 1,
    "honeycreepers_per_count": 4.2, "nonnative_birds_per_count": 3.6,   "bird_counts_n": 10
  }
]
```

| Field | Definition |
|---|---|
| `site`, `station`, `transect` | The sampling point; matches `stations.geojson`. |
| `culex_per_trap_night` | *Culex* caught in CO2 traps ÷ `trap_nights`. Same rules as `mosquito_per_trap_night` in `site_summary.json`. |
| `trap_nights` | CO2 trap rows for this sampling point (one row = one trap set for one night). |
| `mosq_midgut_n` | Dissected mosquitoes from this point with a recorded `midgut_infection` (all trap types, dated by `date_collected`). |
| `mosq_midgut_infected` | How many of those were midgut-positive. |
| `mosq_salivary_n` | Dissected mosquitoes from this point with a recorded `salivary_infection`. |
| `mosq_salivary_infected` | How many of those were salivary-positive. |
| `honeycreepers_per_count` | Honeycreeper detections ÷ `bird_counts_n`. Same rules as `site_summary.json`. |
| `nonnative_birds_per_count` | Detections of species with `native = false` ÷ `bird_counts_n`. Same rules as `site_summary.json`. |
| `bird_counts_n` | Counting events at this point (site + station + transect + date), NOBI events included. |

Rules:
- Infection is stored as counts, never percentages, because station sample sizes are small. The 20-sample minimum does not apply, since no percentages are stored.
- Missing data is `null`; a true zero stays `0`. When a mosquito sample size is 0, its `_infected` count is `null`.
- Stations without bird counts (station 200 and the even-numbered stations) have `honeycreepers_per_count` and `nonnative_birds_per_count` = `null` and `bird_counts_n` = 0.
- Per-site sums of `trap_nights`, `mosq_midgut_n`, `mosq_salivary_n` and `bird_counts_n` equal the `all` values for that site in `site_summary.json`.

**`landcover.geojson`** (or `.pmtiles` if too large): simplified polygons clipped to Hawaiʻi Island.
Property: `class` (one of a small set, e.g. `wet_forest`, `dry_forest`, `shrub_grass`, `bare_lava`, `developed_ag`), plus `native_status` if using Habitat Status.

**`malaria_zones.geojson`**: polygons clipped to Hawaiʻi Island.
Property: `zone` = `high_risk` (>21°C), `episodic` (13–21°C), `refuge` (<13°C).

**`species_lookup.csv`** (in `data-pipeline/`): one row per species code found in either bird file.
Columns: `code`, `canonical_code` (one code per species, merging codes for the same bird across files), `common_name`, `scientific_name`, `native` (true/false), `honeycreeper` (true/false), `in_counts` (true/false), `in_blood` (true/false), `count_guild` (the bird count file's `guild` value, blank if none), `notes` (`CHECK` marks rows needing review).
`NOBI` ("no birds detected") is included with blank `canonical_code`, `native` and `honeycreeper`: it is a zero-detection count, not a species.

**`profile.json`**: data for a mountain profile (side view), written by `data-pipeline/scripts/05_profile.py` (not yet in the build steps). One object:
- `source`: `"aws-terrarium"` (AWS Terrain Tiles, zoom 12) or `"usgs-dem-10m"` (if a DEM is in `raw/dem/`).
- `line`: `[[lon, lat], ...]`, the line's vertices from the coast to the Mauna Loa summit (coast, bend point, summit when the line is bent).
- `profile`: `[{"distance_km", "elevation_m"}, ...]`, ground elevation every ~100 m along the line; `distance_km` from the coast (2 decimals), `elevation_m` rounded to whole metres (can be slightly below 0 at the coast).
- `sites`: `[{"site", "distance_km", "offset_km", "elevation_m"}, ...]`. `distance_km` places the site **by elevation**: where the sampled ground along the line first rises to the site's elevation, so sites are in elevation order and sit on the ground. `offset_km` is how far the real site is from the line (distance to its nearest point on the line, km, always ≥ 0). `elevation_m` is from `sites.geojson` (not the sampled terrain).
- `summit`: `{"distance_km", "elevation_m"}`, the end of the line, with the sampled elevation there.

**`site_species.json`**: honeycreeper species recorded at each site, written by `data-pipeline/scripts/06_site_species.py` (outside the build steps; see the Decisions log). One record per site (all nine, low to high), species most-detected first:
```json
[
  {
    "site": "MAL",
    "species": [
      { "code": "HAAM", "common_name": "Hawaiʻi ʻAmakihi", "scientific_name": "Chlorodrepanis virens",
        "count_detections": 966, "netted_n": 434 }
    ]
  }
]
```

| Field | Definition |
|---|---|
| `code`, `common_name`, `scientific_name` | Canonical species code and names from `species_lookup.csv` (`honeycreeper = true` only). |
| `count_detections` | Detections of the species in the bird counts, five seasons (May 2002 – Oct 2004), station 200 dropped. Per-site sums equal the honeycreeper detections behind `honeycreepers_per_count` for period `all`. |
| `netted_n` | Birds of the species caught in mist nets (blood sample file) in the same window; each bird once (band number + species, each `NB` row its own bird), whatever its infection status. |

A species is listed if either number is above 0. Always all seasons (not per period). An empty `species` list would mean no honeycreepers recorded (not the case for any site). The app shows a photo per species from `src/config/images.jsx`.

**`processed/site_summary.csv`, `processed/station_summary.csv`** (in `data-pipeline/`): the same records as `site_summary.json` and `station_summary.json`, one row per record, written by `04_site_summary.py` and `04b_station_summary.py` for easy reading. Nulls are blank cells. The app does not read these. `processed/site_species.csv` is the same for `site_species.json` (one row per site + species).

---

# Phase 0: Project setup

### Step 0.1: Create the repository and app skeleton
**Goal:** an empty React + Vite app that runs, with the folder structure above.

**Prompt:**
> Read PLAN.md. Do Step 0.1 only. Create a React + Vite project in this repository using the folder structure in PLAN.md. Add a README.md explaining how a teammate installs and runs the app (`npm install`, `npm run dev`) and how to set up the Python environment for `data-pipeline/`. Create `data-pipeline/requirements.txt` with pandas, geopandas, pyproj, rasterio, shapely. Add a `.gitignore` that ignores `node_modules`, Python virtual environments, and large raw data files in `data-pipeline/raw/` (but keeps a `README` listing what goes there). The app should show only a page title for now.

**Done when:**
- [ ] `npm run dev` shows the page title in the browser
- [ ] Python environment installs from `requirements.txt` without errors
- [ ] Folder structure matches PLAN.md

---

# Phase 1: Data pipeline (Python)

Each script reads from `raw/`, writes to `public/data/` (and a CSV copy to `processed/` where it produces data), prints its findings and checks to the terminal, and can be rerun safely. Run order: `01_inspect.py` → `02_sites.py` → `03_species.py` → `04_site_summary.py` → `04b_station_summary.py`.

> **Pipeline revision (2026-11-12).** After Phase 2, the scripts were rewritten as plain top-to-bottom pandas steps with explanatory comments, producing identical `public/data/` files. The steps below describe the scripts as they are now; each has a **Revised** note saying what changed from the original prompt. Summary:
> - Markdown reports (`reports/inspection.md`, `station200_check.md`, `species_check.md`, `coverage.md`, `site_summary_check.md`, `station_summary_check.md`) are no longer written; scripts print instead, and the old reports were deleted. Their findings and decisions are in `reports/data_notes.md`; the files themselves are in git history (last present in commit `ad2da5f`).
> - Values already cross-referenced from the XML metadata (site names, species names and status) are hardcoded in the scripts, with comments saying where they came from.
> - `04_coverage.py` (Step 1.4) was removed once its decisions were made; `05_site_summary.py` and `05b_station_summary.py` were renamed `04_site_summary.py` and `04b_station_summary.py`, and 04b no longer imports 04.
> - Processed summaries are also saved as CSVs in `data-pipeline/processed/`.

### Step 1.1: Inspect the raw data
**Goal:** a look at what's actually in each file before any processing.

**Prompt:**
> Read PLAN.md. Do Step 1.1 only. Write `data-pipeline/scripts/01_inspect.py`. For each CSV in `raw/biocomplexity_2001_2004/` and `raw/bird_malaria_2001_2005/`, print: shape, column names and types, the first five rows, nulls and missing-value codes per column, `describe()` and unique counts, the site/station/transect values, min/max dates, and the species values. Also print bird count rows per calendar month (to see when counting rounds happened) and whether the site codes match across files. Use basic pandas calls, one section per file. Do not transform or save any data.

**Revised:** originally wrote `reports/inspection.md` with regex-based column detection; now prints with plain pandas calls and known column names. The month-count line was added when `04_coverage.py` was removed: it shows the quarterly bird count rounds (Feb–Mar, May–Jun, Aug–Sep, Nov–Dec) behind the wet/dry season choice.

**Done when:**
- [ ] The script runs and prints a section for each of the five CSVs
- [ ] **You** review it and confirm: site codes match across files (e.g. `site` in Biocomplexity files = `LOCATION` in the bird blood file), coordinate columns look like lat/long, date formats are readable
- [ ] Record any surprises in `reports/data_notes.md` before Step 1.2

### Step 1.2: Stations and sites
**Goal:** map-ready station and site points.

**Prompt:**
> Read PLAN.md and data-pipeline/reports/data_notes.md. Do Step 1.2 only. Write `scripts/02_sites.py`. The sampling station spatial coordinates CSV is already in WGS84 decimal degrees (`x_long`, `y_lat`), so no coordinate conversion is needed.
>
> 1. Create `public/data/stations.geojson` with one point per site + station + transect (405 points). Properties: `site`, `station`, `transect`, `elevation_m`, plus `has_mosquito_traps` and `has_bird_counts` (true/false), based on whether that site + station + transect appears in the mosquito capture file and the bird count file.
> 2. Bird counts were done at stations 100, 300, 500, 700, 900 only; the 25 station-200 rows are dropped (see data_notes.md), so `has_bird_counts` uses those five stations.
> 3. Use the full site names from the XML metadata, hardcoded in the script with a comment saying where they came from.
> 4. Create `public/data/sites.geojson` with one point per site at the mean of its stations' coordinates. Properties: `site`, `site_name`, `elevation_m` (mean), `elevation_min_m`, `elevation_max_m`, `n_stations`.
> 5. Print a table of sites sorted by mean elevation.
>
> Update the Data contract in PLAN.md to include the new properties.

**Revised:** originally this step also investigated the station-200 rows (writing `reports/station200_check.md`) and read site names from the XML metadata. Both were done once; the findings and the decision to drop station 200 are in data_notes.md, and the site names are now hardcoded. The coordinate sanity checks were also removed (01_inspect shows the ranges and row count).

**Done when:**
- [ ] `stations.geojson` has 405 points and `sites.geojson` has 9, both on Hawaiʻi Island's east side in https://geojson.io
- [ ] Site elevations roughly 25–1,800 m
- [ ] `has_bird_counts` is true only at stations 100, 300, 500, 700, 900
- [ ] Site names filled in

### Step 1.3: Species lookup
**Goal:** one table that defines every species code in both bird files, merges codes that mean the same bird, and marks native vs. non-native and honeycreeper species.

**Prompt:**
> Read PLAN.md and data-pipeline/reports/data_notes.md. Do Step 1.3 only. Write `scripts/03_species.py` that builds `data-pipeline/species_lookup.csv` covering every species code in the bird count file (`alphacode`) and the bird blood file (`SPECIES`).
>
> 1. Hardcode each species' names, native status, and honeycreeper status (resolved from the two XML metadata files and the bird count `guild` column; see data_notes.md), with comments saying where each came from and which values are outside knowledge.
> 2. Columns: `code`, `canonical_code`, `common_name`, `scientific_name`, `native` (true/false), `honeycreeper` (true/false), `in_counts` (true/false), `in_blood` (true/false), `count_guild` (the `guild` value from the bird count file, if any), `notes`.
> 3. `canonical_code` merges codes for the same species across files: JAWE→WAWE, AKIA→AKIP, HWAH→HAWH, MELT→HWAM, NUMA→SBMU.
> 4. Compute `in_counts`, `in_blood`, and `count_guild` from the data, and print a check that `guild` agrees with `native`.
> 5. Keep `CHECK` in `notes` for rows needing review (HCRE).
>
> Update the `species_lookup.csv` entry in the Data contract in PLAN.md to match the new columns.

**Revised:** originally read code meanings from the XML metadata and wrote `reports/species_check.md` with long per-row notes. The metadata cross-reference was done once (results in data_notes.md "Species codes"); names and status are now hardcoded, and `notes` is short (merges, NOBI, HCRE). Every other column is unchanged.

**Done when:**
- [ ] Every code from both files appears in the lookup (23 from counts, 20 from blood, with overlaps; 30 codes, 24 species)
- [ ] The five merges are applied
- [ ] The printed check shows no disagreements between `guild` and `native`

### Step 1.4: Choose time periods
**Goal:** decide the time periods the season buttons will step through and the start date, based on how much usable data each site has per period. Also set the minimum sample sizes.

**Revised:** done. The decisions (Hawaiian seasons, May 2002 – Oct 2004, minimum n = 20 for percentages) are in the Decisions log and data_notes.md, with the key evidence summarized in data_notes.md "Date ranges". `04_coverage.py` and `reports/coverage.md` were then removed; the original prompt is kept below as a record. The decisions live on as settings in `04_site_summary.py` (`START`, `END`, `SEASONS`, `MIN_N_PCT`), and 01_inspect's bird-count-by-month print shows the main pattern behind the season choice.

**Original prompt:**
> Read PLAN.md and data-pipeline/reports/data_notes.md. Do Step 1.4 only. Write `scripts/04_coverage.py`. Apply the rules in data_notes.md so the counts match what Step 1.5 will actually use:
> - Mosquito captures: count trap nights (one trap on one night), using the `culex` column.
> - Mosquito dissections: count examined mosquitoes only (exclude blank `midgut_infection` / `salivary_infection`), dated by `date_collected`.
> - Bird blood samples: count unique birds (`BANDNUMBER`) per period with a determined `INFECTION_STATUS`. Report all birds and honeycreepers separately.
> - Bird counts: count counting events (site + station + transect + date), including NOBI events and excluding station 200.
> - Parse each file's dates with its own format. Trim everything after 2004-12-31.
>
> For each dataset, count samples per site for each of these period options:
> 1. Month
> 2. Hawaiian season: wet (Nov–Apr) and dry (May–Oct). Label wet seasons by start year, e.g. `2002-wet` = Nov 2002–Apr 2003.
> 3. Four seasons (Dec–Feb, Mar–May, Jun–Aug, Sep–Nov). Assign December to the following year's Dec–Feb season.
> 4. Year
>
> For each option, report the % of site-period cells with at least 10, 20, and 30 samples, and list cells with zero samples. Show results twice: starting 2001, and starting 2002.
>
> Write everything to `reports/coverage.md`, ending with a recommendation for: (a) the period option, (b) the start date, (c) a minimum sample size for showing a percentage. Do not choose for me; present the recommendation and the trade-offs.

**Done when:**
- [x] Coverage tables for all datasets and all four period options reviewed
- [ ] **You** decide the period option, start date, and minimum sample sizes
- [ ] Decisions recorded in the Decisions log in PLAN.md and in data_notes.md
- [ ] Data contract's `period` format updated to match the chosen option

### Step 1.5: Site summaries
**Goal:** the main data file the app reads: one record per site per period, every value with its sample size.

**Prompt:**
> Read PLAN.md and data-pipeline/reports/data_notes.md. Do Step 1.5 only. Write `scripts/04_site_summary.py` that produces `public/data/site_summary.json` exactly as described in the Data contract (plus a CSV copy, `processed/site_summary.csv`), and prints its checks.
>
> **Periods.** Assign every sample to a Hawaiian season by its date (wet Nov–Apr, dry May–Oct; `2002-wet` = Nov 2002–Apr 2003). Keep only May 2002–Oct 2004, the five full seasons. Build `all`, `dry` and `wet` by pooling the underlying samples, not by averaging seasonal values. Output one record per site per period (9 sites × 8 periods = 72), sorted by site elevation and then period (`2002-dry` … `2004-dry`, `all`, `dry`, `wet`). Every record has every contract field.
>
> **Mosquito abundance.** CO2 trap rows only. `mosquito_trap_nights` = CO2 rows; `mosquito_per_trap_night` = sum of `culex` ÷ trap nights. Count each row as a trap night, including the 72 repeated rows.
>
> **Mosquito infection.** Every dissected mosquito, whatever trap caught it, dated by `date_collected`. Midgut and salivary are computed separately, each over the mosquitoes with a recorded (non-blank) result for that test.
>
> **Bird prevalence.** From the bird blood file. A bird is a unique site + period + `BANDNUMBER` + `canonical_code`; each `NB` row is its own bird. Combine a bird's results within the period: any `P` → positive; else any `N` → negative; all `U` → excluded. In combined periods, a bird sampled in several seasons counts once. Honeycreeper fields use `honeycreeper = true` in `species_lookup.csv`, matched through `canonical_code`.
>
> **Bird abundance.** From the bird count file, read with `keep_default_na=False` so guild `NA` stays text. Drop station 200. A counting event is a unique site + station + transect + date, NOBI events included. Detections are rows, excluding NOBI. `honeycreepers_per_count` = honeycreeper detections ÷ events; `nonnative_birds_per_count` = `native = false` detections ÷ events. Native non-honeycreepers are in neither.
>
> **Nulls and rounding.** Apply the Data contract rules: percentages `null` below 20 samples (sample size still filled in), abundance `null` only when its sample size is 0, a true zero stays `0`. Round percentages to 1 decimal, per-count values to 2, per-trap-night values to 3. Before writing, assert the contract holds: 72 records, exact field set, every percentage `null` exactly when its n < 20.
>
> **Printed checks:**
> 1. Per-site raw totals for `all`: Culex caught, CO2 trap nights, mosquitoes examined and infected (midgut, salivary), birds sampled and positive (all, honeycreepers), counting events, honeycreeper and non-native detections.
> 2. Sum checks: for trap nights, mosquitoes examined and counting events, the five seasons add up to `all`, and `dry` + `wet` = `all`. (Bird sample sizes don't have to add up, since a bird can appear in more than one season.)
> 3. Every cell where a percentage is `null` because n < 20, by site and period.
> 4. Whether the Known gaps in data_notes.md still hold (SOL, CJR mosquito infection; WAI honeycreeper prevalence). Flag any difference.
>
> Do not change data_notes.md or the Data contract. If something in the data contradicts them, print it in the checks instead.

**Revised:** originally `05_site_summary.py`, writing `reports/site_summary_check.md`. Renamed `04_site_summary.py` after `04_coverage.py` was removed, rewritten as top-to-bottom steps, and prints the same checks. `site_summary.json` is unchanged.

**Done when:**
- [ ] `site_summary.json` has 72 records with exactly the contract's fields, and the script's contract checks pass
- [ ] The printed sum checks pass
- [ ] Known gaps match data_notes.md, or differences are explained
- [ ] **You** review the per-site table for plausibility: *Culex* near zero at CJR and SOL and highest at the mid-elevation sites (PUU, WAI, COO)

### Step 1.6: Station summaries
**Goal:** per-station totals for the station hover tooltips. **Must be done before Step 2.6.**

**Prompt:**
> Read PLAN.md and data-pipeline/reports/data_notes.md. Do Step 1.6 only. Write `scripts/04b_station_summary.py` producing `public/data/station_summary.json` exactly as described in the Data contract (plus a CSV copy, `processed/station_summary.csv`), using the same rules as `scripts/04_site_summary.py`: May 2002 – Oct 2004 only, CO2 traps for abundance, all dissected mosquitoes for infection, station 200 dropped from bird counts, NOBI events included, and `keep_default_na=False` for the bird count file.
>
> Also print:
> 1. Per-site sums of station trap nights, mosquitoes examined (midgut and salivary), and counting events, compared with the `all` values in `site_summary.json`. They must be equal.
> 2. The stations with the highest *Culex* per trap night at each site.

**Revised:** originally `05b_station_summary.py`, which imported the site summary script's loading code and wrote `reports/station_summary_check.md`. Renamed `04b_station_summary.py`; it now loads its own data with the same rules (the sum checks confirm the two agree) and prints its checks. `station_summary.json` is unchanged.

**Done when:**
- [ ] `station_summary.json` has 405 records with exactly the contract's fields
- [ ] The printed sum checks pass

---

# Phase 2: The base map

### Step 2.1: Flat map of Hawaiʻi Island
**Prompt:**
> Read PLAN.md. Do Step 2.1 only. Add MapLibre GL JS. Create a `Map` component showing Hawaiʻi Island that fills the whole browser window (full width and height, no scrollbars), using a free basemap style that needs no API key (e.g. OpenFreeMap). Include navigation controls. The map should resize correctly when the browser window is resized.

**Done when:**
- [ ] Map fills the entire window, with no scrollbars or gaps
- [ ] Map loads centered on Hawaiʻi Island, pans and zooms
- [ ] Map resizes correctly when the window is resized

### Step 2.2: 3D terrain
**Prompt:**
> Read PLAN.md. Do Step 2.2 only. Add 3D terrain from the free AWS Terrain Tiles (`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png`, `encoding: "terrarium"`, tileSize 256, maxzoom 15) as a raster-dem source, added after the basemap style loads. Add a hillshade layer from the same data, placed above the basemap's land layers but below its roads and labels; record that insertion layer in `src/config/map.js` so later draped layers (land cover, malaria zones) use it too. Add the terrain data's attribution.
>
> Set terrain exaggeration to about 3× so the 28–1,836 m study gradient stands out clearly. Make the hillshade pronounced (darker shadows, light highlights), and add a semi-transparent elevation color tint (`color-relief` layer from the same terrain data) below the hillshade, with most of its color change in 0–2,000 m where the sites are (green lowlands → tan/brown uplands → grey/white summits). Allow the camera to tilt to about 80°. Set the starting camera from `sites.geojson`: centered on the nine sites, pitched about 60°, looking upslope roughly west so the low sites are in the foreground and Mauna Loa rises behind the high sites. Leave right-side padding for the side panel (Step 2.4). Put exaggeration, hillshade, tint, tilt, camera, and padding settings in `src/config/map.js`. Terrain is visual only: any elevation shown to users comes from the data, not the terrain.

**Done when:**
- [ ] Mountains appear in 3D and you can tilt (to about 80°) and rotate
- [ ] Elevation differences are easy to see: low, mid, and high sites fall on clearly different tint colors
- [ ] The starting view shows all nine site locations, looking upslope from the ocean side, clear of the side panel's area
- [ ] Hillshade sits under roads and labels; place names stay readable
- [ ] Terrain attribution is shown
- [ ] Performance is acceptable on a normal laptop

### Step 2.3: Sites and stations
**Prompt:**
> Read PLAN.md. Do Step 2.3 only. Add `stations.geojson` and `sites.geojson` as GeoJSON sources with MapLibre layers (not HTML markers), so later steps can restyle and animate the site markers from data (Steps 4.1, 4.2, 5.3). Load `sites.geojson` once and reuse it for the starting camera from Step 2.2. Add these layers on top of all basemap layers.
>
> - Stations: small, semi-transparent grey circles with a thin white outline, shown from about zoom 11 so they don't crowd the starting view.
> - Sites: larger circles with a white outline, plus a label with the site code (white text halo so it stays readable over the elevation tint and hillshade).
> - Clicking a site opens a popup with its code, full `site_name`, mean elevation with its range (e.g. "1,786 m (1,742–1,836 m)"), and "45 sampling points (9 stations × 5 transects)". All values come from `sites.geojson`. Show a pointer cursor when hovering over a site.
>
> Put marker sizes, colors, and the station zoom threshold in `src/config/map.js`.

**Done when:**
- [ ] All nine sites appear as labeled circles in the starting view, sitting on the terrain at the right places
- [ ] Stations appear when zoomed in to a site and sit on the terrain along their transects
- [ ] Site labels and markers stay readable over the elevation tint and hillshade
- [ ] Popups show the correct name, elevation, elevation range, and sampling points for each site
- [ ] Sanity check: low sites (MAL, NAN, BRY) sit on green tint, high sites (CJR, SOL) on tan/brown

### Step 2.4: Collapsible side panel
**Goal:** a side panel for controls, legends, and info that users can open and close, so the map can use the full screen when the panel isn't needed.

**Prompt:**
> Read PLAN.md. Do Step 2.4 only. Add a `SidePanel` component on the right side of the screen that slides over the full-screen map. It should:
> - open and close with a clearly visible toggle button (e.g. a tab on the panel's edge), with a smooth slide animation;
> - be about 350px wide on desktop when open, and resizable by dragging its left edge (minimum ~280px, maximum ~50% of the window);
> - remember whether it was open or closed and its width while the page is open;
> - start open, with two sections for later steps: "Sites" (for Step 2.5) and "Layers" (for Phase 3 and 4 controls), each with placeholder content only;
> - on screens narrower than 768px, become a bottom sheet that slides up instead.
>
> The map stays full screen underneath. When the panel opens or closes, keep the map's navigation controls visible and not hidden behind the panel. Respect reduced-motion preferences by opening and closing instantly instead of sliding.

**Done when:**
- [ ] Panel opens and closes smoothly with the toggle button
- [ ] Panel can be resized by dragging its edge, within the min and max widths
- [ ] Map stays usable and full screen underneath; navigation controls are never hidden
- [ ] On a narrow window, the panel becomes a bottom sheet
- [ ] Panel shows "Sites" and "Layers" sections with placeholder content

### Step 2.5: Site navigation
**Goal:** let users jump between the nine sites from the side panel or the map, and get back to the overview. The panel holds navigation buttons only; site information stays in the map popup from Step 2.3.

**Prompt:**
> Read PLAN.md. Do Step 2.5 only. Add a `SitePicker` component in the side panel's "Sites" section.
>
> - One button per site, sorted by mean elevation (lowest first), showing only the site code (e.g. "SOL"). The buttons are navigation only: they show no site information in the panel.
> - Clicking a site button smoothly flies the camera to that site: centered on the site's stations, zoomed in so all 45 stations are visible, tilted to show the slope. It does not open the popup. Store the per-site zoom, pitch, and fly duration in `src/config/map.js`.
> - Clicking a site's marker on the map flies the camera to that site the same way **and** opens its popup (the Step 2.3 popup: code, full name, mean elevation with range, sampling points). The popup remains the only place site information is shown.
> - The focused site's button and marker are highlighted and the other site markers are dimmed, whether the site was focused from a button or a marker. Step 2.6 uses this selection to decide which site's stations to color.
> - Add an "Overview" button at the top of the "Sites" section, and a home-icon control next to the map's navigation controls. Both fly back to the exact starting camera from Step 2.2, clear the site selection, and close any open popup. Pressing Escape does the same.
> - Respect reduced-motion preferences: jump to the new view instead of flying.

**Done when:**
- [ ] Every site button flies to the right site with all its stations visible, without opening a popup or showing info in the panel
- [ ] Clicking a site marker flies to the site and opens its popup with the correct information
- [ ] The focused site's button and marker are clearly highlighted and the other markers dimmed
- [ ] Overview, the home control, and Escape all return to the starting view, clear the selection, and close the popup

### Step 2.6: Station hover
**Goal:** show what was found at each sampling point when the user hovers a station. **Requires Step 1.6** (`station_summary.json`).

**Prompt:**
> Read PLAN.md. Do Step 2.6 only. Add a `StationTooltip` component.
>
> - Load `station_summary.json` and join it to `stations.geojson` by site + station + transect.
> - Hovering a station with the mouse shows a tooltip that opens with a clear heading: **"All seasons combined (May 2002 – Oct 2004)"**. Below it: station and transect number and elevation; *Culex* per trap night with the site's average beside it, labeled "site average, all seasons" (from `site_summary.json`, period `all`); mosquito infection as counts (see below); honeycreepers and non-native birds per count, with site averages (also labeled "all seasons"), only at stations with bird counts. Every number shows its sample size.
> - Mosquito infection wording: show the two tests as separate, parallel lines, each with its own sample size, because they don't nest. At 50 of 405 stations more mosquitoes are salivary-positive than midgut-positive (once malaria reaches the salivary glands it often no longer shows in the gut), and at 60 stations the two sample sizes differ (by up to 3). Use:
>   - "Malaria in the gut: 2 of 31 mosquitoes"
>   - "Malaria in the salivary glands (can pass it to birds): 1 of 30 mosquitoes"
>
>   Don't phrase the second as a subset of the first (avoid "2 carried malaria; 1 could transmit it"). If only one test has results at a station, show that line and "not tested" for the other. If neither test has results (88 stations), show a single line: "No mosquitoes tested here."
> - When a site is selected (Step 2.5), color its stations by *Culex* per trap night on a light-to-dark scale. Use **one shared scale for all sites** (same color = same value everywhere), not a separate scale per site, so low-catch sites like SOL and CJR correctly look uniformly pale instead of stretching tiny values to the darkest color. Stations with no data stay grey. When no site is selected, stations keep their Step 2.3 style.
> - Add a small legend titled "*Culex* per trap night, all seasons" in the side panel's "Sites" section, below the site buttons, shown only while a site is focused (hidden in the overview). It shows the shared scale's range.
> - Make hover targets slightly larger than the visible dots so they're easy to hit, and highlight the hovered station.
> - Build the tooltip so it can show one extra line of text supplied by a later step (Step 4.2 uses this for the "doesn't change by season" note).
>
> **Why station data is fixed and labeled this way:** station sample sizes are too small to split by season (on average about 13 CO2 trap nights, a handful of dissected mosquitoes, and 2 bird counts per station per season), so stations show all-seasons totals only, while the nine site markers change with the season buttons (Step 4.2). Without clear labels, a user who switches to a single season would see site markers change but station values stay the same, and could misread the station values as belonging to that season. The heading, the "all seasons" labels on site averages and the legend, and the Step 4.2 note make the difference explicit. Station values are always compared with the site's all-seasons average, never a seasonal one.

**Done when:**
- [ ] Hovering any station shows correct values matching `station_summary.json`
- [ ] The tooltip heading says "All seasons combined (May 2002 – Oct 2004)", and site averages and the legend are labeled "all seasons"
- [ ] Site averages match `site_summary.json` (period `all`)
- [ ] Stations without bird counts or dissections show the right messages
- [ ] Mosquito infection shows gut and salivary-gland results as separate lines, each with its own sample size, and "not tested" where only one test has results
- [ ] Station coloring appears only for the selected site and uses one shared scale (SOL and CJR look uniformly pale)
- [ ] The legend appears in the "Sites" section below the site buttons only while a site is focused

### Step 2.7: Top bar and station data explainer
**Goal:** a top bar that holds tabs for reference pages about the visualization, with one tab for now, "About the station data". It explains, in plain language, what each number in the station tooltip means, how it was measured in the field, and how it was calculated, so users can read the tooltip without guessing. Later steps add more tabs (Step 7.2 adds data sources and credits). **Requires Step 2.6.**

**Prompt:**
> Read PLAN.md and `data-pipeline/reports/data_notes.md`. Do Step 2.7 only. Desktop only.
>
> **Top bar (`TopBar` component)**
> - A thin bar across the top of the page, always visible: the project title on the left ("Hawaiʻi Island Avian Malaria"), tab buttons on the right. For now there is one tab: "About the station data".
> - Build the tab list from a small config array (label, id, content component) so later steps add a tab by adding one entry.
> - The map, the side panel and its toggle, and the map's navigation and home controls all sit below the bar; nothing is hidden behind it. Put the bar's height in one CSS variable (like `--panel-offset`) and use it for these offsets.
>
> **Info overlay (`InfoOverlay` component)**
> - Clicking a tab opens its page in a large, centered, scrollable reading panel over a dimmed map. Close it with an X button, Escape, or a click on the dimmed area. The active tab is highlighted while its page is open.
> - The map keeps its camera, focused site, and side panel state underneath, and comes back exactly as it was on close.
> - While the overlay is open, Escape only closes the overlay (it must not also reset the map to the overview, as Escape does in Step 2.5), and station hover tooltips don't appear.
> - Make it an accessible dialog: focus moves into it on open, Tab stays inside it, and focus returns to the tab button on close.
>
> **Link from the legend:** under the Step 2.6 station legend in the side panel, add a "What do these numbers mean?" link that opens the "About the station data" page. The tooltip itself stays unclickable (it follows the mouse).
>
> **Page content.** Keep the text in its own file (e.g. `src/content/stationExplainer.jsx`), separate from the overlay component, so wording can be edited without touching layout. Use short sections with headings, plain language, and a short definition the first time each term appears. Write it for a general audience. Check every number in it against `public/data/`, `data-pipeline/reports/`, or the dataset metadata (`raw/biocomplexity_2001_2004/BiocomplexityDR.xml`) before using it, and don't state anything the data or metadata don't support. Sections:
> 1. **What the stations are.** Each site has 45 sampling stations: 5 parallel transects (0–800, 200 m apart) with 9 stations each (100–900, 100 m apart). Station values are totals for all five seasons, May 2002 – Oct 2004, because there's too little data per station to split by season (see Step 2.6). Colors use one shared scale at every site.
> 2. **What *Culex* is and why it matters.** *Culex quinquefasciatus*, the southern house mosquito: introduced to Hawaiʻi in the 1800s, and the only mosquito there that carries avian malaria (*Plasmodium relictum*). Honeycreepers have little resistance to the disease. The parasite can't complete its development in the mosquito below about 13°C, which is why cool, high forests are refuges (link to the malaria zone thresholds in this plan).
> 3. **How mosquitoes were caught.** Two trap types: CO2 traps baited with dry ice (attract females looking for a blood meal, the ones that bite birds) and gravid traps (attract females ready to lay eggs). Traps were set before sunset and emptied the next morning, 4–9 nights per site per month. A **trap night** is one trap running for one night.
> 4. ***Culex* per trap night.** Total *Culex* caught ÷ trap nights, a rate (catch per unit effort), not a proportion; it can be above 1. Dividing by trap nights adjusts for stations being trapped different numbers of times (about 36–90 CO2 trap nights each). Only CO2 traps are used for this figure, and why. The site-wide figure pools the whole site: all *Culex* caught ÷ all trap nights at its 45 stations. Explain why trap nights at different stations on the same night add up (each is a separate trap catching different mosquitoes) and why the total is larger than the number of calendar days.
> 5. **Mosquito infection: gut vs. salivary glands.** Some live *Culex* were taken to a lab and dissected (about 29% of those caught; the share ranged from about 9% to 75% by month, and the dataset doesn't say how they were chosen). Explain:
>    - the parasite's path: picked up from an infected bird → cysts (oocysts) grow on the gut wall → they burst and release sporozoites → sporozoites reach the salivary glands → the mosquito can infect birds when it bites;
>    - **gut** = infected (exposed to an infected bird), not yet able to pass it on; **salivary glands** = infectious, the better measure of risk to birds;
>    - a gut-only infection may never become infectious: the mosquito can die first, it can be too cold, or the infection can fail;
>    - the two lines usually show the same number of mosquitoes because both organs come from the same dissected mosquitoes; they differ by a few when one organ's slide was missing or unreadable (left out, not counted as negative);
>    - why a station can have more salivary than gut positives (in later infections the gut stage is gone);
>    - why counts are shown instead of percentages (small samples);
>    - infection uses mosquitoes from both trap types, and gravid-trap mosquitoes test positive far more often (they have already fed), so a site's trap mix affects its numbers (CRA is the clearest case).
> 6. **Bird counts.** About every three months, an observer stood at each odd-numbered station (100, 300, 500, 700, 900) for an 8-minute count and recorded every bird seen or heard. "Per count" = birds recorded ÷ counts, including counts with no birds. It's a relative measure for comparing places, not a population count: a bird can be recorded twice and quiet birds are missed. **Honeycreepers** are the six honeycreeper species in the data (list them with Hawaiian names); **non-native birds** are all introduced species. Other native birds (e.g. ʻŌmaʻo, ʻElepaio, ʻIo) are in neither figure. Even-numbered stations had no bird counts, so those lines don't appear there.
> 7. **Reading a tooltip.** Walk through one real station's tooltip line by line (e.g. PUU station 700, transect 400), using its actual values from `station_summary.json`.
> 8. **Limits to keep in mind.** A short list: all-seasons totals only; small samples at many stations; infection sample not chosen by a documented method and weighted by month; trap-mix effect on infection; bird figures are detections, not individuals.
>
> No new dependencies.

**Done when:**
- [ ] The top bar shows the title and an "About the station data" tab, and the map, side panel, toggle, and map controls all sit fully below it
- [ ] Clicking the tab opens the overlay; the X, Escape, and a click outside all close it, and the map is unchanged afterward (same camera, focused site, and panel)
- [ ] Escape with the overlay open closes only the overlay and doesn't reset the map
- [ ] Focus moves into the overlay, stays inside while it's open, and returns to the tab button on close
- [ ] The legend's "What do these numbers mean?" link opens the same page
- [ ] The page covers all eight sections; every number in it matches the data files, reports, or metadata, and the worked example matches that station's tooltip
- [ ] Adding a second tab only needs a new config entry and content file
- [ ] **You** read the page and approve the wording

---

# Phase 3: Environment layers

### Step 3.1: Process land cover
**Prompt:**
> Read PLAN.md. Do Step 3.1 only. Write `scripts/05_landcover.py`. From the Carbon Assessment of Hawaiʻi land cover raster, clip to Hawaiʻi Island, regroup classes into the small set in the Data contract (document the mapping in the script), convert to polygons, simplify geometry so the output is under ~5 MB, and save `public/data/landcover.geojson`. If it can't get under ~5 MB without losing the shape, save PMTiles instead and explain how to load it.

**Done when:**
- [ ] File is a reasonable size and looks right in geojson.io (forest belts on the windward slopes, bare areas near the summits)

### Step 3.2: Show land cover
**Prompt:**
> Read PLAN.md. Do Step 3.2 only. Add the land cover layer draped on the terrain with semi-transparent fills, a legend, and an on/off toggle in the right panel. Put colors in `src/config/colors.js`.

**Done when:**
- [ ] Layer drapes correctly on the 3D terrain and toggles on and off

### Step 3.3: Process malaria zones
**Prompt:**
> Read PLAN.md. Do Step 3.3 only. Write `scripts/06_malaria_zones.py`. Using the Climate of Hawaiʻi air temperature raster (use summer months if monthly layers exist, otherwise mean annual, and note which in the script), clip to Hawaiʻi Island and classify into three zones: `high_risk` (>21°C), `episodic` (13–21°C), `refuge` (<13°C), based on LaPointe et al. 2010. Convert to simplified polygons and save `public/data/malaria_zones.geojson`. Print the area in km² of each zone, and the area of refuge zone that overlaps forest classes from the land cover data.

**Done when:**
- [ ] Refuge zone sits at high elevation on the mountains
- [ ] Area numbers are printed and recorded in the Decisions log

### Step 3.4: Show malaria zones
**Prompt:**
> Read PLAN.md. Do Step 3.4 only. Add the malaria zones as a semi-transparent tint on the terrain (warm colors for risk, cool for refuge) with softened edges, a legend, and a toggle. Show the "safe forest remaining" area figure in the right panel. Add a short note that zones are modeled from temperature.

**Done when:**
- [ ] Zones and land cover can be shown together or separately
- [ ] Site markers remain visible on top

---

# Phase 4: Site data on the map

### Step 4.1: Site markers encode birds and mosquitoes; station toggle
> **Revised (2026-11-18):** built as below, but its controls moved when merged with the side-panel regrouping: the season buttons and the site-circle key are in the **Sites** section, and the "Show sampling stations" checkbox (with the station key) is in the **Stations** section. There is no "Layers" section for now. See the Decisions log.

**Goal:** in the overview, each site circle shows two measures at once: its size is honeycreeper abundance and its color is mosquito density. A toggle hides the station dots to reduce clutter. (This replaces the original single-measure selector; see the Decisions log, 2026-11-17.)

**Prompt:**
> Read PLAN.md. Do Step 4.1 only. Use the site summaries already loaded in `Map.jsx` (`site_summary.json`) and the selected period from the existing All / Rainy (wet) / Dry season buttons (added 2026-11-16), so markers update when the period changes. Don't add new data files.
>
> - **Size = honeycreeper abundance** (`honeycreepers_per_count`). Make the circle's *area* proportional to the value: radius grows with the square root of the value. Use one fixed scale for every period, so sizes can be compared across periods. Set its domain to cover the largest value in any period (about 15.6, SOL wet) and its radius range so the smallest site (WAI, about 1.2–1.7) stays easy to see and click (about 6 px minimum, about 20 px maximum, both tunable). The radius is in screen pixels and must stay the same at every zoom level and camera distance: don't interpolate it on zoom, and keep `circle-pitch-scale: 'viewport'`.
> - **Color = mosquito density** (`mosquito_per_trap_night`, *Culex* per CO2 trap night). Reuse `CULEX_SCALE` from `src/config/map.js`, so a site and its stations share one color key. Give site circles a thin dark outline so the palest colors (CJR, SOL, CRA) stay visible on the light terrain tint.
> - **No data:** a site-period whose abundance or mosquito value is `null` is drawn as a grey outline with no fill, at the minimum radius, never as a zero. With the current data every site-period has values, so check this by temporarily setting one value to `null`.
> - **Drawing order:** draw larger circles beneath smaller ones (`circle-sort-key`), so close pairs (CJR/SOL, CRA/COO) don't hide each other.
> - **Focus and dimming:** keep the Step 2.5 behavior working on top of the new styling: the focused site gets a gold outline and other sites dim. The focused site keeps its data size; it no longer jumps to a fixed larger radius.
> - **Legend:** in the side panel's "Layers" section (replacing its placeholder), show a size key with three reference circles (e.g. 2, 6 and 12 honeycreepers per count) and a color key for *Culex* per trap night. Label both with the selected period (e.g. "Dry seasons · May–Oct").
> - **Station toggle:** a "Show sampling stations" checkbox in the "Layers" section, on by default. When it's off, hide both the visible station dots and the invisible hover layer (`stations-hit`), so no tooltip appears over empty map, and hide the station legend (Step 2.6). Turning it back on restores the current focus styling.
> - **Popups:** leave the site popup's four measures (added with the season buttons) as they are; they already give each value with its sample size.
>
> Put the radius range, size domain, legend reference values and outline color in `src/config/map.js`, not in the component.

**Done when:**
- [ ] In the overview, all nine sites show a size and color, and larger circles mean more honeycreepers per count
- [ ] Circle sizes stay the same on screen while zooming in and out and tilting the camera
- [ ] Colors match `CULEX_SCALE`: PUU, WAI and COO are darkest; CJR, SOL and CRA are palest but still visible
- [ ] Switching All / Rainy / Dry updates both size and color (e.g. CJR and SOL grow in the wet season)
- [ ] A site with a `null` value shows as a grey outline (tested by temporarily nulling one value)
- [ ] No circle completely hides another in the overview
- [ ] The legend shows the size and color keys, labeled with the selected period
- [ ] Focusing a site still adds the gold outline and dims the others
- [ ] The station checkbox hides and shows the station dots, their tooltips and the station legend

### Step 4.2: Season buttons
**Goal:** let users switch between the five survey seasons, plus combined views, with smooth animated transitions.

**Prompt:**
> Read PLAN.md. Do Step 4.2 only. Add a row of season buttons along the bottom of the map, in time order: Dry 2002, Wet 2002–03, Dry 2003, Wet 2003–04, Dry 2004 (matching the `period` values in site_summary.json). Also add:
> - an "All seasons" button (period `all`), selected by default;
> - a "Wet vs. Dry" toggle that switches between the combined `wet` and `dry` periods;
> - a play button that steps through the five seasons in order, pausing about 2 seconds on each, with a pause/stop control.
>
> When a button is pressed, site markers animate smoothly (size and color) from their current values to the new period's values rather than jumping. The selected button is clearly highlighted, and a label shows the season's months (e.g. "Wet season: Nov 2003 – Apr 2004").
>
> Site-periods with no data show as grey outlines. Percentages below the minimum sample size show "too few samples" in the popup; SOL and CJR mosquito infection shows "too few mosquitoes to test." Respect reduced-motion preferences by switching instantly instead of animating.
>
> Station data does not change with these buttons (stations show all-seasons totals only; see Step 2.6). When any period other than "All seasons" is selected, add a note to the station tooltip: "Station totals don't change by season." Station values, the station coloring, and the site averages in the station tooltip stay on the `all` period.

**Done when:**
- [ ] Each button shows the right period's values, and markers animate between them
- [ ] "All seasons" is selected on load
- [ ] Wet vs. Dry toggle switches between the two combined views
- [ ] Play steps through all five seasons and can be paused
- [ ] No-data and too-few-samples cases display correctly
- [ ] With a single season or wet/dry selected, station tooltips show "Station totals don't change by season", and station values and coloring stay the same

---

# Phase 5: Flat comparison view

### Step 5.1: Flat bar chart
**Prompt:**
> Read PLAN.md. Do Step 5.1 only. Create a `FlatChart` component with D3: one bar per site for the selected measure and period, sorted by elevation, with light background bands for elevation zones, bar labels showing site, elevation, and sample size, and no-data sites shown as empty outlines. Same measure selector and season buttons as the map.

**Done when:**
- [ ] Chart matches the map for the same measure and period

### Step 5.2: Terrain / flat toggle
**Prompt:**
> Read PLAN.md. Do Step 5.2 only. Add a "Terrain / Flat" toggle that switches the main view between the 3D map and `FlatChart` with a simple crossfade. Measure and period selections carry over between views.

**Done when:**
- [ ] Switching keeps selections and works both ways

### Step 5.3 (optional): Animated morph
**Prompt:**
> Read PLAN.md. Do Step 5.3 only. Replace the crossfade with an animation where each site's marker moves from its screen position on the map into its bar position in the flat chart, and back. Keep the crossfade as a fallback if reduced motion is preferred.

---

# Phase 6: Guided story

> **Revised (2026-11-29):** the original plan was a Scrollama scroll story with eight chapters built around layers that don't exist yet. It is replaced by a **Story mode in the side panel** with Back / Next chapters that drive the app's existing state (focused site, season, hovered site, profile line). The current app becomes **Explore mode**, the last chapter. No new dependency. See the Decisions log.

**Goal:** someone who knows nothing about avian malaria can follow a short, guided sequence that introduces one idea and one visual element at a time (the mountain, *Culex*, how the data was collected, infection, birds, seasons), and finishes able to read and explore the full map.

**Design rules for every chapter:**
- One idea and at most one new visual element per chapter. By the last chapter, the reader has met every encoding (circle size, color, ring, station dots, profile strip).
- About 60–80 words of text per chapter. The map does the explaining.
- Every number quoted in story text comes from `public/data/` (recheck if the pipeline changes).
- A chapter only sets state the app already has, or that Steps 6.2–6.3 add. Story mode never changes data.

### Step 6.1: Story mode panel and chapter config
**Prompt:**
> Read PLAN.md. Do Step 6.1 only. Add a **Story | Explore** switch at the top of the side panel; the app opens in Story mode. In Story mode the panel shows one chapter at a time: progress ("3 of 9"), title, text, and **Back / Next** buttons (Left/Right arrow keys also work when focus isn't in a text field). Explore mode shows the current controls. The map key block stays pinned at the bottom in both modes. Define chapters in `src/config/chapters.js`, each with: `id`, `title`, `text` (JSX allowed), `site` (null = overview), and `period`. Entering a chapter sets App's existing `focus` and `period` state. The last chapter has a "Start exploring" button that switches to Explore mode. Create three placeholder chapters (overview, one site, back to overview with a different season) to test it.

**Done when:**
- [x] The app opens in Story mode on chapter 1
- [x] Next/Back (buttons and arrow keys) move the camera and switch the season
- [x] Switching to Explore mode shows the current controls and keeps the map where it is
- [x] Switching back to Story mode returns to the chapter you left
- [x] Mouse hover, popups and the profile strip still work in both modes

### Step 6.2: Show encodings one at a time
**Prompt:**
> Read PLAN.md. Do Step 6.2 only. Add an optional `encodings` field to chapters: any of `size`, `color`, `ring` (default: all three). When a measure is off: size off draws every site circle at one neutral radius; color off draws circles in a neutral fill; ring off hides the prevalence rings. The map key shows only the rows for the encodings that are on. Explore mode always shows all three. Put the neutral radius and fill in `src/config/map.js`.

**Done when:**
- [x] A chapter with `encodings: ['color']` shows equal-size circles with Culex color and no rings, and the key shows only the Culex row
- [x] Changing chapters animates or switches cleanly between encoding sets
- [x] Explore mode always shows size, color and ring

### Step 6.3: Spotlight groups of sites
**Prompt:**
> Read PLAN.md. Do Step 6.3 only. Add an optional `highlight` field to chapters: a list of site codes. Highlighted sites stay at full strength and the rest dim, on the map and in the profile strip, using the same dimming as hover (generalize the single `hoveredSite` spotlight to accept a list; hover still wins while the pointer is over a site). Add optional `showProfileLine` and `stations` (true/false) fields so a chapter can show the profile line or require stations to be visible. Explore mode has no chapter highlight.

**Done when:**
- [x] A chapter with `highlight: ['MAL','NAN','BRY']` dims the other six sites on the map and in the profile strip
- [x] Hovering a site during that chapter still spotlights the hovered site; leaving returns to the chapter's highlight
- [x] A chapter can turn the profile line on, and leaving it restores the reader's own setting

### Step 6.4: Write the core chapters
**Prompt:**
> Read PLAN.md. Do Step 6.4 only. Replace the placeholder chapters with the nine chapters below, using the settings listed. Draft the text (60–80 words each) from the facts listed and `public/data/`; I will edit it. Recheck every number against `site_summary.json` and `station_summary.json`.

| # | Chapter | Map settings | Point to make (facts to use) |
|---|---|---|---|
| 1 | **Birds found nowhere else** | Overview, no encodings (plain circles), all seasons | Hawaiian honeycreepers evolved only in Hawaiʻi; many species are endangered or gone. A mosquito-borne disease, avian malaria, is a main threat. Nine study sites on Mauna Loa and Kīlauea, 2002–2004. |
| 2 | **The mountain is the story** | Overview, profile line on, profile strip open | Sites climb from 41 m (MAL) to 1,786 m (SOL). Air cools with height. The parasite can't develop below about 13°C, so high, cool forest can be a refuge. Risk bands in the profile (placeholders until Step 3.3). |
| 3 | **Meet *Culex*** | Overview, `encodings: ['color']` | *Culex quinquefasciatus*, introduced in the 1800s, carries avian malaria between birds. Twist: the most *Culex* per trap night were mid-slope (PUU 2.0, WAI 1.2, COO 1.0), not at the lowest sites (MAL 0.15); almost none at the top (CJR 0.01, SOL 0). |
| 4 | **How scientists measured it** | Focus PUU, stations on, `encodings: ['color']` | Each site is 45 stations: 5 transects 200 m apart, stations every 100 m. Overnight CO₂ traps for mosquitoes; 8-minute bird counts at every other station; mist nets and blood samples for bird infection. Hover a station to see its numbers. |
| 5 | **Infected vs. infectious** | Focus PUU, stations on | Dissected mosquitoes: parasite in the gut = infected (has fed on a sick bird); in the salivary glands = infectious (can pass it on). Not every gut infection gets there: the mosquito may die first, or it may be too cold. |
| 6 | **What happens to the birds** | Overview, `encodings: ['ring']`, highlight low sites then high sites (or highlight `['MAL','NAN','BRY','CJR','SOL']`) | Honeycreeper infection rate 70–88% at MAL, NAN, BRY; about 4–5% at CJR and SOL. |
| 7 | **Where the birds survive** | Overview, `encodings: ['size','ring']`, highlight `['CJR','SOL']` | Most honeycreepers at the cool, high sites (about 11.5 per count at CJR/SOL vs. 1.4 at WAI): the refuge. Nuance: some honeycreepers persist at low elevation despite high infection (check Woodworth et al. 2005, cited in the dataset metadata, before stating this). |
| 8 | **Seasons shift the picture** | Overview, all encodings, period `dry` then `wet` (two chapters, or one with a season note) | Mid-slope *Culex* catches are far higher in the dry season (PUU 2.9 per trap night dry vs. 0.7 wet). Readers see the circles recolor as the season changes. |
| 9 | **What's next, and your turn** | Overview, all encodings, all seasons; "Start exploring" button | Warming would push suitable malaria temperatures uphill and shrink the refuges. Now explore: pick a site, change the season, hover stations. |

**Done when:**
- [x] All nine chapters run in order with the settings above
- [x] Every number in the text matches `public/data/`
- [x] The last chapter hands over to Explore mode
- [x] Text is marked as a draft for the team to edit

### Step 6.5 (optional): Welcome card and map callouts
**Prompt:**
> Read PLAN.md. Do Step 6.5 only. (a) On first load, show a small welcome card over the map: one sentence about the project and two buttons, "Start the story" and "Explore on my own" (remember the choice for the session only). (b) Add an optional `callouts` field to chapters: short labels pinned to a site on the map (e.g. "Most mosquitoes here" at PUU), drawn as small boxes with a leader line, hidden in Explore mode. (c) In Explore mode, end each key "i" tip with a link to the chapter that explains that measure.

**Done when:**
- [x] The welcome card appears once per visit and both buttons work
- [x] Callouts appear only in their chapter and stay attached to their site as the camera moves
- [x] Each key "i" tip links to its chapter

---

# Phase 7: Polish and deploy

### Step 7.1: Mobile and accessibility
**Prompt:**
> Read PLAN.md. Do Step 7.1 only. Make the layout work on phones: the side panel becomes a bottom sheet, story text overlays the map. Respect reduced-motion preferences. Make sure controls are keyboard accessible, colors pass contrast checks, and color is never the only way information is shown.

### Step 7.2: Data sources and credits
**Prompt:**
> Read PLAN.md. Do Step 7.2 only. Add an "About the data" panel listing every dataset with citation and link, the temperature thresholds and their source, and caveats: zones are modeled; prevalence reflects surviving birds only; site data covers 2001–2005.

### Step 7.3: Deploy
**Prompt:**
> Read PLAN.md. Do Step 7.3 only. Set up deployment to GitHub Pages with a GitHub Actions workflow that builds the Vite app on every push to `main`. Configure the Vite base path for the repository name. Update README.md with the live link and how teammates deploy.

**Done when:**
- [ ] Public link works for teammates

---

# Later phases (after the core story works)

- **Future chapter:** Fortini et al. 2015 species range projections (range lost / kept / gained per species) with a species picker; climate scenario toggle using the 2098–2100 risk projections.
- **Self-hosted terrain:** generate terrain tiles from the USGS 10 m DEM for higher accuracy.
- **Temperature over time:** daily 250 m temperature maps (1990–2021) to show the 13°C line moving.
- **Explore mode upgrades:** filters plus the linked summary panel.
- **Additional context:** statewide 2018–2021 prevalence data as an opening overview, Hakalau refuge bird trends.

---

## Decisions log

Record choices here as you make them so every session and teammate stays in sync.

| Date | Decision | Reason |
|---|---|---|
| | Stack: React + Vite, MapLibre GL, D3, Python pipeline, GitHub Pages | Free, shareable, no API keys |
| | Scope: core story first | Build incrementally |
| 2026-11-04 | Time period: Hawaiian season (wet Nov–Apr, dry May–Oct) | Every site-season gets two bird count rounds, and it has the most samples per cell short of whole years (`reports/coverage.md`) |
| 2026-11-04 | Start date: 2002, five full seasons only (`2002-dry` to `2004-dry`); Jan–Apr 2002 and Nov–Dec 2004 dropped | Mosquito trapping and bird counts start in early 2002, and partial seasons aren't comparable to full ones |
| 2026-11-04 | Minimum sample size: 20 for percentages only; below 20 the value is `null` and the app shows "too few samples". Abundance shown whenever n > 0 | At n = 20 one sample moves a percentage by 5 points; abundance doesn't swing the same way |
| 2026-11-04 | Mosquito abundance uses CO2 traps only; gravid traps are ignored for abundance. Infection uses all dissected mosquitoes | CO2 traps catch host-seeking females (the ones that bite birds) at ~4.5× the gravid rate, and the gravid/CO2 ratio varies a lot by site, so pooling would mix two methods |
| 2026-11-04 | Mosquito infection keeps both trap types (reviewed after Step 1.5) | Keeps sample sizes up (CO2-only would blank CJR entirely and most CRA seasons). Trap-mix caveat, which inflates CRA, goes in the About panel; see data_notes.md |
| 2026-11-04 | Time steps in the app are season buttons: one per season plus `all`, `wet` and `dry` | Five seasons plus three combined periods suit a small set of labeled buttons |
| 2026-11-05 | Station hover shows all-seasons totals, with infection as counts not percentages | Station sample sizes are small |
| 2026-11-05 | Station data stays fixed at all seasons and is labeled as such: tooltip heading "All seasons combined (May 2002 – Oct 2004)", "all seasons" labels on site averages and the legend, and a "Station totals don't change by season" note when another period is selected (Steps 2.6, 4.2) | Site markers change by season but stations can't (too little data per station per season). Clear labels stop users from reading station values as belonging to the selected season, while keeping the within-site detail |
| 2026-11-10 | Reference pages live in a top bar of tabs that open a large overlay over the map (Step 2.7). First tab: "About the station data"; Step 7.2 adds data sources as another tab. The station legend links to the explainer; the tooltip stays unclickable | Gives the station numbers a full plain-language explanation without crowding the tooltip or side panel, and keeps the map state intact while reading |
| 2026-11-12 | Pipeline revision: scripts rewritten as plain top-to-bottom pandas steps; findings printed instead of written to markdown reports (old reports deleted, kept in git history); metadata cross-references hardcoded; `04_coverage.py` removed; `05`/`05b` renamed `04_site_summary.py`/`04b_station_summary.py`; CSV copies of the summaries in `data-pipeline/processed/` (committed). `public/data/` files are byte-for-byte unchanged | Easier to read and explain each processing step. One-time investigations (station 200, metadata, period coverage) were done; their conclusions are kept in data_notes.md and this log |
| 2026-11-16 | Initial season controls use combined periods only: all seasons, rainy/wet, and dry | Add the requested wet/dry filtering without the individual-season and playback controls |
| 2026-11-17 | Step 4.1 rewritten: instead of a selector showing one measure at a time, site circles show two fixed measures: size = honeycreepers per count (area-proportional, fixed screen-pixel radius), color = *Culex* per CO2 trap night on the shared `CULEX_SCALE`. A checkbox shows or hides the station dots. Mosquito infection and bird malaria prevalence stay in the site popups | The overview shows the bird–mosquito pattern at a glance without switching measures. Size and color can be read separately. Honeycreepers only (not all birds) because non-native birds dominate the lowlands and would hide the pattern. Trap-night rate (not raw counts) because trapping effort differs by site. Sharing the station color scale means one color key for sites and stations |
| 2026-11-17 | Season controls moved from the map corner into the side panel's Layers section ("Site data season"), in two labeled groups: Combined seasons (All, Rainy (wet), Dry) and By season (Dry 2002, Wet 2002, Dry 2003, Wet 2003, Dry 2004). Wet seasons are named by their start year (Wet 2002 = Nov 2002 – Apr 2003); there is no Wet 2004 because the data ends Oct 2004. Labels live in `src/config/periods.js` | Keeps all controls in one place and exposes the single seasons already in `site_summary.json`. Start-year names match the data's period ids; the full months show in the popup heading and on hover |
| 2026-11-17 | Station tooltip shows only that station's values: the grey site-wide/site-average comparison lines are removed (also from the "About the station data" explainer) | A station tooltip should describe the station alone; site figures stay in the site popup |
| 2026-11-17 | Station tooltip: "All seasons combined" heading removed; labels renamed to "*Culex* caught per trap night", "Honeycreepers observed per count session", "Non-native birds observed per count session", with sample sizes in "count sessions" (explainer wording matched) | Labels say what the numbers measure, so the tooltip reads on its own |
| 2026-11-17 | Side panel regrouped: **Sites** (site buttons + Site data season) and **Stations** (the *Culex* color key with a note that it is station data, not the site as a whole). The Stations section only appears when a site is focused. The Layers section is removed until Phase 3 adds real layer controls | Keeps site controls together and station keys together, and makes clear the color key describes individual stations |
| 2026-11-18 | Merged Step 4.1 (site circles: size = honeycreepers, color = *Culex*; station checkbox) with the side-panel regrouping. **Sites**: site buttons, Site data season (all eight periods), then the site-circle key, labeled with the selected period. **Stations**: always shown, with the "Show sampling stations" checkbox; the station *Culex* key and its station-data note appear under it when a site is focused and stations are shown. No Layers section; the season buttons are no longer on the map | Keeps site controls and keys together and station controls and keys together. Circles now also change with the single seasons (e.g. Wet 2002), since they read the same period as the popup |
| 2026-11-18 | Removed the station tooltip's "Station totals don't change by season" note, the checkbox hint "(visible when zoomed in to a site)", and the site key's "CO2 traps only. Same color scale as the stations." line. Supersedes the note in the 2026-11-05 decision and Step 4.2's "Done when" item about it | Shorter tooltip and side panel; the "About the station data" page explains that station values cover all seasons |
| 2026-11-19 | Mountain profile data added outside the build steps: `05_profile.py` → `profile.json`. Line fitted through the nine site centroids (total least squares), extended to the coast (first sample at or below 0 m) and bent at the highest site toward the Mauna Loa summit, because the straight fit misses the summit by 6.1 km (bend threshold 2 km). Elevation from AWS Terrain Tiles (Terrarium, zoom 12, cached in `raw/terrain_cache/`) unless a USGS DEM is in `raw/dem/`. The line is a compromise: NAN, COO, CRA and WAI sit 6.5–12.3 km off it, and WAI fell after CRA when projected onto it (resolved: see the next row) | One shared line for a side view of the whole gradient; the sites spread ~23 km across the slope, so no single line passes close to all of them |
| 2026-11-19 | Profile sites placed by elevation: each site's `distance_km` is where the ground along the profile line first reaches its elevation, instead of its nearest point on the line. `offset_km` (distance from the real site to the line) is kept, and `profile_check.md` lists both distances | Projection put four sites 6.5–12.3 km off the line and WAI after CRA. Placing by elevation keeps the one clean line while sites appear in elevation order on the ground of the side view; the profile is already labeled schematic |
| 2026-11-19 | Mountain profile view added outside the build steps: `ProfileView` (D3 scales and shapes, rendered by React) as a collapsible strip along the bottom of the map, left of the side panel (open by default; starts collapsed below 768 px). Height exaggerated a fixed ×4 (`src/config/profile.js`): the chart keeps that ratio and fills whichever of width or height runs out first. Malaria risk bands are placeholders (high risk <900 m, episodic 900–1,500 m, refuge >1,500 m) until Step 3.3. Hovering a site in either view highlights it in both; clicking a profile site focuses it and opens its popup, like a map click. The profile line is drawn dashed on the map (toggle in the strip's header, on by default). Map popups now sit above the strip. New dependency: `d3` 7.9 (ISC licence, already planned for `FlatChart`) | A side view shows the whole elevation gradient and where each site sits in it. Fixed exaggeration keeps the slope's shape honest across screen sizes. Popups above the strip so their contents are never cut off |
| 2026-11-19 | Profile markers that would overlap are nudged sideways to keep at least `markerMinGap` (17 px, `src/config/profile.js`) between neighbours; their height (elevation) is never changed | Clustered sites (WAI/COO/CRA/PUU, CJR/SOL, MAL/NAN) were hard to tell apart; sideways is the schematic direction, so elevations stay exact |
| 2026-11-19 | Mountain profile shows and hides like the side panel: a small ▴/▾ tab centered on its top edge (same look as the side panel's toggle) replaces the header bar; collapsed, the strip slides fully away leaving only the tab. Title and "Show line on map" moved inside the open strip. Strip height 200 px | Controls that do the same job look and behave the same, and each toggle sits on the panel it controls, so it can't be hidden by closing another panel |
| 2026-11-19 | Hovering a site (on the map or in the mountain profile) enlarges it in both views (map circle +4 px with a ring, `SITE_MARKER.hoverGrow`) and dims the other eight sites and their labels; leaving restores the normal look, including a focused site's gold outline and dimming | Makes the linked site easy to find in both views at once |
| 2026-11-19 | Profile strip relabeled and tidied: title "Study Site Elevations" (not "stations", which means the sampling points elsewhere) in its own title bar above the chart, with "Show line on map" and an "i" button whose tooltip explains the dashed map line. Risk bands renamed to a parallel set, High / Moderate / Low risk (for high risk / episodic / refuge), in a boxed key titled "Avian malaria risk by elevation (approx.)". The "Height exaggerated ×4" and "Schematic…" notes were removed (the exaggeration itself is unchanged); strip 228 px tall | Clearer labels and context without clutter on the chart; the key title keeps "approx." because the band elevations are placeholders until Step 3.3 |
| 2026-11-19 | Profile now stretches to fill the strip's width and height, so the vertical exaggeration varies with screen width (about ×2.5–4) instead of a fixed ×4 (which left empty space on wide screens). (An ocean drawn before the coast was tried and removed the same day.) | Uses the whole strip with no empty space on the right |
| 2026-11-19 | Site popups open on hover instead of click: hovering a site circle on the map shows its popup (no close button) and leaving hides it. Clicking a site (on the map or in the profile) only flies to it. Supersedes "clicking a profile site opens its popup" from the profile view row | Site details are one hover away without changing the view; clicking is kept for moving the camera |
| 2026-11-19 | Focusing a site hides its own circle, label and hover ring, and shows its summary in a card at the top-left of the map (same content as the hover popup, labeled "Site as a whole" with the selected season, plus "Back to overview"). The site camera leaves room on the left for the card (`SITE_CARD` in `src/config/map.js`). Other sites stay visible, dimmed. Popup and card content share `src/components/siteSummary.js` | Overview is for comparing sites; zoomed in is for the stations, so the site circle no longer covers them while the site's summary stays visible beside them |
| 2026-11-19 | Side panel split into controls and key. Top **Sites** section holds every control (site buttons, Site data season, "Show sampling stations"). Bottom **Key** section shows only the key for the current view, with a heading naming it: "*SITE* stations · all seasons" (station color key) when zoomed in with stations shown, otherwise "Site circles · *season*" (size + color key). Replaces the separate Stations section | Controls change the map; the key explains what's on it now. Showing one matching key avoids reading the circle-size key against station dots |
| 2026-11-29 | Site circles get a third measure: a **ring** around each circle showing **honeycreeper malaria prevalence** (`honeycreeper_prevalence_pct`) for the selected season. Filled share of the ring = share of sampled honeycreepers infected, clockwise from 12 o'clock; null (fewer than 20 sampled, e.g. WAI always) = empty ring with a grey outline. Site popup and site card show honeycreeper prevalence in place of all-bird prevalence (`bird_prevalence_pct` no longer shown). Key gets a ring row (10%, 50%, 90%, too few) | Honeycreepers are the native birds the story is about. A part-filled ring reads as a percentage and stays separate from size (honeycreepers per count) and color (*Culex*). Follows the season buttons like size and color |
| 2026-11-29 | Map zoom only through the + / − buttons, home button and site buttons: scroll/trackpad, double-click, shift-drag box and touch pinch zoom turned off (drag to pan and rotate/tilt still work). "Show sampling stations" checkbox removed: station dots always show once zoomed in, and the Key shows the station key whenever a site is focused. "Show line on map" starts off. Site popup and site card no longer list the sampling point count ("45 sampling points") | Free zooming drifted into views that distort the site markers. Stations only appear zoomed in anyway, so the checkbox added little. Profile line is optional context, shown on request |
| 2026-11-29 | Hovering a site on the map (or in the profile) no longer draws a black outline around it (`site-highlight` layer removed). The hovered site still grows, with its prevalence ring, and the other sites dim | The outline crowded the prevalence ring; growth plus dimming already singles out the site |
| 2026-11-29 | Map key moved into a shaded block pinned to the bottom of the side panel, titled **MAP KEY**, separate from the controls above (which scroll on their own if they don't fit). Its contents still switch between the site-circle key and the station key | Groups the panel by task: controls change the map, the key explains it. Kept in the panel (rather than a floating legend on the map) for simplicity |
| 2026-11-29 | Site-circle key titles renamed to **Honeycreepers Per Count**, **Honeycreeper Malaria Prevalence**, ***Culex* Per Trap Night** (dropping the "Size:"/"Ring:" prefixes), each with an "i" tip (new shared `InfoTip` component) giving a plain-language explanation of the measure and how it's drawn | Readers new to the topic need to know what each measure means, not just how it's encoded |
| 2026-11-29 | Plainer measure names, used in the key, site popup and site card: **Honeycreepers Seen Per Count**, **Honeycreeper Infection Rate** (was malaria prevalence), ***Culex* Caught Per Trap Night** (popup/card label was "Mosquitoes per trap night"). Data fields unchanged | Friendlier for readers new to the topic; "prevalence" was the least familiar word. Matches the station key's "Culex caught per trap night" |
| 2026-11-29 | "About the station data" page rewritten (was a "TBD" placeholder) around three sections: **What is *Culex*?** (the mosquito, why it matters for avian malaria, and *Culex* per trap night), **Malaria in the gut vs. salivary glands** (dissection, infected vs. infectious, why the distinction matters), **Bird counts: honeycreepers and non-native birds** (8-minute count sessions, what the value and the bracketed count mean, same method for both groups), plus a worked tooltip example | Readers need plain-language context for every number in the station tooltip. Facts reused from the earlier, longer draft (in git history) and rechecked against station_summary.json |
| 2026-11-29 | New top bar tab **Data sources** (`src/content/dataSources.jsx`): both USGS datasets (authors, years, DOI links, what each file holds and how the map uses it), the terrain tiles and base map, and a short summary of how the data was prepared | Readers and graders need to see where the data comes from and how to get it. Facts taken from the dataset metadata XML, raw/README.md, raw row counts, and data_notes.md |
| 2026-11-29 | "About the station data" renamed **About the data** (tab, page title, `src/content/aboutData.jsx`). New section **Site circles: the whole site** (site values combine all 45 stations and follow the season buttons; what size, color and ring show; how the honeycreeper infection rate is measured from mist-net blood samples; what an empty ring means). An "About the data" link now sits under **both** keys (moved from StationLegend into MapKey) | The site key needed the same route to a fuller explanation as the station key, and the infection rate wasn't explained anywhere. One page covers every measure on the map |
| 2026-11-29 | **Phase 6 rewritten as a guided Story mode** in the side panel (Back / Next chapters, Story \| Explore switch) instead of a Scrollama scroll story. Steps: 6.1 story panel + `chapters.js`, 6.2 show encodings one at a time, 6.3 spotlight groups of sites, 6.4 nine core chapters (outline with data facts in the step), 6.5 optional welcome card and map callouts. The current app becomes Explore mode | Main critique: too much open exploration for readers new to the topic. Steps reuse the existing panel and shared App state instead of a new scrolling layout beside the profile strip; no new dependency. Chapters introduce one idea and one encoding at a time |
| 2026-11-30 | Step 6.1 built: **Story \| Explore** switch at the top of the side panel (opens in Story). `src/config/chapters.js` holds three placeholder chapters (overview · all seasons, PUU, overview · dry). Entering a chapter calls the existing `focusSite` and `setPeriod`; switching to Explore leaves the map as is, switching back re-enters the chapter you left. ←/→ change chapters in Story mode (ignored in text fields, on the map canvas and on the panel resize handle); Escape-to-overview only applies in Explore mode | Escape would undo a chapter's view mid-story; arrows on the focused map keep panning it |
| 2026-11-30 | Step 6.2 built: chapters take optional `encodings` (any of `size`, `color`, `ring`; default all three, `[]` = plain circles with a "Study site" key entry). Size off = every circle at `SITE_NEUTRAL.radius` (9 px, rings and labels follow); color off = `SITE_NEUTRAL.fill` (#d9d9d9), no-data sites still outline only; ring off hides the ring layer. Key shows only the rows that are on. Explore always shows all three. Placeholder chapter 1 now uses `['color']` | Lets the story introduce one measure at a time. Color fades (MapLibre's paint transition); size and rings switch instantly |
| 2026-11-30 | Step 6.3 built: chapters take optional `highlight` (site codes; others dim on the map, labels, rings and profile strip; hover still wins), `showProfileLine` (true/false for that chapter; the reader's checkbox setting is kept underneath and comes back after; using the checkbox mid-chapter overrides the chapter until the next one) and `stations` (false hides the station dots; there is no reader toggle since it was removed, so the default is on). Placeholder chapter 3 spotlights MAL/NAN/BRY with the line on | One spotlight rule (hover → chapter highlight → focused site) shared by map and profile strip |
| 2026-11-30 | Step 6.4 built: nine draft chapters in `src/config/chapters.jsx` (renamed from `.js` so titles and text can use JSX, e.g. italic *Culex*), 62–81 words each, numbers rechecked against `public/data/`. Settings as in the step table, plus: chapter 3 spotlights MAL/WAI/COO/PUU (the sites its text compares), chapter 8 is one dry-season chapter spotlighting PUU (not two chapters), chapter 1–2 use plain circles. The Woodworth et al. 2005 point is left out of chapter 7 (noted in a code comment) until checked; chapter 7 uses BRY's 8.5 honeycreepers per count at 88% infection instead. The profile strip can't be forced open by a chapter (it's open by default on desktop) | Keeps the chapter count at nine and every claim backed by the project's own data |
| 2026-11-30 | Step 6.5 built. (a) `WelcomeCard` over the map on first load: "Start the story" (Story, chapter 1) or "Explore on my own" (Explore mode); the choice is kept in `sessionStorage` so it shows once per visit, and a later reload opens in the chosen mode. (b) Chapters take optional `callouts: [{ site, text }]`, drawn as MapLibre HTML markers (label box + leader line, ignore the pointer); used in chapters 3 (PUU, MAL), 6 (BRY, SOL) and 7 (CJR). (c) In Explore mode each site-key "i" tip ends with "See it in the story: chapter N, title →" (size → ch. 7, ring → ch. 6, color → ch. 3). `InfoTip` now closes 200 ms after the pointer leaves and stays open while focus is inside, so the link can be reached; clicking inside closes it | Callout text uses only figures already in the chapter text |
| 2026-11-30 | Map callout labels removed from chapters 3, 6 and 7 at the team's request; chapters keep only their site highlighting. The `callouts` field and its map code stay available but unused | Labels drew attention away from the other highlighted sites and made the spotlight look inconsistent |
| 2026-12-01 | Honeycreeper photos added outside the build steps. New `06_site_species.py` → `site_species.json` (species recorded per site: seen/heard in counts or caught in nets, May 2002 – Oct 2004; 2–6 species per site, 6 in total). Site hover popup gets a second column, "Honeycreepers recorded here", with a photo, name and "N seen" per species ("rare here" under 10 detections); the site card shows the same grid below its stats (hover a photo for counts, nets and photo credit). Popup now opens above or below the site (and leans left/right) depending on where there is room above the profile strip. Story chapters take optional `images`: chapter 3 (*Meet Culex*) shows a *Culex quinquefasciatus* photo; chapter 5 (*Infected vs. infectious*) shows a Hawaiʻi ʻAmakihi with acute malaria and an ʻApapane blood smear with parasites. Photos are Wikimedia Commons files (public domain or CC BY / BY-SA), resized and stored in `public/images/`; credits, licenses and sources live in `src/config/images.jsx` and are listed in a new **Photo credits** section of Data sources. A graphic necropsy photo was available but left out | Puts faces to the birds the story is about. Species list is all seasons because it describes the site, not a season. Photos live in the repo (no hotlinking), so the app stays self-contained |
| 2026-12-01 | Honeycreeper photos removed from the site hover popup; it keeps the species names and counts ("N seen", "rare here") as a text list below the site stats (one line per species, single column, popup 260 px wide; the two-column layout was dropped to make the popup narrower). Photos show only in the site card, after clicking a site and zooming in | Keeps the hover popup light and quick to read; the photos reward choosing a site |
| 2026-12-01 | Site popup, site card and site key list measures in the order honeycreeper infection rate, honeycreepers seen per count, *Culex* caught per trap night, mosquito infection (salivary glands); key rows ring, size, color. (Re-applied: an earlier edit with this order was missing from the committed files) | Leads with the birds the story is about; key and popup read in the same order |
| 2026-12-01 | **Compact site hover popup**: site, name and elevation on one header line; season; one row per measure (short label left, value right, **no sample sizes**; missing values show "— too few" / "— no data" in grey italics, never 0); honeycreeper species list kept for now; "Click the site for details →" hint. Sample sizes stay in the site card. The popup is measured before it opens and placed above or below the site, whichever has more room, or **beside** it when neither fits, so it stays inside the visible map | The old popup (about 20 lines) covered other sites or ran off screen. The species list may move to the site card only, after the team sees this version |
| 2026-12-01 | Honeycreeper species list removed from the site hover popup; species (with photos) are shown only in the site card, which the popup's "Click the site for details" hint points to. The popup's species text-list helper and styles were removed | Keeps the hover popup short (about 8 lines) so it fits beside any site |
| 2026-12-01 | Site card species: sorted by detections (most first), each with an **abundance bar** under its photo showing its share of all honeycreeper detections at that site, and caption "N seen · X%" ("<1%" for tiny shares). The "rare here" label and its cutoff (`RARE_BELOW` = 10 detections) were removed | A bar shows how common or rare each species is at a glance, without an arbitrary cutoff that means different things at different sites |
| 2026-12-01 | Site card species: the per-photo abundance bars are replaced by **one stacked bar** under the photos ("Share of honeycreepers seen here"), one segment per species sized by its detections (minimum 3 px so tiny shares stay visible). Each species has a fixed color (`src/config/speciesColors.js`), shown as a strip under its photo. Hovering or focusing a photo or a segment highlights that species in both and dims the others. Photos stay sorted most common first | Chosen over a pie/donut: fits the narrow card and keeps shares under 1% visible. One bar shows how the species add up to the whole |
| 2026-12-01 | Zoomed-in site info split into **two cards in a left column**: the site card (season measures only, follows the season buttons) on top, and a new **"Honeycreepers recorded here · All seasons"** card (`SpeciesCard`: photos and share bar) below, collapsible from its header. The site card's "station dots show all seasons" note was removed (the map key already labels stations "all seasons"). The column fills the space above the profile strip; when both don't fit, the species card's body scrolls | The site card mixed season-filtered measures with all-seasons species, which looked like the species followed the season buttons. Each card now has one time rule, stated in its title |
| 2026-12-01 | When a zoomed-in site's species card would need to scroll, the **Study Site Elevations strip minimizes by default** to make room; the reader can reopen it with its tab. Going back to the overview reopens it, unless the reader used the strip's toggle in between. Each new site is checked again (a site whose species fit leaves the strip as it is) | Gives the zoomed-in site overview the space first; the strip is one click away |
| 2026-12-01 | Chapters take optional `emphasizeBands`; chapter 2 ("The mountain is the story") uses it. In the Study Site Elevations strip it: opens the strip if minimized, pulses the risk bands twice (no animation with reduced motion), draws dashed edges between bands and writes each band's name in it (between BRY and WAI, where no sites sit), outlines the key, and fades the ground, ticks, sites and end labels | Draws the eye to the bands exactly when the text mentions them |
| 2026-12-01 | Chapter 3 ("Meet *Culex*") highlights WAI, COO, PUU, CJR and SOL (MAL no longer highlighted) | Matches the sites the chapter's text discusses |
| 2026-12-01 | New chapter 8 of 10, **"A refuge up close"** (after "Where the birds survive"): flies to SOL and walks through its two left-column cards, using SOL's numbers (4.8% honeycreeper infection, about 11.4 per count, almost no *Culex* in 2,549 trap nights, six species tied with CJR). New chapter field `emphasizeCards`: numbered badges 1 and 2 on the site card and species card (matching badges in the chapter text), a staggered glow (site card, then species card; none with reduced motion), species card forced open, profile strip minimized and restored afterwards | Shows readers what the cards are for, as evidence for the refuge idea rather than an interface tour |
| 2026-12-01 | Chapters can have **steps** (`steps: [{ card, text }]`): the chapter's `text` shows first, each Next reveals the next step's paragraph (earlier ones fade) before moving on; Back reverses, and going back into a stepped chapter lands on its last step; arrow keys follow the same order; progress reads "Chapter 8 of 10 · Step 1 of 2". Chapter 8 ("A refuge up close") now has two steps: step 1 highlights the site card, step 2 the species card. The current card gets a thick outline, flashes three times and its badge pulses, while the other card fades; the current paragraph is highlighted in matching blue and flashes in. No animation with reduced motion | A stronger link between the story text and the card it describes, one card at a time |
| 2026-12-01 | Chapter 9 ("Seasons shift the picture") now plays in **two steps that switch the season**: step 1 dry (PUU 2.9, WAI 1.8, COO 1.3 *Culex* per trap night), step 2 rainy (PUU 0.7, WAI 0.4, COO 0.5). Circles show color only, with WAI, COO and PUU highlighted. Steps can now set their own `period`; when they do, a **"Now showing: season" banner** pops in at the top of the map at each switch (no animation with reduced motion), and each step's paragraph starts with a matching season chip | The text described a dry vs. rainy difference that readers never saw on the map |
| 2026-12-01 | Site hover popup labels now use the site key's wording: Honeycreeper Infection Rate, Honeycreepers Seen Per Count, *Culex* Caught Per Trap Night (italic *Culex*), plus Mosquito Infection (Salivary Glands). Popup widened from 250 to 300 px so each label fits on one line | Same words in the popup and the key, so readers can match them |
| 2026-12-01 | Site card measure labels now match the key and hover popup (Honeycreeper Infection Rate, Honeycreepers Seen Per Count, *Culex* Caught Per Trap Night, Mosquito Infection (Salivary Glands)). Species card bar title reworded to "Proportion of honeycreepers seen here". Profile strip key title changed to "Avian Malaria Risk by Elevation" (the "(approx.)" note dropped; the bands are still placeholders until Step 3.3) | Consistent wording across the map; clearer titles |
| 2026-12-01 | Species card headings capitalized: "Honeycreepers Recorded Here" and "Proportion of Honeycreepers Seen Here" | Match the title-case labels used in the key, popup and site card |
| 2026-12-03 | Mosquito infection label renamed from "Mosquito Infection (Salivary Glands)" to "Mosquitoes That Can Infect Birds" (site hover popup and site card; shortened from "Percentage of Mosquitoes That Can Infect Birds" so it fits on one line, the value already shows %). Still the salivary-gland rate | Says what the number means without needing to know the gut vs. salivary distinction |
| 2026-12-03 | Step 7.3 done ahead of 7.1–7.2: GitHub Pages via a GitHub Actions workflow (`.github/workflows/deploy.yml`) on every push to `main` (plus manual "Run workflow"). Vite `base` is `/ICS-684/` for builds only (dev stays at `/`). Live link https://shaelyn-l.github.io/ICS-684/ in README.md. The user enables Pages (Source: GitHub Actions) and commits/pushes | Free public link, as planned in the stack table; rebuilding on push means teammates never deploy by hand |
| | Malaria zone temperature source: _(Step 3.3)_ | |
| | Refuge area figures: _(Step 3.3)_ | |
