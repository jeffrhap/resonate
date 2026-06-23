export type Platform = "soundcloud" | "spotify" | "youtube";

export const platformLabel: Record<Platform, string> = {
  soundcloud: "SOUNDCLOUD",
  spotify: "SPOTIFY",
  youtube: "YOUTUBE",
};

export const platformTextClass: Record<Platform, string> = {
  soundcloud: "text-soundcloud",
  spotify: "text-spotify",
  youtube: "text-youtube",
};

export const platformBgClass: Record<Platform, string> = {
  soundcloud: "bg-soundcloud",
  spotify: "bg-spotify",
  youtube: "bg-youtube",
};

// ---------------------------------------------------------------- Home

export const coverStory = {
  kicker: "COVER STORY — TONIGHT'S ROTATION",
  titleLines: ["MIDNIGHT", "FREQUENCIES"] as const,
  curator: "DEVON CARTER",
  platform: "soundcloud" as Platform,
  description:
    "A slow-burning two-hour descent into deep dub techno, recorded live from a rooftop after midnight.",
  stat: "2,418 PLAYS · 02:14:07",
  cover: "/images/generated-1781016359338.png",
  stamp: "SOUNDCLOUD / LIVESET",
};

export type RotationEntry = {
  index: string;
  title: string;
  cover: string;
  curator: string;
  platform: Platform;
  count: string;
  duration: string;
  quote: string;
  time: string;
  reactions: number;
};

export const rotationEntries: RotationEntry[] = [
  {
    index: "01",
    title: "WAREHOUSE TAPES VOL. 3",
    cover: "/images/generated-1781017293939.png",
    curator: "DEVON CARTER",
    platform: "soundcloud",
    count: "24 TRACKS",
    duration: "1H42M",
    quote: "“Raw basement energy start to finish — do not skip track nine.”",
    time: "2H AGO",
    reactions: 12,
  },
  {
    index: "02",
    title: "SUNDAY MORNING SLOWBURN",
    cover: "/images/generated-1781017292075.png",
    curator: "MAYA OKONKWO",
    platform: "spotify",
    count: "18 TRACKS",
    duration: "1H08M",
    quote: "“Coffee, fog, and the quiet kind of soul that fixes a week.”",
    time: "5H AGO",
    reactions: 8,
  },
  {
    index: "03",
    title: "BOILER ROOM — LATE SET",
    cover:
      "https://images.unsplash.com/photo-1435686858161-59da32dfd4b4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400",
    curator: "ELLIOT VANCE",
    platform: "youtube",
    count: "LIVE",
    duration: "2H15M",
    quote: "“Filmed on my phone but the low end still rattles the room.”",
    time: "7H AGO",
    reactions: 31,
  },
  {
    index: "04",
    title: "NEON DISTRICT MIX",
    cover: "/images/generated-1781017294397.png",
    curator: "PRIYA NAIR",
    platform: "soundcloud",
    count: "31 TRACKS",
    duration: "2H03M",
    quote: "“Night-drive fuel — italo, dark disco, and a little menace.”",
    time: "YESTERDAY",
    reactions: 19,
  },
  {
    index: "05",
    title: "BASEMENT JAZZ REWORKS",
    cover:
      "https://images.unsplash.com/photo-1664241612811-8614147ffa10?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400",
    curator: "THEO MARSH",
    platform: "spotify",
    count: "14 TRACKS",
    duration: "52M",
    quote: "“Spliced old vinyl with new drums. Headphones strongly advised.”",
    time: "2D AGO",
    reactions: 5,
  },
];

export type OnAirFriend = {
  name: string;
  meta: string;
  listeners: string;
  color: string;
};

export const dispatchOnAir: OnAirFriend[] = [
  { name: "Maya", meta: "SOUNDCLOUD · DUB ROOM", listeners: "412", color: "#7c5cff" },
  { name: "Devon", meta: "SOUNDCLOUD · LIVE SET", listeners: "2.4K", color: "#ff8a3d" },
  { name: "Priya", meta: "YOUTUBE · TINY DESK", listeners: "188", color: "#2dd4bf" },
];

export const pullQuote = {
  quote:
    "“The transition at the 32-minute mark genuinely made me gasp. Turn it all the way up.”",
  attribution: "— DEVON CARTER, ON ‘MIDNIGHT FREQUENCIES’",
};

export type CrateDispatchItem = {
  title: string;
  meta: string;
  duration: string;
  spineColor: string;
};

export const dispatchCrate: CrateDispatchItem[] = [
  {
    title: "Warehouse Sessions Vol.4",
    meta: "SOUNDCLOUD · 22 TRK",
    duration: "1H58",
    spineColor: "#ff5500",
  },
  {
    title: "Sunday Morning Soul",
    meta: "SPOTIFY · 18 TRK",
    duration: "1H04",
    spineColor: "#1db954",
  },
  {
    title: "Dekmantel ’24 Set",
    meta: "YOUTUBE · LIVE",
    duration: "2H11",
    spineColor: "#ff0033",
  },
  {
    title: "Blue Note Reworks",
    meta: "SPOTIFY · 14 TRK",
    duration: "52M",
    spineColor: "#7c5cff",
  },
];

// ---------------------------------------------------------------- Discover

export type CuratedPick = {
  title: string;
  cover: string;
  curator: string;
  platform: Platform;
  detail: string;
  stamp?: string;
};

export const curatedPicks: CuratedPick[] = [
  {
    title: "NEON CATHEDRAL",
    cover: "/images/generated-1781017695646.png",
    curator: "MAYA OKONKWO",
    platform: "spotify",
    detail: "18 TRACKS",
    stamp: "SPOTIFY / MIX",
  },
  {
    title: "CONCRETE BLOOM",
    cover:
      "https://images.unsplash.com/photo-1642178225043-f299072af862?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080",
    curator: "DEVON CARTER",
    platform: "soundcloud",
    detail: "2H 04M",
  },
  {
    title: "GLASS HOURS",
    cover:
      "https://images.unsplash.com/photo-1474899310722-cb9b0f84bb91?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080",
    curator: "PRIYA NAIR",
    platform: "youtube",
    detail: "TINY DESK",
  },
];

export type Mood = {
  word: string;
  mixes: string;
  variant: "accent" | "surface";
};

export const moods: Mood[] = [
  { word: "LATE NIGHT", mixes: "142 MIXES", variant: "accent" },
  { word: "FOCUS", mixes: "98 MIXES", variant: "surface" },
  { word: "EUPHORIC", mixes: "76 MIXES", variant: "accent" },
  { word: "RAINY DAY", mixes: "61 MIXES", variant: "surface" },
];

export type ChartEntry = {
  index: string;
  title: string;
  cover: string;
  curator: string;
  platform: Platform;
  plays: string;
};

export const chartEntries: ChartEntry[] = [
  {
    index: "01",
    title: "DAWN PATROL",
    cover:
      "https://images.unsplash.com/photo-1570783192797-43327c1742ec?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400",
    curator: "KAI MENDES",
    platform: "spotify",
    plays: "412K",
  },
  {
    index: "02",
    title: "STATIC GARDEN",
    cover:
      "https://images.unsplash.com/photo-1773872850447-8977a9d07928?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400",
    curator: "NORA HALE",
    platform: "soundcloud",
    plays: "388K",
  },
  {
    index: "03",
    title: "VELVET CIRCUIT",
    cover:
      "https://images.unsplash.com/photo-1710283012985-eabb28110a35?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400",
    curator: "LEO FERRARI",
    platform: "youtube",
    plays: "351K",
  },
  {
    index: "04",
    title: "PAPER MOON",
    cover:
      "https://images.unsplash.com/photo-1598945949393-577ff175e4df?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400",
    curator: "AISHA REED",
    platform: "spotify",
    plays: "299K",
  },
  {
    index: "05",
    title: "IRON LUNG",
    cover:
      "https://images.unsplash.com/photo-1759310348050-e64fead4f21a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400",
    curator: "THEO VANCE",
    platform: "soundcloud",
    plays: "276K",
  },
];

// ---------------------------------------------------------------- Friends

export type LiveFriend = {
  name: string;
  initial: string;
  color: string;
  platform: Platform;
  playing: string;
};

export const friendsOnAir: LiveFriend[] = [
  {
    name: "Maya Okonkwo",
    initial: "M",
    color: "#7c5cff",
    platform: "spotify",
    playing: "DEEP FOCUS FLOW",
  },
  {
    name: "Devon Carter",
    initial: "D",
    color: "#ff5500",
    platform: "soundcloud",
    playing: "WAREHOUSE 4AM",
  },
  {
    name: "Priya Nair",
    initial: "P",
    color: "#ff0033",
    platform: "youtube",
    playing: "TINY DESK LIVE",
  },
  {
    name: "Kai Tanaka",
    initial: "K",
    color: "#00c2a8",
    platform: "spotify",
    playing: "DUB TECHNO NIGHTS",
  },
];

export type DirectoryEntry = {
  name: string;
  initial: string;
  color: string;
  taste: string;
  shared: string;
  following: boolean;
  match: string;
};

export const directory: DirectoryEntry[] = [
  {
    name: "Nora Åkerlund",
    initial: "N",
    color: "#ff5500",
    taste: "TOP: DUB TECHNO · AMBIENT · SOUL",
    shared: "SHARED 14 MIXES · 22 MUTUAL",
    following: true,
    match: "94%",
  },
  {
    name: "Maya Okonkwo",
    initial: "M",
    color: "#7c5cff",
    taste: "TOP: LO-FI · JAZZ · NEO-SOUL",
    shared: "SHARED 21 MIXES · 18 MUTUAL",
    following: true,
    match: "96%",
  },
  {
    name: "Leo Vásquez",
    initial: "L",
    color: "#ffb02e",
    taste: "TOP: AFROBEAT · BROKEN BEAT · DUB",
    shared: "SHARED 5 MIXES · 12 MUTUAL",
    following: false,
    match: "81%",
  },
  {
    name: "Devon Carter",
    initial: "D",
    color: "#1db954",
    taste: "TOP: HOUSE · DISCO · FUNK",
    shared: "SHARED 9 MIXES · 31 MUTUAL",
    following: true,
    match: "88%",
  },
  {
    name: "Priya Nair",
    initial: "P",
    color: "#ff0033",
    taste: "TOP: AMBIENT · MODERN CLASSICAL",
    shared: "SHARED 11 MIXES · 9 MUTUAL",
    following: false,
    match: "90%",
  },
  {
    name: "Kai Tanaka",
    initial: "K",
    color: "#00c2a8",
    taste: "TOP: TECHNO · ELECTRO · IDM",
    shared: "SHARED 7 MIXES · 27 MUTUAL",
    following: true,
    match: "85%",
  },
];

// ---------------------------------------------------------------- The Crate

export type Collection = {
  name: string;
  tracks: string;
  spineColor: string;
  platforms: Platform[];
};

export const collections: Collection[] = [
  {
    name: "NIGHT DRIVES",
    tracks: "22 TRACKS",
    spineColor: "#ff4d6d",
    platforms: ["spotify", "soundcloud", "youtube"],
  },
  {
    name: "SUNDAY SOUL",
    tracks: "18 TRACKS",
    spineColor: "#1db954",
    platforms: ["spotify", "youtube"],
  },
  {
    name: "WAREHOUSE",
    tracks: "31 TRACKS",
    spineColor: "#ff5500",
    platforms: ["soundcloud", "youtube"],
  },
  {
    name: "DEEP FOCUS",
    tracks: "26 TRACKS",
    spineColor: "#7c5cff",
    platforms: ["spotify"],
  },
];

export type SavedItem = {
  title: string;
  cover: string;
  curator: string;
  platform: Platform;
  count: string;
  duration: string;
  savedAgo: string;
  stamp: string;
  stampRotation: number;
};

export const recentlySaved: SavedItem[] = [
  {
    title: "MIDNIGHT IN TOKYO",
    cover: "/images/generated-1781017742186.png",
    curator: "MAYA OKADA",
    platform: "spotify",
    count: "24 TRACKS",
    duration: "1H 38M",
    savedAgo: "SAVED 2D AGO",
    stamp: "SPOTIFY / MIX",
    stampRotation: -7,
  },
  {
    title: "WAREHOUSE 4AM",
    cover: "/images/generated-1781017742123.png",
    curator: "KAI BERGER",
    platform: "soundcloud",
    count: "LIVESET",
    duration: "2H 12M",
    savedAgo: "SAVED 4D AGO",
    stamp: "SOUNDCLOUD / LIVE",
    stampRotation: 5,
  },
  {
    title: "TINY DESK / FLOATING POINTS",
    cover:
      "https://images.unsplash.com/photo-1652805405520-f2384832796d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080",
    curator: "NPR MUSIC",
    platform: "youtube",
    count: "1 SET",
    duration: "47M",
    savedAgo: "SAVED 1W AGO",
    stamp: "YOUTUBE / SET",
    stampRotation: -5,
  },
  {
    title: "SUNSET ROOFTOP",
    cover: "/images/generated-1781017745172.png",
    curator: "LEO MARTÍN",
    platform: "soundcloud",
    count: "LIVESET",
    duration: "1H 54M",
    savedAgo: "SAVED 3D AGO",
    stamp: "SOUNDCLOUD / LIVE",
    stampRotation: 6,
  },
  {
    title: "DEEP FOCUS FLOW",
    cover: "/images/generated-1781017743508.png",
    curator: "NORA HASSAN",
    platform: "spotify",
    count: "56 TRACKS",
    duration: "3H 20M",
    savedAgo: "SAVED 5D AGO",
    stamp: "SPOTIFY / MIX",
    stampRotation: -6,
  },
  {
    title: "ESSENTIAL MIX 2024",
    cover:
      "https://images.unsplash.com/photo-1517343155053-3bc076e687b9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080",
    curator: "DEVON REED",
    platform: "youtube",
    count: "1 MIX",
    duration: "1H 59M",
    savedAgo: "SAVED 1W AGO",
    stamp: "YOUTUBE / SET",
    stampRotation: 7,
  },
];

// ---------------------------------------------------------------- Session

export const session = {
  kicker: "● ON AIR — LISTENING ROOM",
  titleLines: ["MIDNIGHT", "FREQUENCIES"] as const,
  platform: "soundcloud" as Platform,
  platformTag: "SOUNDCLOUD LIVESET",
  host: "· HOSTED BY DEVON CARTER · STARTED 23M AGO",
  cover: "/images/generated-1781017765811.png",
  stamp: "SOUNDCLOUD / LIVE",
  nowPlaying: {
    track: "Drexciya — Andreaen Sand Dunes (Resonate Edit)",
    elapsed: "01:12:40",
    total: "02:14:07",
  },
  listeners: "2,418 IN THE ROOM",
};

export type SessionTrack = {
  position: string;
  title: string;
  artist: string;
  duration: string;
  current?: boolean;
};

export const tracklist: SessionTrack[] = [
  { position: "01", title: "Submersible Machines", artist: "GERALD DONALD", duration: "05:42" },
  { position: "►", title: "Andreaen Sand Dunes", artist: "DREXCIYA", duration: "06:12", current: true },
  { position: "03", title: "Aqua Worship", artist: "LEROSA", duration: "07:05" },
  { position: "04", title: "Dead Sea", artist: "VATICAN SHADOW", duration: "05:28" },
  { position: "05", title: "Half-Speed Dub", artist: "DEEPCHORD", duration: "08:11" },
  { position: "06", title: "Last Train Home", artist: "SKEE MASK", duration: "07:30" },
];

export type ChatMessage = {
  name: string;
  initial: string;
  color: string;
  message: string;
};

export const chatMessages: ChatMessage[] = [
  { name: "MAYA", initial: "M", color: "#7c5cff", message: "this transition is genuinely unreal 🔊" },
  { name: "THEO", initial: "T", color: "#2dd4bf", message: "someone ID track 2 immediately" },
  { name: "PRIYA", initial: "P", color: "#f472b6", message: "tuned in from tokyo — good morning floor" },
  { name: "LEO", initial: "L", color: "#ff8a3d", message: "turning it ALL the way up rn" },
];

export const listenerStack = [
  { initial: "A", color: "#7c5cff" },
  { initial: "B", color: "#2dd4bf" },
  { initial: "C", color: "#f472b6" },
  { initial: "D", color: "#ff8a3d" },
  { initial: "E", color: "#38bdf8" },
];

// Waveform bar heights lifted from the design (played, then upcoming)
export const waveformPlayed = [
  6, 32, 37, 24, 16, 22, 29, 19, 20, 42, 40, 22, 11, 15, 19, 6, 32, 42, 37, 15,
  9, 6, 9, 17, 39, 42, 29, 8, 20, 14, 11, 24, 41, 40, 17, 21, 29, 21, 16, 26,
  38, 30, 9, 34, 36, 23, 16, 23, 29, 17,
];

export const waveformUpcoming = [
  23, 42, 38, 20, 11, 16, 19, 9, 35, 42, 35, 12, 10, 7, 8, 20, 41, 42, 26, 11,
  20, 13, 12, 26, 42, 39, 14, 23, 29, 20, 16, 28, 38, 27, 13, 35, 35, 21, 16,
  24, 29, 14,
];

// EQ bar heights for live "On Air" rows
export const eqBars = [11, 16, 7, 13];

// ---------------------------------------------------------------- Overlays

export const currentUser = {
  name: "Jordan Vale",
  handle: "@jordanvale",
  initial: "J",
  inviteLink: "resonate.fm/j/jordanvale",
};

export type FriendRequest = {
  name: string;
  initial: string;
  color: string;
  meta: string;
  /** Longer meta line used by the Friends page REQUESTS section. */
  requestMeta?: string;
};

export const friendRequests: FriendRequest[] = [
  {
    name: "Iris Calloway",
    initial: "I",
    color: "#7c5cff",
    meta: "8 MUTUAL FRIENDS · DJ SETS",
    requestMeta: "WANTS TO FOLLOW YOU · 8 MUTUAL · TOP: DUB TECHNO · GARAGE",
  },
  {
    name: "Dex Marlowe",
    initial: "D",
    color: "#ff8a3d",
    meta: "3 MUTUAL FRIENDS · VIA INVITE LINK",
    requestMeta: "WANTS TO FOLLOW YOU · 3 MUTUAL · VIA INVITE LINK",
  },
];

export const suggestedFriends: FriendRequest[] = [
  {
    name: "Sasha Lim",
    initial: "S",
    color: "#35c98c",
    meta: "12 MUTUAL · TOP: HOUSE · DISCO",
  },
  {
    name: "Rio Tanaka",
    initial: "R",
    color: "#1db954",
    meta: "5 MUTUAL · TOP: CITY POP · FUNK",
  },
];

// Spine-color palette for new playlists — hues drawn from the app's existing
// accent/platform/user colors, ordered around the wheel.
export const coverSwatches = [
  "#ff4d6d", // accent pink-red
  "#ff5500", // red-orange
  "#ff8a3d", // orange
  "#ffb02e", // amber
  "#35c98c", // green
  "#1db954", // deep green
  "#00c2a8", // teal
  "#2dd4bf", // aqua
  "#38bdf8", // sky
  "#7c5cff", // violet
  "#a78bfa", // lavender
  "#f472b6", // magenta
];

export type ShareFriend = {
  name: string;
  handle: string;
  initial: string;
  color: string;
  selected: boolean;
};

export const shareFriends: ShareFriend[] = [
  { name: "Maya Okonkwo", handle: "@maya", initial: "M", color: "#7c5cff", selected: true },
  { name: "Priya Nair", handle: "@priya", initial: "P", color: "#ff0033", selected: true },
  { name: "Kai Tanaka", handle: "@kaitanaka", initial: "K", color: "#00c2a8", selected: false },
  { name: "Nora Åkerlund", handle: "@nora", initial: "N", color: "#ff5500", selected: false },
  { name: "Leo Vásquez", handle: "@leo", initial: "L", color: "#ffb02e", selected: false },
];

export const shareSubject = {
  title: "Midnight Frequencies",
  artist: "Devon Carter",
  platform: "soundcloud" as Platform,
  link: "resonate.fm/s/midnight-frequencies",
};

// ---------------------------------------------------------------- Playlist

export type PlaylistTrack = {
  title: string;
  artist: string;
  addedBy: string;
  platform: Platform;
  duration: string;
  url: string;
  artworkUrl: string;
};

// Real livesets for testing — titles/artists/durations as reported by each
// platform's oEmbed. Source URLs in comments for the eventual DB seed.
export const playlistDetail = {
  name: "Festival Livesets",
  description:
    "Full sets from the big rooms — Tomorrowland, Creamfields, Subcultuur, HÖR. Mixed YouTube and SoundCloud.",
  owner: "Jordan",
  ownerInitial: "J",
  trackCount: "4 TRACKS",
  duration: "4H 53M",
  cover: "/images/generated-1781017294397.png",
  platforms: ["soundcloud", "youtube"] as Platform[],
};

export const playlistTracks: PlaylistTrack[] = [
  { title: "100% BURNR SET @ SUBCULTUUR FESTIVAL 2026", artist: "BURNR", addedBy: "Devon", platform: "soundcloud", duration: "1:28:59", url: "https://soundcloud.com/burnrmusic/100-burnr-liveset-subcultuur", artworkUrl: "https://i1.sndcdn.com/artworks-cuMv5TxOcFoFu07y-0IUGNw-t500x500.jpg" },
  { title: "Charlotte de Witte | Tomorrowland Winter 2026", artist: "Tomorrowland", addedBy: "Maya", platform: "youtube", duration: "1:00:19", url: "https://www.youtube.com/watch?v=Wp2ZDKoU_-4", artworkUrl: "https://i.ytimg.com/vi/Wp2ZDKoU_-4/hqdefault.jpg" },
  { title: "KELLAR｜HÖR Berlin 2025", artist: "KELLAR", addedBy: "Kai", platform: "soundcloud", duration: "54:26", url: "https://soundcloud.com/kellarmusic/kellar-hor-berlin-2025", artworkUrl: "https://i1.sndcdn.com/artworks-hBVQz5TsXvyaSagH-pJDDsA-t500x500.jpg" },
  { title: "Dom Dolla Live @ Creamfields Steel Yard, 2025", artist: "Dom Dolla", addedBy: "Jordan", platform: "youtube", duration: "1:29:59", url: "https://www.youtube.com/watch?v=NblVVOwQRqw", artworkUrl: "https://i.ytimg.com/vi/NblVVOwQRqw/hqdefault.jpg" },
];

// ---------------------------------------------------------------- Profiles

export type ProfilePlaylist = {
  name: string;
  tracks: string;
  cover: string;
  platforms: Platform[];
};

export const profileYou = {
  name: "Jordan Vale",
  handle: "@jordan",
  initial: "J",
  bio: "Crate-digger. Night drives & dub techno.",
  platforms: ["spotify", "soundcloud", "youtube"] as Platform[],
  stats: [
    ["1,284", "FOLLOWERS"],
    ["312", "FOLLOWING"],
    ["18", "PLAYLISTS"],
  ] as const,
  playlists: [
    {
      name: "Night Drives",
      tracks: "24 TRACKS",
      cover: "/images/generated-1781017294397.png",
      platforms: ["spotify", "soundcloud", "youtube"],
    },
    {
      name: "Sunday Soul",
      tracks: "18 TRACKS",
      cover: "/images/generated-1781017292075.png",
      platforms: ["spotify", "youtube"],
    },
    {
      name: "Warehouse",
      tracks: "31 TRACKS",
      cover: "/images/generated-1781017293939.png",
      platforms: ["soundcloud", "youtube"],
    },
    {
      name: "Deep Focus",
      tracks: "12 TRACKS",
      cover: "/images/generated-1781017743508.png",
      platforms: ["spotify"],
    },
  ] satisfies ProfilePlaylist[],
};

export type FriendPlaylist = {
  word: string;
  tracks: string;
  color: string;
};

export const profileFriend = {
  name: "DEVON CARTER",
  handle: "@devon",
  initial: "D",
  bio: "Warehouse sets & late-night dub. Berlin.",
  onAir: true,
  platforms: ["spotify", "soundcloud", "youtube"] as Platform[],
  stats: [
    ["1,204", "FOLLOWERS"],
    ["318", "FOLLOWING"],
    ["27", "PLAYLISTS"],
  ] as const,
  playlists: [
    { word: "WAREHOUSE", tracks: "42 TRACKS", color: "#ff5500" },
    { word: "IRON HOURS", tracks: "28 TRACKS", color: "#7c5cff" },
    { word: "DUB CAPSULE", tracks: "19 TRACKS", color: "#1db954" },
    { word: "NIGHT SHIFT", tracks: "33 TRACKS", color: "#ff4d6d" },
  ] satisfies FriendPlaylist[],
};

// ---------------------------------------------------------------- Search

export const searchSuggestions = ["Late Night", "Focus", "Euphoric"];

export const searchResults = {
  query: "midnight",
  total: "42 RESULTS",
  topResult: {
    kicker: "LIVESET",
    title: "MIDNIGHT FREQUENCIES",
    credit: "DEVON CARTER · SOUNDCLOUD · 312 LISTENING",
    platform: "soundcloud" as Platform,
    cover: "/images/generated-1781016359338.png",
    stamp: "SOUNDCLOUD / LIVESET",
  },
  playlists: [
    {
      name: "MIDNIGHT CITY",
      tracks: "68 TRACKS",
      cover: "/images/generated-1781017742186.png",
      platforms: ["spotify", "soundcloud"],
    },
    {
      name: "AFTER MIDNIGHT",
      tracks: "41 TRACKS",
      cover: "/images/generated-1781017742123.png",
      platforms: ["soundcloud"],
    },
    {
      name: "MIDNIGHT DRIVE",
      tracks: "94 TRACKS",
      cover: "/images/generated-1781017745172.png",
      platforms: ["spotify", "youtube", "soundcloud"],
    },
    {
      name: "PAST MIDNIGHT",
      tracks: "27 TRACKS",
      cover: "/images/generated-1781017743508.png",
      platforms: ["youtube", "spotify"],
    },
  ] satisfies ProfilePlaylist[],
  people: [
    { name: "DJ MIDNIGHT", handle: "@midnight.dj", initial: "D", color: "#ff4d6d", following: false },
    { name: "Luna Vance", handle: "@lunav", initial: "L", color: "#7c5cff", following: true },
    { name: "Nox Reyes", handle: "@noxreyes", initial: "N", color: "#2dd4bf", following: false },
    { name: "Mira Kane", handle: "@mirakane", initial: "M", color: "#ff8a3d", following: false },
  ],
  tracks: [
    { title: "MIDNIGHT SUN", artist: "NORA HALE", platform: "spotify" as Platform, duration: "3:42" },
    { title: "MIDNIGHT IN TOKYO", artist: "KAI MENDES", platform: "soundcloud" as Platform, duration: "5:18" },
    { title: "MIDNIGHT BLUE", artist: "AISHA REED", platform: "youtube" as Platform, duration: "4:06" },
    { title: "CHASING MIDNIGHT", artist: "THEO VANCE", platform: "spotify" as Platform, duration: "3:29" },
  ],
};

// ---------------------------------------------------------------- Notifications

export type Notification = {
  id: string;
  initial: string;
  color: string;
  actor: string;
  message: string;
  live?: boolean;
  system?: boolean;
  time: string;
  unread: boolean;
  group: "TODAY" | "THIS WEEK";
  kind: "live" | "shares" | "follows";
  action: { label: string; href?: string };
};

export const notifications: Notification[] = [
  {
    id: "devon-live",
    initial: "D",
    color: "#ff4d6d",
    actor: "Devon Carter",
    message: "is live — Warehouse 4AM",
    live: true,
    time: "12 min ago",
    unread: true,
    group: "TODAY",
    kind: "live",
    action: { label: "TUNE IN", href: "/session" },
  },
  {
    id: "maya-share",
    initial: "M",
    color: "#7c5cff",
    actor: "Maya Okonkwo",
    message: "shared Neon Cathedral with you",
    time: "38 min ago",
    unread: true,
    group: "TODAY",
    kind: "shares",
    action: { label: "LISTEN", href: "/playlist" },
  },
  {
    id: "priya-follow",
    initial: "P",
    color: "#35c98c",
    actor: "Priya Nair",
    message: "started following you",
    time: "1 hr ago",
    unread: true,
    group: "TODAY",
    kind: "follows",
    action: { label: "FOLLOW BACK" },
  },
  {
    id: "kai-added",
    initial: "K",
    color: "#ff8a3d",
    actor: "Kai",
    message: "added 3 tracks to Night Drives",
    time: "2 days ago",
    unread: false,
    group: "THIS WEEK",
    kind: "shares",
    action: { label: "VIEW", href: "/playlist" },
  },
  {
    id: "digest",
    initial: "R",
    color: "#15161e",
    actor: "Your weekly Rotation digest",
    message: "is ready",
    system: true,
    time: "4 days ago",
    unread: false,
    group: "THIS WEEK",
    kind: "shares",
    action: { label: "OPEN", href: "/" },
  },
];

// ---------------------------------------------------------------- Connected accounts

export type ConnectedAccount = {
  platform: Platform;
  name: string;
  description: string;
  account?: string;
  synced?: string;
  connected: boolean;
};

export const connectedAccounts: ConnectedAccount[] = [
  {
    platform: "spotify",
    name: "Spotify",
    description: "Playlists, albums & your liked songs",
    account: "@jordan",
    synced: "2m ago",
    connected: true,
  },
  {
    platform: "soundcloud",
    name: "SoundCloud",
    description: "Livesets, mixes & reposts",
    account: "@jordan.v",
    synced: "1h ago",
    connected: true,
  },
  {
    platform: "youtube",
    name: "YouTube",
    description: "Music videos & DJ mixes",
    connected: false,
  },
];

export type ImportablePlaylist = {
  name: string;
  meta: string;
  color: string;
  selected: boolean;
};

export const importablePlaylists: ImportablePlaylist[] = [
  { name: "Roadtrip 2024", meta: "102 tracks · updated 2d ago", color: "#1db954", selected: true },
  { name: "Gym Phonk", meta: "41 tracks · updated 1w ago", color: "#7c5cff", selected: true },
  { name: "Indie Sunday", meta: "78 tracks · updated 3w ago", color: "#ff8a3d", selected: true },
  { name: "Liked Songs", meta: "1,204 tracks · syncs automatically", color: "#15161e", selected: false },
];

// ---------------------------------------------------------------- Session · Host

export type QueueTrack = {
  title: string;
  artist: string;
  addedBy: string;
  platform: Platform;
  duration: string;
};

export const hostSession = {
  elapsed: "0:42:18",
  listening: "24",
  titleLines: ["NIGHT", "DRIVES"] as const,
  credit: "MULTI-PLATFORM SESSION",
  creditRest: "· HOSTED BY YOU · STARTED 42M AGO · 18 TRACKS QUEUED",
  cover: "/images/generated-1781017294397.png",
  stamp: "SPOTIFY / NOW PLAYING",
  nowPlaying: {
    track: "Kavinsky — Nightcall",
    platform: "spotify" as Platform,
    elapsed: "03:24",
    total: "04:18",
  },
  listenersLabel: "24 IN THE ROOM",
};

export const hostQueue: QueueTrack[] = [
  { title: "A Walk", artist: "TYCHO", addedBy: "MAYA", platform: "spotify", duration: "05:55" },
  { title: "Kerala", artist: "BONOBO", addedBy: "THEO", platform: "soundcloud", duration: "05:14" },
  { title: "Sun Models", artist: "ODESZA", addedBy: "PRIYA", platform: "youtube", duration: "03:22" },
  { title: "Open Eye Signal", artist: "JON HOPKINS", addedBy: "LEO", platform: "spotify", duration: "07:48" },
  { title: "Roygbiv", artist: "BOARDS OF CANADA", addedBy: "NINA", platform: "soundcloud", duration: "02:31" },
  { title: "Awake", artist: "TYCHO", addedBy: "OMAR", platform: "youtube", duration: "04:36" },
];

const listenerColors = ["#7c5cff", "#2dd4bf", "#f472b6", "#ff8a3d", "#38bdf8", "#35c98c"];

export const hostListeners = "AMTPLNOKSJREDCBGH"
  .split("")
  .map((initial, i) => ({ initial, color: listenerColors[i % listenerColors.length] }));

export const hostChat: ChatMessage[] = [
  { name: "MAYA", initial: "M", color: "#7c5cff", message: "this transition is genuinely unreal 🔊" },
  { name: "THEO", initial: "T", color: "#2dd4bf", message: "can we get the Bonobo track bumped up?" },
  { name: "PRIYA", initial: "P", color: "#f472b6", message: "tuned in from tokyo — good morning floor" },
  { name: "LEO", initial: "L", color: "#ff8a3d", message: "night drives playlist never misses" },
  { name: "NINA", initial: "N", color: "#38bdf8", message: "added Roygbiv to the queue, hope that's ok!" },
];
