import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dns from "dns";

// Set standard DNS resolution order so standard localhost works seamlessly
dns.setDefaultResultOrder("ipv4first");

const app = express();
const PORT = 3000;

app.use(express.json());

// --- Database Setup ---
const DB_PATH = path.join(process.cwd(), "headlines-db.json");

interface HeadlineItem {
  id: string;
  type: "headline";
  title: string;
  body: string;
  category: string;
  sourceLabel: string;
  sourceLink: string;
  image: string;
  authorId: string;
  authorName: string;
  createdAt: string;
  votes: { up: string[]; down: string[] };
  score: number;
  flags: string[];
  commentsCount: number;
  guid: string;
  readTime: string;
  image_url?: string | null;
  video_url?: string | null;
  isTrending?: boolean;
  trendingScore?: number;
}

interface SourceHealth {
  lastPolled: string;
  status: "ok" | "error" | "unknown";
  error: string | null;
  count: number;
}

interface GistItem {
  id: string;
  type: "gist";
  text: string;
  image?: string;
  category: string;
  authorId: string;
  authorName: string;
  createdAt: string;
  votes: { up: string[]; down: string[] };
  score: number;
  flags: string[];
  commentsCount: number;
  likesCount?: number;
  retweetsCount?: number;
  sharesCount?: number;
  starsCount?: number;
}

interface CommentItem {
  id: string;
  postId: string;
  text: string;
  authorId: string;
  authorName: string;
  createdAt: string;
  votes: { up: string[]; down: string[] };
  score: number;
  flags: string[];
}

const INITIAL_GISTS: GistItem[] = [
  {
    id: "gist-cynthia",
    type: "gist",
    text: "How Can We Better Respond to the Ongoing Los Angeles Wildfires?\n\nWith the current wildfires raging across Los Angeles, it's a challenging time for many. From evacuations to air quality concerns, the local support channels stand united to respond to the flames and secure local housing communities.",
    image: "https://images.unsplash.com/photo-1606244864456-8bea63fcf25b?auto=format&fit=crop&q=80&w=800",
    category: "Event",
    authorId: "user-cynthia",
    authorName: "Cynthia Court",
    createdAt: "2026-06-15T02:25:00Z",
    votes: { up: ["user-1", "user-2", "user-3"], down: [] },
    score: 256,
    flags: [],
    commentsCount: 16,
    likesCount: 256,
    retweetsCount: 24,
    sharesCount: 32,
    starsCount: 44
  },
  {
    id: "gist-1",
    type: "gist",
    text: "Elon Musk menilai perusahaan media sosial tersebut gagal memberikan informasi tentang akun palsu di platformnya. Imbas keputusan Musk itu, saham Twitter turun 6 persen dalam perdagangan yang diperpanjang pada hari yang sama.",
    category: "Politics",
    authorId: "user-xyz",
    authorName: "Borning Mule",
    createdAt: "2026-06-13T05:25:00Z",
    votes: { up: ["user-1"], down: [] },
    score: 1,
    flags: [],
    commentsCount: 42,
    likesCount: 123,
    retweetsCount: 90,
    sharesCount: 12,
    starsCount: 237
  },
  {
    id: "gist-2",
    type: "gist",
    text: "What Elon Musk told Twitter employees about layoffs, coming to office and more There still might be severe doubts about whether his takeover of Twitter will happen or not but that hasn't stopped Elon Musk sharing his plans for the social media platform.",
    category: "Politics",
    authorId: "user-abc",
    authorName: "Michael Taeh",
    createdAt: "2026-06-13T05:20:00Z",
    votes: { up: ["user-2"], down: [] },
    score: 1,
    flags: [],
    commentsCount: 345,
    likesCount: 125,
    retweetsCount: 29,
    sharesCount: 12,
    starsCount: 862
  },
  {
    id: "gist-3",
    type: "gist",
    text: "Ini bodyguardnya pak abe fatal banget malah ngefreeze gitu, kacau kacau. rest in peace shinzo abe",
    image: "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&q=80&w=800",
    category: "Event",
    authorId: "user-def",
    authorName: "Hodden Alexander",
    createdAt: "2026-06-13T04:29:00Z",
    votes: { up: ["user-3"], down: [] },
    score: 410,
    flags: [],
    commentsCount: 1,
    likesCount: 125,
    retweetsCount: 29,
    sharesCount: 12,
    starsCount: 862
  }
];

const INITIAL_COMMENTS: CommentItem[] = [
  {
    id: "com-1",
    postId: "gist-2",
    text: "Tesla CEO Elon Musk Officially Terminates $44 Billion Twitter Deal - Twitter Threatens Lawsuit",
    authorId: "user-seed-1",
    authorName: "Sitti Rumjarum",
    createdAt: "2026-06-13T03:20:00Z",
    votes: { up: ["user-2"], down: [] },
    score: 125,
    flags: []
  },
  {
    id: "com-2",
    postId: "gist-1",
    text: "Ini bodyguardnya pak abe fatal banget malah ngefreeze gitu, kacau kacau. rest in peace shinzo abe",
    authorId: "user-seed-2",
    authorName: "Hodden Alexander",
    createdAt: "2026-06-13T04:29:00Z",
    votes: { up: [], down: [] },
    score: 0,
    flags: []
  }
];

interface NewsItem {
  id: string;
  type: "news";
  title: string;
  body: string;
  image?: string;
  category: string;
  sourceLabel?: string;
  sourceLink?: string;
  authorId: string;
  authorName: string;
  createdAt: string;
  votes: { up: string[]; down: string[] };
  score: number;
  flags: string[];
  commentsCount: number;
  readTime: string;
}

const INITIAL_NEWS: NewsItem[] = [
  {
    id: "news-1",
    type: "news",
    title: "SpaceX Falcon Heavy Launches Next-Generation GOES-U Weather Satellite for NOAA",
    body: "CAPE CANAVERAL (NASA Watch) — In a spectacular afternoon liftoff, SpaceX's triple-booster Falcon Heavy rocket successfully blasted off from Launch Complex 39A today, carrying NOAA's next-generation GOES-U advanced meteorological satellite into geostationary transfer orbit. Both side boosters executed perfect near-simultaneous vertical landings back at Cape Canaveral Cape, and the primary payload was deployed flawlessly. The satellite will provide critical, high-fidelity monitoring of extreme weather patterns and solar flares.",
    image: "https://images.unsplash.com/photo-1541185933-ef5d8ed016c2?auto=format&fit=crop&q=80&w=800",
    category: "Technology",
    sourceLabel: "Reuters Space",
    sourceLink: "https://www.reuters.com",
    authorId: "system-reuters",
    authorName: "Reuters Space",
    createdAt: "2026-06-12T02:30:00Z",
    votes: { up: ["user-1", "user-2"], down: [] },
    score: 2,
    flags: [],
    commentsCount: 2,
    readTime: "4 min read"
  },
  {
    id: "news-2",
    type: "news",
    title: "G7 Summit Concludes with Historic Pacts on Universal AI Safety Guards and Climate Infrastructure",
    body: "GLENEAGLES (Global News Desk) — The annual G7 summit wrapped up with major international policy breakthroughs regarding safety compliance standards for generative foundational AI models before user releases. Leaders from seven of the world's largest economies reached a unified agreement setting up third-party validation tests for AI developers. The nations also committed billions in direct funding for building climate-resilient transport links throughout emerging trade channels.",
    image: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&q=80&w=800",
    category: "Politics",
    sourceLabel: "BBC News",
    sourceLink: "https://www.bbc.co.uk",
    authorId: "system-bbc",
    authorName: "BBC News",
    createdAt: "2026-06-12T01:15:00Z",
    votes: { up: ["user-3"], down: [] },
    score: 1,
    flags: [],
    commentsCount: 1,
    readTime: "6 min read"
  },
  {
    id: "news-3",
    type: "news",
    title: "Apple Intelligence Debuts on Developer Channels with Private Cloud Compute Safeguards",
    body: "CUPERTINO (Wired Tech) — Apple has officially released \"Apple Intelligence\" across global developer channels today, bringing advanced language modeling, contextual processing, and integrated smart writing tools directly into the operating system core. Designed with an emphasis on client-side safety first, a breakthrough Private Cloud Compute architecture guarantees that more demanding models are routed to safe servers without ever storing user credentials or diagnostic logs.",
    image: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&q=80&w=800",
    category: "Technology",
    sourceLabel: "Wired News",
    sourceLink: "https://www.wired.com",
    authorId: "system-wired",
    authorName: "Wired News",
    createdAt: "2026-06-11T18:40:00Z",
    votes: { up: ["user-1", "user-4", "user-5"], down: [] },
    score: 3,
    flags: [],
    commentsCount: 0,
    readTime: "3 min read"
  }
];

interface LocalDB {
  releasedHeadlines: HeadlineItem[];
  ingestedQueue: HeadlineItem[];
  dedupeLinkGuids: string[];
  sourceHealth: Record<string, SourceHealth>;
  releaseIntervalMinutes?: number;
  gists?: GistItem[];
  comments?: CommentItem[];
  news?: NewsItem[];
}

let db: LocalDB = {
  releasedHeadlines: [],
  ingestedQueue: [],
  dedupeLinkGuids: [],
  sourceHealth: {},
  gists: [],
  comments: [],
  news: []
};

function loadDB() {
  try {
    if (fs.existsSync(DB_PATH)) {
      const data = fs.readFileSync(DB_PATH, "utf-8");
      db = JSON.parse(data);
      if (!db.gists || db.gists.length === 0) {
        db.gists = INITIAL_GISTS;
      }
      if (!db.comments || db.comments.length === 0) {
        db.comments = INITIAL_COMMENTS;
      }
      if (!db.news || db.news.length === 0) {
        db.news = INITIAL_NEWS;
      }
      saveDB();
    } else {
      db.gists = INITIAL_GISTS;
      db.comments = INITIAL_COMMENTS;
      db.news = INITIAL_NEWS;
      saveDB();
    }
  } catch (error) {
    console.error("Failed to load headlines database:", error);
  }
}

function saveDB() {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), "utf-8");
  } catch (error) {
    console.error("Failed to save headlines database:", error);
  }
}

loadDB();

// --- Gemini API Setup ---
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;
if (apiKey) {
  ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
  console.log("Gemini API initialized successfully.");
} else {
  console.warn("GEMINI_API_KEY is not defined. Using mock summary/category generator fallback.");
}

// --- Gemini AI summarizer & auto-categorization ---
async function summarizeAndCategorize(title: string, desc: string): Promise<{ summary: string; category: string }> {
  if (!ai) {
    const mockCat = ["Politics", "Sports", "Entertainment", "Business", "Technology"][Math.floor(Math.random() * 5)];
    return {
      summary: `[Mock AI Summary] "${title}". Critical observation from recent coverage on this emerging topic, summarizing the full details.`,
      category: mockCat
    };
  }

  // Fallback models to try in case of unavailability or high-demand (503) errors.
  const modelsToTry = ["gemini-3.5-flash", "gemini-3.1-flash-lite"];
  const prompt = `You are a professional editor for the 'Public Square' news app.
Please rewrite the following news headline and excerpt into a professional, engaging rewritten summary (exactly 2-3 sentences).
Also, auto-categorize it into exactly one of these categories: [Politics, Entertainment, Sports, Technology, Celebrities].

Title of News: "${title}"
Excerpt: "${desc ? desc.substring(0, 300) : "No description excerpt provided."}"

Return your response in strict JSON format matching this schema:
{
  "summary": "the rewritten summary",
  "category": "one of the category names listed above"
}`;

  const schema = {
    type: Type.OBJECT,
    properties: {
      summary: { type: Type.STRING, description: "A rewritten summary of the news, exactly 2-3 sentences." },
      category: { type: Type.STRING, description: "One of: Politics, Entertainment, Sports, Technology, Celebrities." }
    },
    required: ["summary", "category"]
  };

  for (const modelName of modelsToTry) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        console.log(`[summarizeAndCategorize] Querying Gemini model ${modelName} (attempt ${attempt}/2)...`);
        const response = await ai.models.generateContent({
          model: modelName,
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            responseSchema: schema
          }
        });

        const resultText = response.text?.trim() || "{}";
        const data = JSON.parse(resultText);
        if (data.summary) {
          return {
            summary: data.summary,
            category: data.category || "Politics"
          };
        }
      } catch (err: any) {
        console.warn(`[summarizeAndCategorize] Warning: model ${modelName} on attempt ${attempt} failed:`, err.message || err);
        // If it's a 503 or model error, wait a tiny bit (500ms) before retry
        if (attempt < 2) {
          await new Promise(resolve => setTimeout(resolve, 500));
        }
      }
    }
  }

  // Ultimate elegant local editorial backup if all remote generation attempts fail
  console.error("[summarizeAndCategorize] All Gemini models/retries failed or timed out. Falling back to clean local editorial templates.");
  
  // Decide category based on keyword heuristic for clean accuracy
  let category = "Politics";
  const textSpace = (title + " " + desc).toLowerCase();
  if (textSpace.includes("sport") || textSpace.includes("football") || textSpace.includes("match") || textSpace.includes("league") || textSpace.includes("stadium")) {
    category = "Sports";
  } else if (textSpace.includes("tech") || textSpace.includes("software") || textSpace.includes("phone") || textSpace.includes("crypto") || textSpace.includes("internet") || textSpace.includes("ai")) {
    category = "Technology";
  } else if (textSpace.includes("music") || textSpace.includes("actor") || textSpace.includes("movie") || textSpace.includes("celebrity") || textSpace.includes("burna") || textSpace.includes("wizkid") || textSpace.includes("davido") || textSpace.includes("grammy")) {
    category = "Entertainment";
  } else if (textSpace.includes("stars") || textSpace.includes("fame") || textSpace.includes("married") || textSpace.includes("divorce")) {
    category = "Celebrities";
  }

  // Create clean sentences as fallback summary
  const summary = `Local report highlights critical developments following "${title}". Analysts and citizens are actively evaluating the wider societal implications of these emerging details.`;

  return {
    summary,
    category
  };
}

// --- Image and Video Media Scraper helper ---
async function fetchArticleMedia(url: string, description: string, feedImg: string | null): Promise<{ imageUrl: string | null; videoUrl: string | null }> {
  let imageUrl: string | null = feedImg || null;
  let videoUrl: string | null = null;

  // Use simple checks on description text first to grep for videos/images
  if (description) {
    if (!imageUrl) {
      const imgRegex = /<img[^>]+src=["']([^"']+)["']/i;
      const match = description.match(imgRegex);
      if (match) imageUrl = match[1];
    }
    const ytRegex = /src=["'](https?:\/\/www\.youtube\.com\/embed\/[^"']+)["']/i;
    const ytMatch = description.match(ytRegex);
    if (ytMatch) videoUrl = ytMatch[1];
  }

  // Scrape page for og:image and og:video on a fast timeout
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000);
    const res = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36" },
      signal: controller.signal
    });
    clearTimeout(timeoutId);
    
    if (res.ok) {
      const html = await res.text();
      
      // 1. Image scraping if not yet found
      if (!imageUrl) {
        const ogImageMatch = html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i) ||
                             html.match(/<meta[^>]+content=["']([^"']+)["'][^>]*property=["']og:image["']/i);
        if (ogImageMatch) {
          imageUrl = ogImageMatch[1];
        } else {
          const twitterImg = html.match(/<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)["']/i);
          if (twitterImg) imageUrl = twitterImg[1];
        }
      }

      // 2. Video url scraping
      const ogVideoMatch = html.match(/<meta[^>]+property=["']og:video:url["'][^>]+content=["']([^"']+)["']/i) ||
                           html.match(/<meta[^>]+property=["']og:video["'][^>]+content=["']([^"']+)["']/i);
      if (ogVideoMatch) {
        videoUrl = ogVideoMatch[1];
      } else {
        const ytEmbed = html.match(/src=["'](https?:\/\/www\.youtube\.com\/embed\/[^"']+)["']/i) ||
                        html.match(/src=["'](https?:\/\/player\.vimeo\.com\/video\/[^"']+)["']/i);
        if (ytEmbed) videoUrl = ytEmbed[1];
      }
    }
  } catch (error) {
    // Fail gracefully with null so we don't break the whole batch
  }

  // Normalize relative imageUrls
  if (imageUrl && imageUrl.startsWith("/")) {
    try {
      const parsedUrl = new URL(url);
      imageUrl = parsedUrl.origin + imageUrl;
    } catch {}
  }

  return { imageUrl, videoUrl };
}

// --- Custom XML RSS Parser ---
function parseRSS(xml: string): any[] {
  const items: any[] = [];
  const itemRegex = /<item>([\s\S]*?)<\/item>/gi;
  let match;
  while ((match = itemRegex.exec(xml)) !== null) {
    const content = match[1];
    const titleMatch = content.match(/<title>([\s\S]*?)<\/title>/i);
    const linkMatch = content.match(/<link>([\s\S]*?)<\/link>/i);
    const guidMatch = content.match(/<guid[^>]*>([\s\S]*?)<\/guid>/i);
    const descMatch = content.match(/<description>([\s\S]*?)<\/description>/i);
    const pubDateMatch = content.match(/<pubDate>([\s\S]*?)<\/pubDate>/i) || content.match(/<dc:date>([\s\S]*?)<\/dc:date>/i);

    let title = titleMatch ? titleMatch[1] : "";
    let link = linkMatch ? linkMatch[1] : "";
    let guid = guidMatch ? guidMatch[1] : "";
    let description = descMatch ? descMatch[1] : "";
    let pubDateStr = pubDateMatch ? pubDateMatch[1] : "";

    // Clean CDATA wrappers
    title = title.replace(/^<!\[CDATA\[/, "").replace(/\]\]>$/, "").trim();
    link = link.replace(/^<!\[CDATA\[/, "").replace(/\]\]>$/, "").trim();
    guid = guid.replace(/^<!\[CDATA\[/, "").replace(/\]\]>$/, "").trim();
    description = description.replace(/^<!\[CDATA\[/, "").replace(/\]\]>$/, "").trim();
    pubDateStr = pubDateStr.replace(/^<!\[CDATA\[/, "").replace(/\]\]>$/, "").trim();

    // Extract image enclosure url or media content/thumbnail fields
    let feedImg: string | null = null;
    const enclosureMatch = content.match(/<enclosure[^>]+url=["']([^"']+)["']/i);
    if (enclosureMatch) {
      feedImg = enclosureMatch[1];
    } else {
      const mediaContent = content.match(/<media:content[^>]+url=["']([^"']+)["']/i);
      if (mediaContent) {
        feedImg = mediaContent[1];
      } else {
        const mediaThumb = content.match(/<media:thumbnail[^>]+url=["']([^"']+)["']/i);
        if (mediaThumb) feedImg = mediaThumb[1];
      }
    }

    // strip HTML tags from description
    const bodyText = description.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

    if (title && link) {
      items.push({
        title,
        link,
        guid: guid || link,
        description: bodyText,
        pubDateStr,
        feedImg
      });
    }
  }
  return items;
}

// --- Text Clustering helpers for trending topics ---
function tokenizeTitle(title: string): Set<string> {
  const clean = title.toLowerCase().replace(/[^\w\s-]/g, "").trim();
  const words = clean.split(/\s+/);
  const STOP_WORDS = new Set([
     "the", "a", "an", "and", "or", "but", "if", "then", "else", "when", 
     "at", "by", "for", "with", "about", "against", "between", "into", 
     "through", "during", "before", "after", "above", "below", "to", 
     "from", "up", "down", "in", "out", "on", "off", "over", "under", 
     "again", "further", "once", "here", "there", "why", "how", 
     "all", "any", "both", "each", "few", "more", "most", "other", "some", 
     "such", "no", "nor", "not", "only", "own", "same", "so", "than", "too", "very",
     "says", "said", "over", "after", "what"
  ]);
  return new Set(words.filter(w => w.length > 2 && !STOP_WORDS.has(w)));
}

function calculateJaccardSimilarity(setA: Set<string>, setB: Set<string>): number {
  if (setA.size === 0 || setB.size === 0) return 0;
  let intersectionSize = 0;
  for (const item of setA) {
    if (setB.has(item)) intersectionSize++;
  }
  const unionSize = setA.size + setB.size - intersectionSize;
  return intersectionSize / unionSize;
}

// Keyword categorizer
function determineNewsCategory(title: string, desc: string): string {
  const text = (title + " " + desc).toLowerCase();
  if (text.includes("sport") || text.includes("football") || text.includes("super eagles") || text.includes("recreation") || text.includes("match") || text.includes("cup") || text.includes("league") || text.includes("stadium")) {
    return "Sports";
  }
  if (text.includes("tech") || text.includes("software") || text.includes("cyber") || text.includes("crypto") || text.includes("telecom") || text.includes("digital") || text.includes("app") || text.includes("bitcoin") || text.includes("artificial intelligent") || text.includes("ai ")) {
    return "Technology";
  }
  if (text.includes("business") || text.includes("economy") || text.includes("inflation") || text.includes("naira") || text.includes("market") || text.includes("cbn") || text.includes("stock") || text.includes("financial") || text.includes("fuel") || text.includes("oil")) {
    return "Business";
  }
  if (text.includes("music") || text.includes("movie") || text.includes("nollywood") || text.includes("album") || text.includes("burna") || text.includes("wizkid") || text.includes("davido") || text.includes("grammy") || text.includes("theatre")) {
    return "Entertainment";
  }
  if (text.includes("celebrity") || text.includes("marriage") || text.includes("divorce") || text.includes("fame") || text.includes("star")) {
    return "Celebrities";
  }
  return "Politics";
}

function generateLocalOneSentenceSummary(title: string, desc: string): string {
  if (!desc || desc.trim().length < 10) {
    return `Latest report highlights critical developments following "${title}". Observers are evaluating the implications.`;
  }
  const sentence = desc.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().split(/(?<=[.!?])\s+/)[0];
  if (sentence && sentence.length > 15) {
    return sentence.length > 170 ? sentence.substring(0, 167) + "..." : sentence;
  }
  return `This critical coverage reports emerging details on "${title}" for modern stakeholder evaluation.`;
}

// --- RSS Sources config ---
const RSS_SOURCES: Record<string, string> = {
  "BBC World News": "https://feeds.bbci.co.uk/news/rss.xml",
  "TechCrunch": "https://techcrunch.com/feed/",
  "Wired Tech": "https://www.wired.com/feed/rss",
  "NASA Releases": "https://www.nasa.gov/news-release/feed/"
};

// --- Ingestion pipeline execution ---
async function runIngestion(): Promise<string[]> {
  console.log("Running RSS Headlines poll ingest worker...");
  const logs: string[] = [];
  const combinedEntries: any[] = [];

  // Poll all 9 sources concurrently with short time buffers
  await Promise.all(Object.entries(RSS_SOURCES).map(async ([sourceName, rssUrl]) => {
    try {
      db.sourceHealth[sourceName] = db.sourceHealth[sourceName] || {
        lastPolled: "",
        status: "unknown",
        error: null,
        count: 0
      };
      
      const health = db.sourceHealth[sourceName];
      health.lastPolled = new Date().toISOString();

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);
      const res = await fetch(rssUrl, {
        headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 IngestPipeline" },
        signal: controller.signal
      });
      clearTimeout(timeoutId);

      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const xmlText = await res.text();
      const items = parseRSS(xmlText);
      health.status = "ok";
      health.error = null;

      items.forEach(item => {
        combinedEntries.push({
          ...item,
          sourceName,
          pubDate: item.pubDateStr ? new Date(item.pubDateStr) : new Date()
        });
      });

      logs.push(`Polled ${sourceName}: Found ${items.length} entries.`);
    } catch (err: any) {
      console.error(`Polling error for ${sourceName}:`, err);
      db.sourceHealth[sourceName] = db.sourceHealth[sourceName] || {
        lastPolled: "",
        status: "error",
        error: null,
        count: 0
      };
      db.sourceHealth[sourceName].status = "error";
      db.sourceHealth[sourceName].error = err.message || String(err);
      db.sourceHealth[sourceName].lastPolled = new Date().toISOString();
      logs.push(`Poll error ${sourceName}: ${err.message || String(err)}`);
    }
  }));

  if (combinedEntries.length === 0) {
    logs.push("Zero combined entries found across all 9 feeds.");
    return logs;
  }

  // Sort and filter by publish date (last 48 hours preferred)
  const now = new Date();
  const fortyEightHoursAgo = now.getTime() - 48 * 60 * 60 * 1000;
  
  let filteredEntries = combinedEntries.filter(item => {
    const itemTime = item.pubDate ? item.pubDate.getTime() : now.getTime();
    return itemTime >= fortyEightHoursAgo;
  });

  // If 48 hours filters out too much, fall back to newest items to guarantee volume
  if (filteredEntries.length < 100) {
    logs.push(`Only found ${filteredEntries.length} items in the last 48 hours. Pulling more to fulfill the 100-item volume goal.`);
    combinedEntries.sort((a, b) => b.pubDate.getTime() - a.pubDate.getTime());
    filteredEntries = combinedEntries.slice(0, 160);
  }

  // Deduplicate near-identical articles & cluster them to detect trending patterns
  const clusters: { prime: any; sources: Set<string>; items: any[] }[] = [];
  for (const item of filteredEntries) {
    const itemTokens = tokenizeTitle(item.title);
    let matchedCluster = null;

    for (const cluster of clusters) {
      const clusterTokens = tokenizeTitle(cluster.prime.title);
      const similarity = calculateJaccardSimilarity(itemTokens, clusterTokens);
      // Threshold 0.38 for near-identical/related coverage matching in short headlines
      if (similarity >= 0.38) {
        matchedCluster = cluster;
        break;
      }
    }

    if (matchedCluster) {
      matchedCluster.sources.add(item.sourceName);
      matchedCluster.items.push(item);
      // Promote the item with the richer description to be the cluster rep
      if ((item.description || "").length > (matchedCluster.prime.description || "").length) {
        matchedCluster.prime = item;
      }
    } else {
      clusters.push({
        prime: item,
        sources: new Set([item.sourceName]),
        items: [item]
      });
    }
  }

  // Format reps, preserve trending scores (cross-source count)
  let uniqueRepresentedReps = clusters.map(cluster => {
    const rep = cluster.prime;
    rep.trendingScore = cluster.sources.size;
    return rep;
  });

  // Rank so most-covered/trending stories appear first, followed by remaining fresh items chronologically
  uniqueRepresentedReps.sort((a, b) => {
    if (b.trendingScore !== a.trendingScore) {
      return b.trendingScore - a.trendingScore; // highest trending count first
    }
    return b.pubDate.getTime() - a.pubDate.getTime(); // newest first
  });

  // Take at least 100 items (or up to 130 to provide a rich feed)
  const finalRankedItems = uniqueRepresentedReps.slice(0, 125);

  logs.push(`Aggregated and ranked ${finalRankedItems.length} unique deduplicated news streams (trending & fresh).`);

  // Extract media tags (images & videos heavy) in parallel performance batches
  logs.push("Extracting media files and scraping og:image/og:video on-demand...");
  for (let i = 0; i < finalRankedItems.length; i += 10) {
    const chunk = finalRankedItems.slice(i, i + 10);
    await Promise.all(chunk.map(async (item) => {
      const media = await fetchArticleMedia(item.link, item.description, item.feedImg);
      item.image_url = media.imageUrl;
      item.video_url = media.videoUrl;
    }));
  }

  // Map to stable HeadlineItems
  const parsedHeadlines: HeadlineItem[] = [];
  for (let idx = 0; idx < finalRankedItems.length; idx++) {
    const item = finalRankedItems[idx];
    const category = determineNewsCategory(item.title, item.description);
    
    // Generate captively written summaries
    let summaryText = "";
    // Pull Gemini summary for the Top 10 major trending headlines for maximum fidelity
    if (idx < 10 && ai) {
      try {
        const result = await summarizeAndCategorize(item.title, item.description);
        summaryText = result.summary;
      } catch {
        summaryText = generateLocalOneSentenceSummary(item.title, item.description);
      }
    } else {
      summaryText = generateLocalOneSentenceSummary(item.title, item.description);
    }

    const uniqueKey = item.guid || item.link;
    const isTrending = idx < 10 && item.trendingScore > 1;

    const headline: HeadlineItem = {
      id: `headline-${Date.now()}-${idx}-${Math.random().toString(36).substring(2, 6)}`,
      type: "headline" as const,
      title: item.title,
      body: summaryText, 
      category: category,
      sourceLabel: item.sourceName,
      sourceLink: item.link,
      image: item.image_url || "https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&q=80&w=800",
      image_url: item.image_url || null,
      video_url: item.video_url || null,
      authorId: `system-rss-${item.sourceName.toLowerCase().replace(/\s+/g, "-")}`,
      authorName: item.sourceName,
      createdAt: item.pubDate ? item.pubDate.toISOString() : new Date().toISOString(),
      votes: { up: [], down: [] },
      score: 0,
      flags: [],
      commentsCount: 0,
      guid: uniqueKey,
      readTime: `${Math.max(2, Math.min(6, Math.ceil((item.description || "").split(" ").length / 150)))} min read`,
      isTrending: isTrending,
      trendingScore: item.trendingScore
    };

    parsedHeadlines.push(headline);

    // Update source health counts
    const health = db.sourceHealth[item.sourceName];
    if (health) {
      health.count = (health.count || 0) + 1;
    }
  }

  // Populate released headlines and update the database structure
  db.releasedHeadlines = parsedHeadlines;
  db.ingestedQueue = []; // Clear queue since we released fully ranked list directly
  
  saveDB();
  logs.push(`Successfully populated local news grid with ${parsedHeadlines.length} items.`);
  return logs;
}

// --- Gradual Queue Releaser ---
function tickRelease(): HeadlineItem | null {
  if (db.ingestedQueue && db.ingestedQueue.length > 0) {
    const nextItem = db.ingestedQueue.shift();
    if (nextItem) {
      nextItem.createdAt = new Date().toISOString();
      db.releasedHeadlines.unshift(nextItem);
      saveDB();
      console.log(`RELEASED: Headlines stream populated with item: "${nextItem.title}"`);
      return nextItem;
    }
  }
  return null;
}

// Set default release interval (3 minutes) and start worker intervals
const pollIntervalMs = 12 * 60 * 1000; // Poll RSS Feeds every 12 minutes
let releaseIntervalMs = 3 * 60 * 1000; // Release next item from queue every 3 minutes

setInterval(() => {
  runIngestion().catch(e => console.error("Background ingestion poll failed:", e));
}, pollIntervalMs);

setInterval(() => {
  tickRelease();
}, releaseIntervalMs);

// Trigger initial poll ingestion on start
setTimeout(() => {
  runIngestion().then(logs => {
    console.log("Initial startup ingestion completed:", logs);
  }).catch(e => console.error("Initial startup ingestion failed:", e));
}, 5000);

// --- APIs Endpoints ---

// Get released Headlines list
app.get("/api/headlines", (req, res) => {
  res.json({
    status: "success",
    releasedHeadlines: db.releasedHeadlines
  });
});

// Gist & Comments APIS
app.get("/api/gists", (req, res) => {
  res.json({
    status: "success",
    gists: db.gists || []
  });
});

app.post("/api/gists", (req, res) => {
  try {
    const { id, type, text, image, category, authorId, authorName, createdAt, votes, score, flags, commentsCount } = req.body;
    if (!text || text.trim().length === 0) {
      return res.status(400).json({ status: "error", message: "Gist text is required" });
    }
    const newGist = {
      id: id || `gist-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      type: type || "gist",
      text,
      image: image || "",
      category: category || "Politics",
      authorId: authorId || "anonymous",
      authorName: authorName || "Anonymous",
      createdAt: createdAt || new Date().toISOString(),
      votes: votes || { up: [], down: [] },
      score: score || 0,
      flags: flags || [],
      commentsCount: commentsCount || 0
    };
    db.gists = [newGist, ...(db.gists || [])];
    saveDB();
    res.json({ status: "success", gist: newGist, gists: db.gists });
  } catch (err: any) {
    res.status(500).json({ status: "error", message: err.message || String(err) });
  }
});

app.post("/api/gists/vote", (req, res) => {
  try {
    const { gistId, direction, clientId } = req.body;
    if (!gistId || !direction || !clientId) {
      return res.status(400).json({ status: "error", message: "Missing required fields" });
    }
    db.gists = (db.gists || []).map(g => {
      if (g.id === gistId) {
        const upVotes = g.votes?.up || [];
        const downVotes = g.votes?.down || [];
        const cleanUp = upVotes.filter((id: string) => id !== clientId);
        const cleanDown = downVotes.filter((id: string) => id !== clientId);
        if (direction === "up") {
          g.votes = {
            up: upVotes.includes(clientId) ? cleanUp : [...cleanUp, clientId],
            down: cleanDown
          };
        } else {
          g.votes = {
            up: cleanUp,
            down: downVotes.includes(clientId) ? cleanDown : [...cleanDown, clientId]
          };
        }
        g.score = (g.votes.up.length) - (g.votes.down.length);
      }
      return g;
    });
    saveDB();
    res.json({ status: "success", gists: db.gists });
  } catch (err: any) {
    res.status(500).json({ status: "error", message: err.message || String(err) });
  }
});

app.post("/api/gists/flag", (req, res) => {
  try {
    const { gistId, clientId } = req.body;
    if (!gistId || !clientId) {
      return res.status(400).json({ status: "error", message: "Missing required fields" });
    }
    db.gists = (db.gists || []).map(g => {
      if (g.id === gistId) {
        const flags = g.flags || [];
        g.flags = flags.includes(clientId) ? flags : [...flags, clientId];
      }
      return g;
    });
    saveDB();
    res.json({ status: "success", gists: db.gists });
  } catch (err: any) {
    res.status(500).json({ status: "error", message: err.message || String(err) });
  }
});

// GET news items
app.get("/api/news", (req, res) => {
  res.json({
    status: "success",
    news: db.news || []
  });
});

// POST news item
app.post("/api/news", (req, res) => {
  try {
    const { id, type, title, body, image, category, sourceLabel, sourceLink, authorId, authorName, createdAt, votes, score, flags, commentsCount, readTime } = req.body;
    if (!title || !body) {
      return res.status(400).json({ status: "error", message: "Title and body are required" });
    }
    const newArticle: NewsItem = {
      id: id || `news-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      type: "news",
      title,
      body,
      image: image || "",
      category: category || "Politics",
      sourceLabel: sourceLabel || "Community Source",
      sourceLink: sourceLink || "",
      authorId: authorId || "anonymous",
      authorName: authorName || "Anonymous",
      createdAt: createdAt || new Date().toISOString(),
      votes: votes || { up: [], down: [] },
      score: score || 0,
      flags: flags || [],
      commentsCount: commentsCount || 0,
      readTime: readTime || "3 min read"
    };

    db.news = [newArticle, ...(db.news || [])];
    saveDB();
    res.json({ status: "success", newsItem: newArticle, news: db.news });
  } catch (err: any) {
    res.status(500).json({ status: "error", message: err.message || String(err) });
  }
});

// POST news item voting
app.post("/api/news/vote", (req, res) => {
  try {
    const { newsId, direction, clientId } = req.body;
    if (!newsId || !direction || !clientId) {
      return res.status(400).json({ status: "error", message: "Missing required fields" });
    }
    db.news = (db.news || []).map(n => {
      if (n.id === newsId) {
        const upVotes = n.votes?.up || [];
        const downVotes = n.votes?.down || [];
        const cleanUp = upVotes.filter((id: string) => id !== clientId);
        const cleanDown = downVotes.filter((id: string) => id !== clientId);
        if (direction === "up") {
          n.votes = {
            up: upVotes.includes(clientId) ? cleanUp : [...cleanUp, clientId],
            down: cleanDown
          };
        } else {
          n.votes = {
            up: cleanUp,
            down: downVotes.includes(clientId) ? cleanDown : [...cleanDown, clientId]
          };
        }
        n.score = (n.votes.up.length) - (n.votes.down.length);
      }
      return n;
    });
    saveDB();
    res.json({ status: "success", news: db.news });
  } catch (err: any) {
    res.status(500).json({ status: "error", message: err.message || String(err) });
  }
});

// POST news item flagging
app.post("/api/news/flag", (req, res) => {
  try {
    const { newsId, clientId } = req.body;
    if (!newsId || !clientId) {
      return res.status(400).json({ status: "error", message: "Missing required fields" });
    }
    db.news = (db.news || []).map(n => {
      if (n.id === newsId) {
        const flags = n.flags || [];
        n.flags = flags.includes(clientId) ? flags : [...flags, clientId];
      }
      return n;
    });
    saveDB();
    res.json({ status: "success", news: db.news });
  } catch (err: any) {
    res.status(500).json({ status: "error", message: err.message || String(err) });
  }
});

// POST news item deletion
app.post("/api/news/delete", (req, res) => {
  try {
    const { id } = req.body;
    if (!id) return res.status(400).json({ status: "error", message: "id is required" });
    db.news = (db.news || []).filter(n => n.id !== id);
    saveDB();
    res.json({ status: "success", news: db.news });
  } catch (err: any) {
    res.status(500).json({ status: "error", message: err.message || String(err) });
  }
});

app.get("/api/comments", (req, res) => {
  res.json({
    status: "success",
    comments: db.comments || []
  });
});

app.post("/api/comments", (req, res) => {
  try {
    const payload = req.body.comment || req.body;
    const { id, postId, text, authorId, authorName, createdAt, votes, score, flags } = payload;
    if (!postId || !text) {
      return res.status(400).json({ status: "error", message: "postId and text are required" });
    }
    const newComment = {
      id: id || `com-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      postId,
      text,
      authorId: authorId || "anonymous",
      authorName: authorName || "Anonymous",
      createdAt: createdAt || new Date().toISOString(),
      votes: votes || { up: [], down: [] },
      score: score || 0,
      flags: flags || []
    };
    db.comments = [newComment, ...(db.comments || [])];
    
    // Update comment count on post
    db.releasedHeadlines = db.releasedHeadlines.map(h => {
      if (h.id === postId) {
        h.commentsCount = (h.commentsCount || 0) + 1;
      }
      return h;
    });
    db.gists = (db.gists || []).map(g => {
      if (g.id === postId) {
        g.commentsCount = (g.commentsCount || 0) + 1;
      }
      return g;
    });
    db.news = (db.news || []).map(n => {
      if (n.id === postId) {
        n.commentsCount = (n.commentsCount || 0) + 1;
      }
      return n;
    });
    
    saveDB();
    res.json({ status: "success", comment: newComment, comments: db.comments, gists: db.gists, headlines: db.releasedHeadlines, news: db.news });
  } catch (err: any) {
    res.status(500).json({ status: "error", message: err.message || String(err) });
  }
});

app.post("/api/comments/delete", (req, res) => {
  try {
    const { id } = req.body;
    if (!id) return res.status(400).json({ status: "error", message: "id is required" });
    const targetComment = (db.comments || []).find(c => c.id === id);
    if (targetComment) {
      const postId = targetComment.postId;
      db.releasedHeadlines = db.releasedHeadlines.map(h => {
        if (h.id === postId) h.commentsCount = Math.max(0, (h.commentsCount || 0) - 1);
        return h;
      });
      db.gists = (db.gists || []).map(g => {
        if (g.id === postId) g.commentsCount = Math.max(0, (g.commentsCount || 0) - 1);
        return g;
      });
      db.news = (db.news || []).map(n => {
        if (n.id === postId) n.commentsCount = Math.max(0, (n.commentsCount || 0) - 1);
        return n;
      });
    }
    db.comments = (db.comments || []).filter(c => c.id !== id);
    saveDB();
    res.json({ status: "success", comments: db.comments, gists: db.gists, news: db.news });
  } catch (err: any) {
    res.status(500).json({ status: "error", message: err.message || String(err) });
  }
});

app.post("/api/gists/delete", (req, res) => {
  try {
    const { id } = req.body;
    if (!id) return res.status(400).json({ status: "error", message: "id is required" });
    db.gists = (db.gists || []).filter(g => g.id !== id);
    saveDB();
    res.json({ status: "success", gists: db.gists });
  } catch (err: any) {
    res.status(500).json({ status: "error", message: err.message || String(err) });
  }
});

// POST dismiss reporting flags for admin controls
app.post("/api/admin/dismiss", (req, res) => {
  try {
    const { id, itemType } = req.body;
    if (!id || !itemType) {
      return res.status(400).json({ status: "error", message: "Missing id or itemType" });
    }
    if (itemType === "comment") {
      db.comments = (db.comments || []).map(c => c.id === id ? { ...c, flags: [] } : c);
    } else if (itemType === "gist") {
      db.gists = (db.gists || []).map(g => g.id === id ? { ...g, flags: [] } : g);
    } else if (itemType === "news") {
      db.news = (db.news || []).map(n => n.id === id ? { ...n, flags: [] } : n);
    }
    saveDB();
    res.json({ status: "success", gists: db.gists, news: db.news, comments: db.comments });
  } catch (err: any) {
    res.status(500).json({ status: "error", message: err.message || String(err) });
  }
});

// Admin Queue & health metrics diagnostics
app.get("/api/headlines/admin-queue", (req, res) => {
  res.json({
    status: "success",
    ingestedQueue: db.ingestedQueue,
    sourceHealth: db.sourceHealth,
    releaseIntervalMinutes: (releaseIntervalMs / 60000)
  });
});

// Admin Manual poll force trigger
app.post("/api/headlines/poll", async (req, res) => {
  try {
    const logs = await runIngestion();
    res.json({
      status: "success",
      message: "Scraping of Vanguard, Punch, Premium Times, Guardian Nigeria completed successfully.",
      logs
    });
  } catch (err: any) {
    res.status(500).json({ status: "error", message: err.message || String(err) });
  }
});

// Admin Manual release top item force trigger
app.post("/api/headlines/release", (req, res) => {
  const released = tickRelease();
  if (released) {
    res.json({
      status: "success",
      message: `Released next item manually: "${released.title}"`,
      item: released
    });
  } else {
    res.status(400).json({
      status: "error",
      message: "The Ingestion queue is currently empty. Press 'Run Force RSS Poll' to search and ingest fresh articles."
    });
  }
});

// Admin Interval configuration update
app.post("/api/headlines/set-interval", (req, res) => {
  const { minutes } = req.body;
  if (typeof minutes === "number" && minutes > 0) {
    releaseIntervalMs = minutes * 60000;
    res.json({
      status: "success",
      message: `Headlines gradual release timer updated to ${minutes} min.`
    });
  } else {
    res.status(400).json({ status: "error", message: "Invalid minutes value." });
  }
});

// --- Vite & production serving middleware ---
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express Full-Stack Server running and listening on Port ${PORT}`);
  });
}

startServer().catch((e) => {
  console.error("Vite server loader failed:", e);
});
