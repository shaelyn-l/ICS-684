"""Honeycreeper species recorded at each site.

Builds public/data/site_species.json (one record per site, listing every
honeycreeper species recorded there, as in the Data contract in PLAN.md) and the
same data as processed/site_species.csv (one row per site + species), then prints
the checks. The app uses it to show bird photos in the site popup and site card.

A species counts as recorded at a site if it was detected in the bird counts or
caught in the mist nets (blood sample file) during the five full seasons,
May 2002 – Oct 2004, the same window and rules as 04_site_summary.py:

  - bird counts: station 200 dropped (see data_notes.md), NOBI is not a species
  - mist nets: each bird once (band number + species; each "NB" row is its own bird)
  - species codes merged with species_lookup.csv (e.g. AKIA -> AKIP)

Rerunning overwrites the outputs. Raw data is not changed.
Run from anywhere:  python data-pipeline/scripts/06_site_species.py
"""

import json
from pathlib import Path

import pandas as pd

# file locations, built from where this script lives so it runs from any folder
PIPELINE = Path(__file__).resolve().parent.parent
ROOT = PIPELINE.parent
BIO = PIPELINE / "raw" / "biocomplexity_2001_2004"
BLOOD_CSV = PIPELINE / "raw" / "bird_malaria_2001_2005" / "Banding Diagnostics Data Final_revised.csv"
LOOKUP = PIPELINE / "species_lookup.csv"
SITES_GEOJSON = ROOT / "public" / "data" / "sites.geojson"
OUTPUT = ROOT / "public" / "data" / "site_species.json"
OUTPUT_CSV = PIPELINE / "processed" / "site_species.csv"

pd.set_option("display.width", 250)
pd.set_option("display.max_columns", None)

# same window and count stations as 04_site_summary.py (see data_notes.md)
START = pd.Timestamp("2002-05-01")
END = pd.Timestamp("2004-10-31")
BIRD_COUNT_STATIONS = [100, 300, 500, 700, 900]


# ===========================================================================
# 1. Honeycreeper species from the species lookup (Step 1.3)
# ===========================================================================
df_lookup = pd.read_csv(LOOKUP, keep_default_na=False)
canonical = dict(zip(df_lookup["code"], df_lookup["canonical_code"]))
species = df_lookup[df_lookup["canonical_code"] != ""].drop_duplicates("canonical_code")
honeycreepers = species[species["honeycreeper"] == "true"].set_index("canonical_code")
print("Honeycreeper species in the lookup:", ", ".join(honeycreepers.index))


# ===========================================================================
# 2. Load both bird files, keep May 2002 – Oct 2004 and honeycreepers only
# ===========================================================================
df_counts = pd.read_csv(BIO / "Biocomplexity_bird count data.csv", keep_default_na=False)
df_counts["when"] = pd.to_datetime(df_counts["obsvdate"], format="%m/%d/%Y")
df_counts = df_counts[df_counts["when"].between(START, END)]
df_counts = df_counts[df_counts["station"].isin(BIRD_COUNT_STATIONS)].copy()
df_counts["species"] = df_counts["alphacode"].map(canonical)
df_counts = df_counts[df_counts["species"].isin(honeycreepers.index)]

df_blood = pd.read_csv(BLOOD_CSV, keep_default_na=False)
df_blood["when"] = pd.to_datetime(df_blood["DATE"], format="%m/%d/%Y")
df_blood = df_blood[df_blood["when"].between(START, END)].copy()
df_blood = df_blood.rename(columns={"LOCATION": "site"})
df_blood["species"] = df_blood["SPECIES"].map(canonical)
df_blood = df_blood[df_blood["species"].isin(honeycreepers.index)]
# a bird is its band number; unbanded ("NB") rows can't be matched, so each gets its own id
df_blood["bird"] = df_blood["BANDNUMBER"].where(df_blood["BANDNUMBER"] != "NB",
                                                "NB-" + df_blood.index.astype(str))


# ===========================================================================
# 3. Per site and species: detections in counts, birds caught in nets
# ===========================================================================
detections = df_counts.groupby(["site", "species"]).size().rename("count_detections")
netted = df_blood.groupby(["site", "species"])["bird"].nunique().rename("netted_n")
table = pd.concat([detections, netted], axis=1).fillna(0).astype(int).reset_index()

print("\nDetections in bird counts (rows = site):")
print(table.pivot(index="site", columns="species", values="count_detections").fillna(0).astype(int))
print("\nBirds caught in mist nets (rows = site):")
print(table.pivot(index="site", columns="species", values="netted_n").fillna(0).astype(int))


# ===========================================================================
# 4. Write the outputs: sites low to high, species most-detected first
# ===========================================================================
site_features = json.loads(SITES_GEOJSON.read_text(encoding="utf-8"))["features"]
site_features = sorted(site_features, key=lambda f: f["properties"]["elevation_m"])
sites = [f["properties"]["site"] for f in site_features]

records = []
csv_rows = []
for site in sites:
    rows = table[table["site"] == site].sort_values(
        ["count_detections", "netted_n", "species"], ascending=[False, False, True])
    site_species = []
    for _, row in rows.iterrows():
        info = honeycreepers.loc[row["species"]]
        entry = {
            "code": row["species"],
            "common_name": info["common_name"],
            "scientific_name": info["scientific_name"],
            "count_detections": int(row["count_detections"]),
            "netted_n": int(row["netted_n"]),
        }
        site_species.append(entry)
        csv_rows.append({"site": site, **entry})
    records.append({"site": site, "species": site_species})

OUTPUT.write_text(json.dumps(records, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
OUTPUT_CSV.parent.mkdir(exist_ok=True)
pd.DataFrame(csv_rows).to_csv(OUTPUT_CSV, index=False)
print(f"\nWrote {OUTPUT.relative_to(ROOT)} and {OUTPUT_CSV.relative_to(ROOT)}")


# ===========================================================================
# 5. Checks
# ===========================================================================
# every site from sites.geojson has a record; no site in the bird files is unknown
assert set(table["site"]) <= set(sites), f"unknown sites: {set(table['site']) - set(sites)}"
assert len(records) == len(sites)
# every listed species was actually recorded (no all-zero rows)
assert ((table["count_detections"] > 0) | (table["netted_n"] > 0)).all()
# detections per site match the honeycreeper detections behind site_summary.json
# (honeycreepers_per_count x bird_counts_n for the "all" period, within rounding)
summary = json.loads((ROOT / "public" / "data" / "site_summary.json").read_text(encoding="utf-8"))
for row in summary:
    if row["period"] != "all" or row["honeycreepers_per_count"] is None:
        continue
    expected = row["honeycreepers_per_count"] * row["bird_counts_n"]
    got = table.loc[table["site"] == row["site"], "count_detections"].sum()
    assert abs(got - expected) <= row["bird_counts_n"] * 0.005 + 0.5, (row["site"], got, expected)
print("Checks passed: all sites present, no empty rows, detections match site_summary.json")

print("\nSpecies per site:")
for record in records:
    names = [f"{s['code']} ({s['count_detections']}/{s['netted_n']})" for s in record["species"]]
    print(f"  {record['site']}: {len(names)} species: {', '.join(names)}")
