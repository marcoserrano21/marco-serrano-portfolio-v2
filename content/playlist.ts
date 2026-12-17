export type Track = {
  id: string;
  title: string;
  artist: string;
  bpm: number;
  spotify: string;
  cover: string;
  /** Same-origin file under public/music/ or a direct HTTPS iTunes preview stream. */
  src: string;
};

export const playlist: Track[] = [
  {
    id: "1ShRHPAiiIrh0arZbSFmx1",
    title: "Heavy",
    artist: "The Marías",
    bpm: 86,
    spotify: "https://open.spotify.com/track/1ShRHPAiiIrh0arZbSFmx1",
    cover: "https://cdn-images.dzcdn.net/images/cover/0f7025ada49d026bb96aa45fe6ef8460/500x500-000000-80-0-0.jpg",
    src: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/61/ad/89/61ad892b-2d80-2652-02bd-e0e4a9180998/mzaf_4328386032369668096.plus.aac.p.m4a",
  },
  {
    id: "2TAKt1x0k9AltDJm31GhEu",
    title: "Bleed",
    artist: "Malcolm Todd & Omar Apollo",
    bpm: 118,
    spotify: "https://open.spotify.com/track/2TAKt1x0k9AltDJm31GhEu",
    cover: "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/93/68/85/9368851d-cc58-b883-5c2a-d08e8826b145/196872917871.jpg/500x500bb.jpg",
    src: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/39/2c/95/392c95e9-cfdf-a8cf-1a5e-34130e9bfe59/mzaf_12543840666542474928.plus.aac.p.m4a",
  },
  {
    id: "3sXsbaZlsTv2iJiEntsgM5",
    title: "PLAYA",
    artist: "A$AP Rocky",
    bpm: 102,
    spotify: "https://open.spotify.com/track/3sXsbaZlsTv2iJiEntsgM5",
    cover: "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/58/99/f1/5899f1b4-674b-3033-9e12-14348a9de396/196873986029.jpg/500x500bb.jpg",
    src: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/4b/12/57/4b12570a-ef58-0b37-cc63-a326407b85e2/mzaf_4978261343489835892.plus.aac.p.m4a",
  },
  {
    id: "2aL4lMGhWdPpyPL6COPou7",
    title: "Soft Spot",
    artist: "keshi",
    bpm: 94,
    spotify: "https://open.spotify.com/track/2aL4lMGhWdPpyPL6COPou7",
    cover: "https://cdn-images.dzcdn.net/images/cover/2f5f0c3357f08e1f6f50f85375fd4209/500x500-000000-80-0-0.jpg",
    src: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/83/53/9f/83539ff7-58d9-a02e-f9ca-bf339afeb7b0/mzaf_10894226152521713869.plus.aac.p.m4a",
  },
  {
    id: "7lAK3oHbfEnvUQWosrMMpR",
    title: "YOSEMITE",
    artist: "Travis Scott",
    bpm: 128,
    spotify: "https://open.spotify.com/track/7lAK3oHbfEnvUQWosrMMpR",
    cover: "https://cdn-images.dzcdn.net/images/cover/75bfbbb2e58d5bc3d701416a3744aa7f/500x500-000000-80-0-0.jpg",
    src: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/9c/01/e4/9c01e4d1-08eb-2988-717b-89216a6491f9/mzaf_1401007185924005358.plus.aac.p.m4a",
  },
];
