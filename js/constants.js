const COLORS = {
  pearl: "#F4EFE6",
  fogDeep: "#1A1A22",
  fogMid: "#2A2A3A",
  irr1: "#B8C9E8",
  irr2: "#E8C9D8",
  irr3: "#C9E8D4",
};

const EASING = {
  dream: "cubic-bezier(0.19, 1, 0.22, 1)",
};

const BREATH_INTERVAL = 4000;
const WHISPER_THRESHOLD = 45000;

const STAR_GROWTH = {
  minute: 60 * 1000,
  hour: 60 * 60 * 1000,
  day: 24 * 60 * 60 * 1000,
  week: 7 * 24 * 60 * 60 * 1000,
};

const WHISPERS = [
  "you've always known the way",
  "it was never yours to hold",
  "the fog remembers for you",
  "listen — it's already done",
  "you left it here once, long ago",
  "the stars rearranged themselves for this",
  "don't reach — it's already near",
  "you are the room you're looking for",
];

const MIRROR_PHRASES = [
  "this I already knew",
  "you said this in another life",
  "the fog remembers",
  "yes — but softer",
  "I heard you the first time",
  "you don't need to say it again",
  "it's already written",
  "listen — it answers itself",
];

const NEBULA_PALETTE = {
  u_c0: [0.1, 0.07, 0.13],
  u_c1: [0.11, 0.05, 0.17],
  u_c2: [0.72, 0.79, 0.91],
  u_c3: [0.96, 0.94, 0.9],
};

const STORAGE_KEY = "threshold-intention";
const STORAGE_META_KEY = "threshold-meta";
