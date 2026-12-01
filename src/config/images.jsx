// Photos used in the app: one per honeycreeper species (site popup and site card)
// and the story chapter figures. Files live in public/images/; each entry keeps
// its credit, license and source page, which the Data sources page lists.
// All are from Wikimedia Commons, resized to 500–640 px wide. To swap a photo,
// replace the file and update its credit here.

const BASE = `${import.meta.env.BASE_URL}images/`

export const LICENSE_URLS = {
  'CC BY 2.0': 'https://creativecommons.org/licenses/by/2.0/',
  'CC BY-SA 2.0': 'https://creativecommons.org/licenses/by-sa/2.0/',
  'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/',
  'CC BY-SA 4.0': 'https://creativecommons.org/licenses/by-sa/4.0/',
  'Public domain': null,
}

// Keyed by canonical species code (species_lookup.csv / site_species.json).
// Names come from site_species.json; these entries only describe the photo.
export const SPECIES_PHOTOS = {
  APAP: {
    src: `${BASE}species/APAP.jpg`,
    credit: 'Maui Forest Bird Recovery Project',
    license: 'CC BY-SA 4.0',
    source: 'https://commons.wikimedia.org/wiki/File:Pezzillo_Hosmer_%CA%BBApapane-2.jpg',
  },
  HAAM: {
    src: `${BASE}species/HAAM.jpg`,
    credit: 'Bettina Arrigoni',
    license: 'CC BY 2.0',
    source: 'https://commons.wikimedia.org/wiki/File:Hawaii_Amakihi_(Chlorodrepanis_virens)_Palilia_Discovery_Trail,_Mauna_Kea,_Big_Island,_HI.jpg',
  },
  IIWI: {
    src: `${BASE}species/IIWI.jpg`,
    credit: 'HarmonyonPlanetEarth',
    license: 'CC BY 2.0',
    source: 'https://commons.wikimedia.org/wiki/File:Vestiaria_coccinea_-Hawaii_-adult-8_(3).jpg',
  },
  HAAK: {
    src: `${BASE}species/HAAK.jpg`,
    credit: 'Dominic Sherony',
    license: 'CC BY-SA 2.0',
    source: 'https://commons.wikimedia.org/wiki/File:Hawaii_Akepa_(Loxops_coccineus)_(26439273436).jpg',
  },
  HCRE: {
    src: `${BASE}species/HCRE.jpg`,
    credit: 'Carter T. Atkinson, USGS',
    license: 'Public domain',
    source: 'https://commons.wikimedia.org/wiki/File:Oreomystis_mana_usgs.jpg',
  },
  AKIP: {
    src: `${BASE}species/AKIP.jpg`,
    credit: 'avocat (iNaturalist)',
    license: 'CC BY 4.0',
    source: 'https://commons.wikimedia.org/wiki/File:Hemignathus_wilsoni_-_avocat_-_746859408.jpeg',
  },
}

// Story chapter figures (used in chapters.jsx). alt describes the picture;
// caption is shown under it.
export const STORY_IMAGES = {
  culex: {
    src: `${BASE}story/culex-quinquefasciatus.jpg`,
    alt: 'A Culex quinquefasciatus mosquito, its abdomen swollen red with blood, feeding on skin.',
    caption: <>A female <i>Culex quinquefasciatus</i> taking a blood meal.</>,
    title: 'Culex quinquefasciatus mosquito',
    credit: 'James Gathany, CDC',
    license: 'Public domain',
    source: 'https://commons.wikimedia.org/wiki/File:Culexquinquefasciatus.png',
  },
  amakihiMalaria: {
    src: `${BASE}story/amakihi-acute-malaria.png`,
    alt: 'A Hawaiʻi ʻAmakihi sitting fluffed up and hunched on a hand, sick with acute malaria.',
    caption: 'A Hawaiʻi ʻAmakihi with acute malaria. Sick birds sit still and stop feeding.',
    title: 'Hawaiʻi ʻAmakihi with acute malaria',
    credit: 'Carter T. Atkinson, USGS',
    license: 'Public domain',
    source: 'https://commons.wikimedia.org/wiki/File:Hawai%CA%BBi_%CA%BBamakihi_with_acute_malaria.png',
  },
  apapaneSmear: {
    src: `${BASE}story/apapane-blood-smear.png`,
    alt: 'Microscope view of red blood cells from an ʻApapane; red arrows point to purple-stained malaria parasites inside two cells.',
    caption: 'Malaria parasites (red arrows) inside an ʻApapane’s red blood cells.',
    title: 'Blood smear from an ʻApapane infected with Plasmodium relictum',
    credit: 'Carter T. Atkinson, USGS',
    license: 'Public domain',
    source: 'https://commons.wikimedia.org/wiki/File:Blood_smear_from_an_%E2%80%98apapane_infected_with_Plasmodium_relictum.png',
  },
}
