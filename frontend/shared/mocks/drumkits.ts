import type { DrumkitAdmin } from "../types/drumkit";

function paid(
  id: number,
  title: string,
  type: string,
  price: number,
  about: string,
): DrumkitAdmin {
  return {
    id,
    title,
    type,
    about,
    image: `/storage/drumkits/covers/kit-${String(id).padStart(2, "0")}.svg`,
    sample: `/storage/drumkits/samples/kit-${String(id).padStart(2, "0")}.wav`,
    price,
    dprice: `$${price}`,
    isFree: false,
    drumlink: `/storage/drumkits/zips/kit-${String(id).padStart(2, "0")}.zip`,
  };
}

function free(
  id: number,
  title: string,
  type: string,
  about: string,
): DrumkitAdmin {
  return {
    id,
    title,
    type,
    about,
    image: `/storage/drumkits/covers/kit-${String(id).padStart(2, "0")}.svg`,
    sample: `/storage/drumkits/samples/kit-${String(id).padStart(2, "0")}.wav`,
    price: 0,
    dprice: "FREE",
    isFree: true,
    drumlink: `/storage/drumkits/zips/kit-${String(id).padStart(2, "0")}.zip`,
  };
}

/** Newest first. IDs 1-10 are paid, 11-14 are free. */
export const drumkits: DrumkitAdmin[] = [
  paid(
    1,
    "Trap Essentials",
    "Trap",
    29.99,
    "Hard-hitting 808s, crisp hats and dark melodic loops. Built for modern trap, drill and club records.",
  ),
  paid(
    2,
    "Afrobeat Collection",
    "Afrobeat",
    24.99,
    "Live percussion, warm keys and bouncing basslines. A full toolkit for Afrobeat and amapiano sessions.",
  ),
  paid(
    3,
    "Drill Kit Vol. 1",
    "Drill",
    19.99,
    "Sliding 808s, UK-style drums and moody sample chops. Everything you need for a drill arrangement.",
  ),
  paid(
    4,
    "R&B Smooth",
    "R&B",
    22.99,
    "Silky keys, soft drums and layered textures. Designed for slow jams and late-night writing sessions.",
  ),
  paid(
    5,
    "Lo-Fi Dreams",
    "Lo-Fi",
    14.99,
    "Dusty drums, vinyl noise and mellow chords. Perfect for study beats, boom bap and chillhop.",
  ),
  paid(
    6,
    "House Foundations",
    "House",
    34.99,
    "Four-on-the-floor drums, deep basses and classic house stabs. A complete starting point for house tracks.",
  ),
  paid(
    7,
    "Trap Essentials Vol. 2",
    "Trap",
    29.99,
    "The sequel pack: new 808s, harder snares and brighter melodic loops. More headroom for heavy records.",
  ),
  paid(
    8,
    "Afrobeat Collection Vol. 2",
    "Afrobeat",
    24.99,
    "More percussion, more grooves and more energy. A second round of Afrobeat sounds for full productions.",
  ),
  paid(
    9,
    "Drill Kit Vol. 2",
    "Drill",
    19.99,
    "Darker slides, sharper hats and aggressive drum patterns. Built for the next wave of drill records.",
  ),
  paid(
    10,
    "Studio Starter",
    "House",
    9.99,
    "A compact kit with the core house sounds: kick, clap, hats, bass and two melodic loops.",
  ),
  free(
    11,
    "Free Trap Sampler",
    "Trap",
    "A small taste of the Trap Essentials packs. Five 808s, five hats and two melodic loops.",
  ),
  free(
    12,
    "Free Afrobeat Sampler",
    "Afrobeat",
    "A free selection of percussion, shakers and melodic loops from the Afrobeat Collection.",
  ),
  free(
    13,
    "Free Drill Sampler",
    "Drill",
    "Sliding 808s and UK drum one-shots. A free starting point for drill producers.",
  ),
  free(
    14,
    "Free Lo-Fi Sampler",
    "Lo-Fi",
    "Dusty drums, warm keys and vinyl noise. A free pack for chillhop and study beats.",
  ),
];
