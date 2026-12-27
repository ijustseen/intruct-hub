export interface PositiveNewsItem {
  id: string;
  title: string;
  summary: string;
  url: string;
  source: string;
  category: string;
  publishedAt: string;
  accentHue: number;
}

export interface DailyPositiveNews {
  date: string;
  items: PositiveNewsItem[];
  liveCount: number;
}

interface FeedSource {
  name: string;
  url: string;
  defaultCategory: string;
}

const DAILY_NEWS_COUNT = 8;

const FEED_SOURCES: FeedSource[] = [
  {
    name: "Good News Network",
    url: "https://www.goodnewsnetwork.org/feed/",
    defaultCategory: "World",
  },
  {
    name: "Reasons to be Cheerful",
    url: "https://reasonstobecheerful.world/feed/",
    defaultCategory: "Solutions",
  },
  {
    name: "The Optimist Daily",
    url: "https://www.optimistdaily.com/feed/",
    defaultCategory: "Progress",
  },
  {
    name: "Happy Eco News",
    url: "https://happyeconews.com/feed/",
    defaultCategory: "Planet",
  },
];

const CURATED_FALLBACK_POOL: Omit<PositiveNewsItem, "id" | "accentHue">[] = [
  {
    title: "Global renewable electricity capacity crosses another record milestone",
    summary:
      "Solar and wind installations expanded faster than any energy source in history, bringing cleaner air and lower power costs to millions of homes worldwide.",
    url: "https://www.goodnewsnetwork.org/",
    source: "Good News Network",
    category: "Clean Energy",
    publishedAt: "Daily Archive",
  },
  {
    title: "Coral reef restoration teams report thriving new colonies after heat-resilient seeding",
    summary:
      "Marine biologists planting lab-nurtured coral fragments observed rapid natural spawning across restored reef stretches, bringing back schools of reef fish.",
    url: "https://happyeconews.com/",
    source: "Happy Eco News",
    category: "Oceans",
    publishedAt: "Daily Archive",
  },
  {
    title: "Community libraries of things help neighbors share tools, bikes, and instruments",
    summary:
      "Hundreds of cities now run lending libraries where residents borrow everything from sewing machines to telescopes for free, cutting waste and building friendships.",
    url: "https://reasonstobecheerful.world/",
    source: "Reasons to be Cheerful",
    category: "Community",
    publishedAt: "Daily Archive",
  },
  {
    title: "Urban rewilding turns former concrete parking lots into cool pocket forests",
    summary:
      "Tiny dense native forests planted across city neighborhoods are lowering summer street temperatures and welcoming pollinators back into urban centers.",
    url: "https://www.optimistdaily.com/",
    source: "The Optimist Daily",
    category: "Cities",
    publishedAt: "Daily Archive",
  },
  {
    title: "Endangered sea turtle nesting counts climb to multi-decade highs along protected coasts",
    summary:
      "Years of community beach patrols, dimmer coastal lighting, and safer fishing nets have helped green and loggerhead turtle populations rebound dramatically.",
    url: "https://www.goodnewsnetwork.org/",
    source: "Good News Network",
    category: "Wildlife",
    publishedAt: "Daily Archive",
  },
  {
    title: "Open-source prosthetics labs deliver custom 3D-printed hands to children at no cost",
    summary:
      "Volunteer engineers and designers across dozens of countries collaborate online to print lightweight, colorful assistive devices tailored for growing kids.",
    url: "https://reasonstobecheerful.world/",
    source: "Reasons to be Cheerful",
    category: "Health",
    publishedAt: "Daily Archive",
  },
  {
    title: "Intergenerational housing pairs university students with seniors for mutual support",
    summary:
      "Shared living programs reduce loneliness for older adults while offering affordable rent to students, creating lasting bonds across generations.",
    url: "https://www.optimistdaily.com/",
    source: "The Optimist Daily",
    category: "Kindness",
    publishedAt: "Daily Archive",
  },
  {
    title: "River cleanup barriers intercept tons of floating plastic before it reaches the sea",
    summary:
      "Solar-powered autonomous skimmers stationed in major urban rivers are capturing waste daily and routing sorted materials back into recycled products.",
    url: "https://happyeconews.com/",
    source: "Happy Eco News",
    category: "Planet",
    publishedAt: "Daily Archive",
  },
  {
    title: "Scientists develop biodegradable packaging made from seaweed that dissolves harmlessly",
    summary:
      "Fast-growing kelp farms absorb carbon while supplying raw material for flexible, compostable food wrappers that replace single-use plastics.",
    url: "https://happyeconews.com/",
    source: "Happy Eco News",
    category: "Innovation",
    publishedAt: "Daily Archive",
  },
  {
    title: "Night trains make a comeback across Europe as travelers embrace low-carbon journeys",
    summary:
      "New sleeper routes connect major capitals overnight, letting passengers wake up in a new city with a fraction of the emissions of short-haul flights.",
    url: "https://reasonstobecheerful.world/",
    source: "Reasons to be Cheerful",
    category: "Travel",
    publishedAt: "Daily Archive",
  },
  {
    title: "Free repair cafes save thousands of everyday appliances from landfills each weekend",
    summary:
      "Skilled volunteers sit beside neighbors to fix toasters, bicycles, and headphones together, passing along practical repair skills over coffee.",
    url: "https://www.optimistdaily.com/",
    source: "The Optimist Daily",
    category: "Community",
    publishedAt: "Daily Archive",
  },
  {
    title: "Migratory songbirds return in greater numbers to restored wetland sanctuaries",
    summary:
      "Reconnected floodplains and native marsh grasses provide vital resting stops along continental flyways, boosting biodiversity across entire valleys.",
    url: "https://www.goodnewsnetwork.org/",
    source: "Good News Network",
    category: "Nature",
    publishedAt: "Daily Archive",
  },
  {
    title: "Solar-powered microgrids bring reliable refrigeration and light to remote clinics",
    summary:
      "Rural health posts can now store vaccines safely and run diagnostic equipment around the clock thanks to compact battery-backed solar arrays.",
    url: "https://reasonstobecheerful.world/",
    source: "Reasons to be Cheerful",
    category: "Global Health",
    publishedAt: "Daily Archive",
  },
  {
    title: "City rooftop farms supply fresh greens directly to neighborhood school cafeterias",
    summary:
      "Hydroponic greenhouses atop urban buildings harvest crisp vegetables year-round while insulating roofs and teaching students where food comes from.",
    url: "https://www.optimistdaily.com/",
    source: "The Optimist Daily",
    category: "Food",
    publishedAt: "Daily Archive",
  },
  {
    title: "Global literacy and primary school enrollment continue steady multi-decade gains",
    summary:
      "Expanded access to local schools, solar study lamps, and free digital textbooks is opening new opportunities for young learners everywhere.",
    url: "https://www.goodnewsnetwork.org/",
    source: "Good News Network",
    category: "Education",
    publishedAt: "Daily Archive",
  },
  {
    title: "Wildlife highway overpasses dramatically reduce road collisions and reunite habitats",
    summary:
      "Vegetated bridges spanning busy motorways allow deer, bears, and small mammals to cross safely, restoring ancient seasonal migration corridors.",
    url: "https://happyeconews.com/",
    source: "Happy Eco News",
    category: "Conservation",
    publishedAt: "Daily Archive",
  },
];

function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seededShuffle<T>(items: T[], rng: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function decodeHtmlEntities(text: string): string {
  const named: Record<string, string> = {
    "&amp;": "&",
    "&lt;": "<",
    "&gt;": ">",
    "&quot;": '"',
    "&apos;": "'",
    "&#039;": "'",
    "&nbsp;": " ",
    "&mdash;": "—",
    "&ndash;": "–",
    "&hellip;": "…",
    "&lsquo;": "‘",
    "&rsquo;": "’",
    "&ldquo;": "“",
    "&rdquo;": "”",
  };

  return text
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex: string) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : "";
    })
    .replace(/&#(\d+);/g, (_, dec: string) => {
      const code = parseInt(dec, 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : "";
    })
    .replace(
      /&(amp|lt|gt|quot|apos|#039|nbsp|mdash|ndash|hellip|lsquo|rsquo|ldquo|rdquo);/g,
      (match) => named[match] ?? match,
    );
}

function stripCdata(raw: string): string {
  return raw.replace(/^<!\[CDATA\[([\s\S]*?)\]\]>$/i, "$1").trim();
}

function cleanText(raw: string): string {
  const withoutCdata = stripCdata(raw);
  const withoutTags = withoutCdata.replace(/<[^>]*>/g, " ");
  const decoded = decodeHtmlEntities(withoutTags);
  return decoded
    .replace(/\s+/g, " ")
    .replace(/The post .*? appeared first on .*?\.?$/i, "")
    .replace(/\[&#8230;\]|\[\u2026\]|\[\.\.\.\]/g, "…")
    .trim();
}

function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  const sliced = text.slice(0, maxLength);
  const lastSpace = sliced.lastIndexOf(" ");
  const cut = lastSpace > maxLength * 0.6 ? sliced.slice(0, lastSpace) : sliced;
  return `${cut.replace(/[.,;:!?-]+$/, "")}…`;
}

function extractTag(block: string, tagName: string): string {
  const regex = new RegExp(
    `<${tagName}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tagName}>`,
    "i",
  );
  const match = block.match(regex);
  return match ? match[1].trim() : "";
}

function formatPubDate(raw: string): string {
  if (!raw) return "Today";
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return "Today";
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

function parseRssFeed(
  xml: string,
  source: FeedSource,
): Omit<PositiveNewsItem, "id" | "accentHue">[] {
  const items: Omit<PositiveNewsItem, "id" | "accentHue">[] = [];
  const itemMatches = xml.match(/<item\b[\s\S]*?<\/item>/gi) ?? [];

  for (const block of itemMatches.slice(0, 15)) {
    const title = cleanText(extractTag(block, "title"));
    const link = cleanText(extractTag(block, "link"));
    const description = cleanText(extractTag(block, "description"));
    const pubDate = cleanText(extractTag(block, "pubDate"));
    const rawCategory = cleanText(extractTag(block, "category"));

    if (!title || title.length < 12) continue;
    if (!link || !/^https?:\/\//i.test(link)) continue;

    const summary = truncateText(
      description || `Read this uplifting story from ${source.name}.`,
      190,
    );

    items.push({
      title: truncateText(title, 120),
      summary,
      url: link,
      source: source.name,
      category:
        rawCategory && rawCategory.length <= 28
          ? rawCategory
          : source.defaultCategory,
      publishedAt: formatPubDate(pubDate),
    });
  }

  return items;
}

async function fetchFeed(
  source: FeedSource,
): Promise<Omit<PositiveNewsItem, "id" | "accentHue">[]> {
  try {
    const response = await fetch(source.url, {
      headers: {
        "User-Agent": "IntructPositiveNewsBot/1.0 (+https://intruct-hub.vercel.app)",
        Accept: "application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8",
      },
      signal: AbortSignal.timeout(5000),
      next: { revalidate: 3600 },
    });

    if (!response.ok) return [];
    const xml = await response.text();
    return parseRssFeed(xml, source);
  } catch {
    return [];
  }
}

export function resolveDateKey(requested?: string | null): string {
  const now = new Date();
  const utcToday = now.toISOString().slice(0, 10);

  if (!requested || !/^\d{4}-\d{2}-\d{2}$/.test(requested)) {
    return utcToday;
  }

  const parsed = Date.parse(`${requested}T00:00:00Z`);
  if (Number.isNaN(parsed)) {
    return utcToday;
  }

  // Allow ±1 day around UTC so users in any timezone see their local calendar day
  const diffMs = Math.abs(parsed - Date.parse(`${utcToday}T00:00:00Z`));
  if (diffMs <= 86_400_000) {
    return requested;
  }

  return utcToday;
}

export async function getDailyPositiveNews(
  requestedDate?: string | null,
): Promise<DailyPositiveNews> {
  const date = resolveDateKey(requestedDate);
  const rng = mulberry32(hashString(`intruct-rainbow-world:${date}`));

  const results = await Promise.allSettled(
    FEED_SOURCES.map((source) => fetchFeed(source)),
  );

  const buckets: Omit<PositiveNewsItem, "id" | "accentHue">[][] = results.map(
    (result) =>
      result.status === "fulfilled" ? seededShuffle(result.value, rng) : [],
  );

  // Round-robin across shuffled source buckets so daily picks are diverse
  const seenTitles = new Set<string>();
  const liveSelected: Omit<PositiveNewsItem, "id" | "accentHue">[] = [];
  let cursor = 0;
  let madeProgress = true;

  while (liveSelected.length < DAILY_NEWS_COUNT && madeProgress) {
    madeProgress = false;
    for (const bucket of buckets) {
      if (liveSelected.length >= DAILY_NEWS_COUNT) break;
      const candidate = bucket[cursor];
      if (!candidate) continue;
      madeProgress = true;
      const key = candidate.title.toLowerCase().replace(/[^a-z0-9]/g, "");
      if (!seenTitles.has(key)) {
        seenTitles.add(key);
        liveSelected.push(candidate);
      }
    }
    cursor += 1;
  }

  const combined = [...liveSelected];

  if (combined.length < DAILY_NEWS_COUNT) {
    const shuffledFallback = seededShuffle(CURATED_FALLBACK_POOL, rng);
    for (const fallback of shuffledFallback) {
      if (combined.length >= DAILY_NEWS_COUNT) break;
      const key = fallback.title.toLowerCase().replace(/[^a-z0-9]/g, "");
      if (!seenTitles.has(key)) {
        seenTitles.add(key);
        combined.push(fallback);
      }
    }
  }

  // Distribute rainbow hues evenly around the 360-degree spectrum
  const hueOffset = Math.floor(rng() * 360);
  const items: PositiveNewsItem[] = combined
    .slice(0, DAILY_NEWS_COUNT)
    .map((item, index) => ({
      ...item,
      id: `${date}-${index + 1}`,
      accentHue: (hueOffset + Math.round((index * 360) / DAILY_NEWS_COUNT)) % 360,
    }));

  return {
    date,
    items,
    liveCount: liveSelected.length,
  };
}
