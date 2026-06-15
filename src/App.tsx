import React, { useState, useEffect, useRef } from 'react';
import { 
  Search, ChevronLeft, ChevronRight, List, Bookmark, Compass, User, Share2, MoreHorizontal, 
  Flame, Clock, ThumbsUp, ThumbsDown, Flag, MessageSquare, Send, Plus, 
  AlertTriangle, CheckCircle, Home, Newspaper, Trash2, ShieldAlert, Sparkles, 
  RefreshCw, Sun, Bell, Menu, X, ExternalLink, ArrowRight, Activity, Copy, Check,
  ZoomIn, ZoomOut, Cloud, CloudRain, CloudDrizzle, CloudLightning, Droplets, Thermometer, Wind,
  Lock, MapPin, Rss, Video, Heart, Repeat2, Star, Image, Film, Link2, Mic, Radio
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- TS Interfaces ---
interface GistItem {
  id: string;
  type: 'gist';
  text: string;
  image?: string;
  category: string;
  authorId: string;
  authorName: string;
  createdAt: string;
  votes: {
    up: string[];
    down: string[];
  };
  score: number;
  flags: string[];
  commentsCount: number;
  likesCount?: number;
  retweetsCount?: number;
  sharesCount?: number;
  starsCount?: number;
}

interface NewsItem {
  id: string;
  type: 'news';
  title: string;
  body: string;
  image?: string;
  category: string;
  sourceLabel?: string;
  sourceLink?: string;
  authorId: string;
  authorName: string;
  createdAt: string;
  votes: {
    up: string[];
    down: string[];
  };
  score: number;
  flags: string[];
  commentsCount: number;
  readTime: string;
}

interface CommentItem {
  id: string;
  postId: string;
  text: string;
  authorId: string;
  authorName: string;
  createdAt: string;
  votes: {
    up: string[];
    down: string[];
  };
  score: number;
  flags: string[];
}

interface WeatherData {
  temp: number;
  realFeel: number;
  humidity: number;
  windSpeed: number;
  weatherCode: number;
  dayOfWeek: string;
  timeStr: string;
  locationName: string;
}

interface AdItem {
  id: string;
  type: 'ad';
  title: string;
  body: string;
  image?: string;
  category: string;
  sourceLabel: string;
  ctaText?: string;
  destinationUrl?: string;
}

const MOCK_ADS: AdItem[] = [
  {
    id: 'ad-moniepoint',
    type: 'ad',
    title: 'Moniepoint Business Banking',
    body: 'Say goodbye to banking downtime. Open an account for your business in minutes and get the support you deserve with the fastest transfers in Nigeria.',
    category: 'Finance',
    image: 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?auto=format&fit=crop&q=80&w=800',
    sourceLabel: 'Google Ads • Moniepoint',
    ctaText: 'Open Account',
    destinationUrl: 'https://moniepoint.com'
  },
  {
    id: 'ad-piggyvest',
    type: 'ad',
    title: 'Grow Savings with 15% Interest',
    body: 'Join over 4 million Nigerians saving and investing on PiggyVest. Build discipline, invest in secure assets, and secure your financial future today.',
    category: 'Saves',
    image: 'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?auto=format&fit=crop&q=80&w=800',
    sourceLabel: 'Google Ads • PiggyVest',
    ctaText: 'Start Saving',
    destinationUrl: 'https://piggyvest.com'
  },
  {
    id: 'ad-andela',
    type: 'ad',
    title: 'Scale with Elite Remote Developers',
    body: 'Hire vetted remote software engineers, product managers, and UI/UX designer experts aligned with your codebase context. Onboarding in 48 hours.',
    category: 'Careers',
    image: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&q=80&w=800',
    sourceLabel: 'Google Ads • Andela',
    ctaText: 'Hire Talents',
    destinationUrl: 'https://andela.com'
  },
  {
    id: 'ad-flutterwave',
    type: 'ad',
    title: 'The Simplest Way to Pay Worldwide',
    body: 'Accept card payments, mobile money transfers, and local banks across Europe, America, and Africa. Powering business operations from Lagos to London.',
    category: 'Tech',
    image: 'https://images.unsplash.com/photo-1563013544-824ae1d704d3?auto=format&fit=crop&q=80&w=800',
    sourceLabel: 'Google Ads • Flutterwave',
    ctaText: 'Integrate Pay',
    destinationUrl: 'https://flutterwave.com'
  },
  {
    id: 'ad-opay',
    type: 'ad',
    title: 'OPay: 100% Free Transfers',
    body: 'Send money to any bank in Nigeria with zero transfer fees. Order your OPay debit card via the app for secure offline and online ATM withdrawals.',
    category: 'Fintech',
    image: 'https://images.unsplash.com/photo-1501167786227-4cba60f6d58f?auto=format&fit=crop&q=80&w=800',
    sourceLabel: 'Google Ads • OPay',
    ctaText: 'Get Debit Card',
    destinationUrl: 'https://opayweb.com'
  }
];

function insertAdSlots<T>(items: T[], adSource: AdItem[] = MOCK_ADS): (T | AdItem)[] {
  if (items.length === 0) return items;
  const result: (T | AdItem)[] = [];
  let adIndex = 0;
  for (let i = 0; i < items.length; i++) {
    result.push(items[i]);
    // Insert an ad unit at fixed intervals (e.g., after every 4th item, so it serves as the 5th, 10th slot)
    if ((i + 1) % 4 === 0) {
      const baseAd = adSource[adIndex % adSource.length];
      result.push({
        ...baseAd,
        id: `${baseAd.id}-slot-${i}`
      });
      adIndex++;
    }
  }
  return result;
}

function GoogleAdUnit({ ad, format }: { ad: AdItem; format: 'news' | 'gist' | 'headline'; key?: any }) {
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (ad.destinationUrl) {
      window.open(ad.destinationUrl, '_blank', 'noopener,noreferrer');
    }
  };

  if (format === 'news' || format === 'headline') {
    return (
      <div 
        onClick={handleClick}
        className="bg-white p-3.5 rounded-2xl border border-slate-200 hover:border-amber-300 hover:shadow-sm transition select-none cursor-pointer flex items-start gap-3 text-left relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 bg-amber-500/10 text-amber-700 text-[8px] font-black uppercase px-2 py-0.5 rounded-bl">
          Sponsored
        </div>
        
        <div className="flex-1 space-y-1">
          <div className="flex items-center gap-1.5 text-[9.5px] font-extrabold">
            <span className="text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded text-[8.5px] font-black uppercase tracking-wide">AD</span>
            <span className="text-slate-500">{ad.sourceLabel}</span>
          </div>
          <h4 className="text-xs font-black text-slate-900 leading-snug line-clamp-2">
            {ad.title}
          </h4>
          <p className="text-[10px] text-slate-500 line-clamp-2 leading-relaxed">
            {ad.body}
          </p>
          {ad.ctaText && (
            <div className="pt-1.5 flex items-center justify-between">
              <span className="text-[9px] text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md uppercase font-bold tracking-wider">{ad.category}</span>
              <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-blue-600">
                {ad.ctaText} <ArrowRight className="w-3 h-3 stroke-[2.5]" />
              </span>
            </div>
          )}
        </div>
        {ad.image && (
          <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0 border border-slate-100 bg-slate-50">
            <img src={ad.image} alt="Ad Thumbnail" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
          </div>
        )}
      </div>
    );
  }

  return (
    <div 
      onClick={handleClick}
      className="bg-white p-4 rounded-3xl border border-slate-200 hover:border-amber-300 hover:shadow-sm transition select-none cursor-pointer text-left space-y-3 relative overflow-hidden"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-amber-500 text-white flex items-center justify-center font-black text-xs">
            G
          </div>
          <div>
            <div className="flex items-center gap-1">
              <span className="text-xs font-black text-slate-800">Google Native Ads</span>
              <span className="bg-amber-100 text-amber-800 text-[8px] font-black uppercase px-1 rounded">AD</span>
            </div>
            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Sponsored • {ad.category}</p>
          </div>
        </div>
        <span className="text-[9px] text-slate-400 font-extrabold uppercase">Verified Partner</span>
      </div>

      <p className="text-xs text-slate-800 leading-relaxed font-sans font-medium">
        {ad.body}
      </p>

      {ad.image && (
        <div className="rounded-xl overflow-hidden max-h-36 border border-slate-100 bg-slate-50 relative">
          <img src={ad.image} alt="Ad Media" className="w-full object-cover" referrerPolicy="no-referrer" />
          {ad.ctaText && (
            <div className="absolute bottom-3 right-3">
              <span className="bg-amber-500 hover:bg-amber-600 text-slate-950 text-[10px] font-black px-4 py-2 rounded-xl shadow-lg border border-white/20 uppercase tracking-widest flex items-center gap-1 transition-all duration-200">
                {ad.ctaText} <ExternalLink className="w-3 h-3" />
              </span>
            </div>
          )}
        </div>
      )}

      <div className="flex items-center justify-between pt-1 border-t border-slate-50 text-[10px] font-black uppercase text-slate-400 tracking-wider">
        <span>{ad.sourceLabel}</span>
        <button className="text-slate-300 hover:text-amber-500 transition-all duration-150">
          Interested
        </button>
      </div>
    </div>
  );
}

// Helpers
function generateUUID(): string {
  return 'ps-' + Math.random().toString(36).substring(2, 9).toUpperCase();
}

function generateAnonName(uuid: string): string {
  return `Anon #${uuid.slice(-4)}`;
}

const TRENDING_SEARCH_SUGGESTIONS = [
  "Starliner Astronauts",
  "Sharon Stone stroke recovery",
  "Turkey earthquake rescue",
  "Lekki Starlink satellites",
  "Fuel prices jump",
  "Burna Boy concert info",
  "Technology and AI trends"
];

const AVATAR_COLORS = [
  'bg-red-500', 'bg-blue-500', 'bg-emerald-500', 'bg-amber-500', 
  'bg-purple-500', 'bg-pink-500', 'bg-indigo-500', 'bg-cyan-500'
];

function getAvatarColor(uuid: string): string {
  let sum = 0;
  for (let i = 0; i < uuid.length; i++) {
    sum += uuid.charCodeAt(i);
  }
  return AVATAR_COLORS[sum % AVATAR_COLORS.length];
}

function getAvatarInitials(name: string): string {
  if (!name) return "??";
  if (name.startsWith("Anon #")) {
    return name.slice(6, 8).toUpperCase();
  }
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

function getRelativeTime(isoString: string): string {
  try {
    const d = new Date(isoString);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffMins = Math.floor(diffMs / (60 * 1000));
    if (diffMins < 1) return 'now';
    if (diffMins < 60) return `${diffMins}m`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}d`;
  } catch {
    return '1m';
  }
}

function getProfileAvatar(username: string): string {
  if (!username) return 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200';
  const norm = username.toLowerCase();
  if (norm.includes("cynthia") || norm.includes("court")) return "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200";
  if (norm.includes("kate") || norm.includes("smothers")) return "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200";
  if (norm.includes("mule")) return "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200";
  if (norm.includes("taeh")) return "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200";
  if (norm.includes("rumjarum")) return "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200";
  if (norm.includes("alexander")) return "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200";
  return `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200`;
}

function getCategoryStyle(category: string): string {
  const norm = category ? category.toLowerCase() : "";
  if (norm.includes("politics")) return "bg-rose-50/90 text-rose-600 border border-rose-200/50";
  if (norm.includes("tech") || norm.includes("education")) return "bg-sky-50/90 text-sky-600 border border-sky-200/50";
  if (norm.includes("sports")) return "bg-amber-50/90 text-amber-600 border border-amber-200/50";
  if (norm.includes("business")) return "bg-emerald-50/90 text-emerald-600 border border-emerald-200/50";
  if (norm.includes("entertainment")) return "bg-violet-50/90 text-violet-600 border border-violet-200/50";
  if (norm.includes("celebrities") || norm.includes("celebrity")) return "bg-purple-50/90 text-purple-600 border border-purple-200/50";
  return "bg-slate-50 text-slate-600 border border-slate-200";
}

const SOURCE_LOGOS: Record<string, string> = {
  "Punch": "https://punchng.com/wp-content/uploads/2021/04/punch-logo-main-red-outline.png",
  "Vanguard": "https://www.vanguardngr.com/wp-content/uploads/2018/11/vanguard-logo.png",
  "Premium Times": "https://www.premiumtimesng.com/news/wp-content/uploads/2021/03/Premium-Times-Logo.png",
  "The Guardian Nigeria": "https://guardian.ng/wp-content/uploads/2021/03/guardian-logo.png",
  "The Guardian": "https://guardian.ng/wp-content/uploads/2021/03/guardian-logo.png",
  "Daily Trust": "https://dailytrust.com/wp-content/uploads/2023/10/dailytrust-header-logo.png",
  "The Cable": "https://www.thecable.ng/wp-content/uploads/2014/04/thecable_logo.png",
  "Channels TV": "https://www.channelstv.com/wp-content/uploads/2021/11/channels-logo-white-back.png",
  "Nairametrics": "https://nairametrics.com/wp-content/uploads/2022/10/Nairametrics-New-Logo.png",
  "Legit.ng": "https://upload.wikimedia.org/wikipedia/commons/e/ea/Legit.ng_logo.png",
  "Legit": "https://upload.wikimedia.org/wikipedia/commons/e/ea/Legit.ng_logo.png",
  "CNN Indonesia": "https://upload.wikimedia.org/wikipedia/commons/f/f2/CNN_Indonesia_logo.svg",
  "Sky News": "https://upload.wikimedia.org/wikipedia/commons/c/c3/Sky_News_logo_2018.svg"
};

function getSourceLogo(sourceName?: string): string | null {
  if (!sourceName) return null;
  const normalized = sourceName.toLowerCase();
  
  if (normalized.includes("punch")) return SOURCE_LOGOS["Punch"];
  if (normalized.includes("vanguard")) return SOURCE_LOGOS["Vanguard"];
  if (normalized.includes("premium times")) return SOURCE_LOGOS["Premium Times"];
  if (normalized.includes("guardian")) return SOURCE_LOGOS["The Guardian"];
  if (normalized.includes("daily trust")) return SOURCE_LOGOS["Daily Trust"];
  if (normalized.includes("the cable")) return SOURCE_LOGOS["The Cable"];
  if (normalized.includes("channels")) return SOURCE_LOGOS["Channels TV"];
  if (normalized.includes("nairametrics")) return SOURCE_LOGOS["Nairametrics"];
  if (normalized.includes("legit")) return SOURCE_LOGOS["Legit.ng"];
  if (normalized.includes("cnn")) return SOURCE_LOGOS["CNN Indonesia"];
  if (normalized.includes("sky")) return SOURCE_LOGOS["Sky News"];
  
  const keys = Object.keys(SOURCE_LOGOS);
  const matchedKey = keys.find(k => normalized.includes(k.toLowerCase()) || k.toLowerCase().includes(normalized));
  if (matchedKey) {
    return SOURCE_LOGOS[matchedKey];
  }
  if (sourceName.includes('.')) {
    return `https://www.google.com/s2/favicons?sz=128&domain=${sourceName.split('•')[0].trim()}`;
  }
  return null;
}

// Predefined Categories per Content Type
const NEWS_CATEGORIES = ['All', 'Politics', 'Entertainment', 'Sports', 'Technology', 'Celebrities'];
const GIST_CATEGORIES = ['All', 'Rumor', 'Spill', 'Question', 'Event', 'Education', 'Politics'];

// Spam Filter Definitions
const SPAM_KEYWORDS = [
  'buy crypto', 'free money', 'make cash', 'earn fast', 'pure leverage', 
  'viagra', 'freetickets', 'cheap loans', 'unsolicited pitch', 
  'casino slot', 'gamble now', 'double your money', 'get rich', 'get cash'
];

const checkSpamText = (text: string): boolean => {
  const norm = text.toLowerCase();
  return SPAM_KEYWORDS.some(kw => norm.includes(kw));
};

// Default Seed Data
// Default Seed Data
const DEFAULT_NEWS: NewsItem[] = [
  {
    id: 'news-1',
    type: 'news',
    title: 'SpaceX Falcon Heavy Launches Next-Generation GOES-U Weather Satellite for NOAA',
    body: 'CAPE CANAVERAL (NASA Watch) — In a spectacular afternoon liftoff, SpaceX\'s triple-booster Falcon Heavy rocket successfully blasted off from Launch Complex 39A today, carrying NOAA\'s next-generation GOES-U advanced meteorological satellite into geostationary transfer orbit. Both side boosters executed perfect near-simultaneous vertical landings back at Cape Canaveral Cape, and the primary payload was deployed flawlessly. The satellite will provide critical, high-fidelity monitoring of extreme weather patterns and solar flares.',
    image: 'https://images.unsplash.com/photo-1541185933-ef5d8ed016c2?auto=format&fit=crop&q=80&w=800',
    category: 'Technology',
    sourceLabel: 'Reuters Space',
    sourceLink: 'https://www.reuters.com',
    authorId: 'system-reuters',
    authorName: 'Reuters Space',
    createdAt: '2026-06-12T02:30:00Z',
    votes: { up: ['user-1', 'user-2'], down: [] },
    score: 2,
    flags: [],
    commentsCount: 2,
    readTime: '4 min read'
  },
  {
    id: 'news-2',
    type: 'news',
    title: 'G7 Summit Concludes with Historic Pacts on Universal AI Safety Guards and Climate Infrastructure',
    body: 'GLENEAGLES (Global News Desk) — The annual G7 summit wrapped up with major international policy breakthroughs regarding safety compliance standards for generative foundational AI models before user releases. Leaders from seven of the world\'s largest economies reached a unified agreement setting up third-party validation tests for AI developers. The nations also committed billions in direct funding for building climate-resilient transport links throughout emerging trade channels.',
    image: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&q=80&w=800',
    category: 'Politics',
    sourceLabel: 'BBC News',
    sourceLink: 'https://www.bbc.co.uk',
    authorId: 'system-bbc',
    authorName: 'BBC News',
    createdAt: '2026-06-12T01:15:00Z',
    votes: { up: ['user-3'], down: [] },
    score: 1,
    flags: [],
    commentsCount: 1,
    readTime: '6 min read'
  },
  {
    id: 'news-3',
    type: 'news',
    title: 'Apple Intelligence Debuts on Developer Channels with Private Cloud Compute Safeguards',
    body: 'CUPERTINO (Wired Tech) — Apple has officially released "Apple Intelligence" across global developer channels today, bringing advanced language modeling, contextual processing, and integrated smart writing tools directly into the operating system core. Designed with an emphasis on client-side safety first, a breakthrough Private Cloud Compute architecture guarantees that more demanding models are routed to safe servers without ever storing user credentials or diagnostic logs.',
    image: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&q=80&w=800',
    category: 'Technology',
    sourceLabel: 'Wired News',
    sourceLink: 'https://www.wired.com',
    authorId: 'system-wired',
    authorName: 'Wired News',
    createdAt: '2026-06-11T18:40:00Z',
    votes: { up: ['user-1', 'user-4', 'user-5'], down: [] },
    score: 3,
    flags: [],
    commentsCount: 0,
    readTime: '3 min read'
  }
];

const DEFAULT_GISTS: GistItem[] = [
  {
    id: 'gist-cynthia',
    type: 'gist',
    text: "How Can We Better Respond to the Ongoing Los Angeles Wildfires?\n\nWith the current wildfires raging across Los Angeles, it's a challenging time for many. From evacuations to air quality concerns, the local support channels stand united to respond to the flames and secure local housing communities.",
    image: 'https://images.unsplash.com/photo-1606244864456-8bea63fcf25b?auto=format&fit=crop&q=80&w=800',
    category: 'Event',
    authorId: 'user-cynthia',
    authorName: 'Cynthia Court',
    createdAt: new Date(Date.now() - 6 * 1000 * 60).toISOString(), // 6 minutes ago
    votes: { up: ['user-1', 'user-2', 'user-3'], down: [] },
    score: 256,
    flags: [],
    commentsCount: 16,
    likesCount: 256,
    retweetsCount: 24,
    sharesCount: 32,
    starsCount: 44
  },
  {
    id: 'gist-1',
    type: 'gist',
    text: 'Elon Musk menilai perusahaan media sosial tersebut gagal memberikan informasi tentang akun palsu di platformnya. Imbas keputusan Musk itu, saham Twitter turun 6 persen dalam perdagangan yang diperpanjang pada hari yang sama.',
    category: 'Politics',
    authorId: 'user-xyz',
    authorName: 'Borning Mule',
    createdAt: '2026-06-13T05:25:00Z',
    votes: { up: ['user-1'], down: [] },
    score: 123,
    flags: [],
    commentsCount: 42,
    likesCount: 123,
    retweetsCount: 90,
    sharesCount: 12,
    starsCount: 237
  },
  {
    id: 'gist-2',
    type: 'gist',
    text: 'What Elon Musk told Twitter employees about layoffs, coming to office and more There still might be severe doubts about whether his takeover of Twitter will happen or not but that hasn\'t stopped Elon Musk sharing his plans for the social media platform.',
    category: 'Politics',
    authorId: 'user-abc',
    authorName: 'Michael Taeh',
    createdAt: '2026-06-13T05:20:00Z',
    votes: { up: ['user-2'], down: [] },
    score: 125,
    flags: [],
    commentsCount: 345,
    likesCount: 125,
    retweetsCount: 29,
    sharesCount: 12,
    starsCount: 862
  },
  {
    id: 'gist-3',
    type: 'gist',
    text: 'Ini bodyguardnya pak abe fatal banget malah ngefreeze gitu, kacau kacau. rest in peace shinzo abe',
    image: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&q=80&w=800',
    category: 'Event',
    authorId: 'user-def',
    authorName: 'Hodden Alexander',
    createdAt: '2026-06-13T04:29:00Z',
    votes: { up: ['user-3'], down: [] },
    score: 410,
    flags: [],
    commentsCount: 1,
    likesCount: 125,
    retweetsCount: 29,
    sharesCount: 12,
    starsCount: 862
  }
];

const DEFAULT_COMMENTS: CommentItem[] = [
  {
    id: 'com-seed-1',
    postId: 'gist-2',
    text: 'Tesla CEO Elon Musk Officially Terminates $44 Billion Twitter Deal — Twitter Threatens Lawsuit',
    authorId: 'user-seed-1',
    authorName: 'Sitti Rumjarum',
    createdAt: '2026-06-13T03:20:00Z',
    votes: { up: ['user-2'], down: [] },
    score: 125,
    flags: []
  },
  {
    id: 'com-1',
    postId: 'news-1',
    text: 'Incredible space flight. The side booster structural recovery was absolutely stunning to see live.',
    authorId: 'user-seed-2',
    authorName: 'Anon #319B',
    createdAt: '2026-06-12T03:10:00Z',
    votes: { up: ['user-1'], down: [] },
    score: 1,
    flags: []
  },
  {
    id: 'com-2',
    postId: 'news-2',
    text: 'AI regulations are highly required. The G7 summit establishing validation standards is a great milestone.',
    authorId: 'user-seed-3',
    authorName: 'Anon #A97E',
    createdAt: '2026-06-12T03:45:00Z',
    votes: { up: [], down: [] },
    score: 0,
    flags: []
  }
];

export default function App() {
  // --- Persistent Storage State ---
  const [clientId, setClientId] = useState<string>('');
  const [clientAnonName, setClientAnonName] = useState<string>('');
  const [copiedAnon, setCopiedAnon] = useState<boolean>(false);
  const [bannedUsers, setBannedUsers] = useState<string[]>([]);
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [gists, setGists] = useState<GistItem[]>([]);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [comments, setComments] = useState<CommentItem[]>([]);

  // --- Beautiful Toast Notifications State & Helper ---
  const [toasts, setToasts] = useState<{ id: string; message: string; type: 'success' | 'warning' | 'error' | 'info' }[]>([]);
  const addToast = (message: string, type: 'success' | 'warning' | 'error' | 'info' = 'info') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4500);
  };

  // --- Real-time Weather States ---
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [isWeatherLoading, setIsWeatherLoading] = useState<boolean>(true);
  const [isWeatherExpanded, setIsWeatherExpanded] = useState<boolean>(false);

  // --- UI Navigation State ---
  const [currentTab, setCurrentTab] = useState<'feed' | 'explore' | 'bookmarks' | 'profile'>('feed');
  const [feedSubTab, setFeedSubTab] = useState<'news' | 'gists' | 'headlines'>('news');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [sortOrder, setSortOrder] = useState<'latest' | 'trending'>('latest');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activePostId, setActivePostId] = useState<string | null>(null);
  const [searchResultTab, setSearchResultTab] = useState<'all' | 'news' | 'gists' | 'headlines'>('all');
  const [trendingTopicIndex, setTrendingTopicIndex] = useState<number>(0);

  // --- Clickable Zoomable Image Preview States ---
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [zoomScale, setZoomScale] = useState<number>(1);

  // --- Scrolling Reading Progress State ---
  const [readProgress, setReadProgress] = useState<number>(0);

  // --- Pull-To-Refresh State and Refs ---
  const [isRefreshingFeed, setIsRefreshingFeed] = useState<boolean>(false);
  const [pullAmount, setPullAmount] = useState<number>(0);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const startYRef = useRef<number>(0);
  const isAtTopRef = useRef<boolean>(false);

  // --- RSS Headlines States ---
  const [headlines, setHeadlines] = useState<any[]>([]);
  const [adminQueue, setAdminQueue] = useState<any[]>([]);
  const [rssSourceHealth, setRssSourceHealth] = useState<any>({});
  const [releaseIntervalMinutes, setReleaseIntervalMinutes] = useState<number>(3);
  const [isPollingRss, setIsPollingRss] = useState<boolean>(false);
  const [isReleasingItem, setIsReleasingItem] = useState<boolean>(false);
  const [rssPollOutput, setRssPollOutput] = useState<string[]>([]);

  // --- Modals / Creation State ---
  const [gistSectionTab, setGistSectionTab] = useState<'moment' | 'status'>('status');
  const [isCreateOpen, setIsCreateOpen] = useState<boolean>(false);
  const [createType, setCreateType] = useState<'gist' | 'news'>('gist');
  const [newGistText, setNewGistText] = useState<string>('');
  const [newGistCategory, setNewGistCategory] = useState<string>('Rumor');
  const [newGistImage, setNewGistImage] = useState<string>('');
  
  // --- bolbo custom states ---
  const [bolboTopics, setBolboTopics] = useState<Array<{ id: string, name: string, icon: string, color: string, badge: number }>>(() => {
    const saved = localStorage.getItem('bolbo_topics');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // use default
      }
    }
    return [
      { id: 'all', name: 'For You', icon: '💬', color: 'from-blue-600 via-indigo-500 to-purple-600', badge: 99 },
      { id: 'young-republicans', name: 'Young Republicans', icon: '🔴', color: 'from-red-500 via-rose-600 to-orange-500', badge: 15 },
      { id: 'wildfire-safety', name: 'Wildfire Safety', icon: '🔥', color: 'from-amber-600 to-orange-600', badge: 8 },
      { id: 'tech', name: 'Tech & AI', icon: '⚡', color: 'from-violet-500 to-fuchsia-500', badge: 4 },
      { id: 'politics', name: 'Politics', icon: '⚖️', color: 'from-emerald-500 to-teal-600', badge: 0 },
      { id: 'education', name: 'Education', icon: '🎓', color: 'from-cyan-500 to-blue-600', badge: 0 }
    ];
  });
  const [activeBolboTopicId, setActiveBolboTopicId] = useState<string>('all');
  const [isInlinePublisherExpanded, setIsInlinePublisherExpanded] = useState<boolean>(false);
  const [isAddTopicOpen, setIsAddTopicOpen] = useState<boolean>(false);
  const [newTopicName, setNewTopicName] = useState<string>('');
  const [newTopicEmoji, setNewTopicEmoji] = useState<string>('🏷️');
  const [bolboSubFilter, setBolboSubFilter] = useState<'foryou' | 'following' | 'spaces'>('foryou');

  // Trigger local storage persistence when topics list changes
  useEffect(() => {
    localStorage.setItem('bolbo_topics', JSON.stringify(bolboTopics));
  }, [bolboTopics]);

  
  const [newNewsTitle, setNewNewsTitle] = useState<string>('');
  const [newNewsBody, setNewNewsBody] = useState<string>('');
  const [newNewsCategory, setNewNewsCategory] = useState<string>('Politics');
  const [newNewsImage, setNewNewsImage] = useState<string>('');
  const [newNewsSourceLabel, setNewNewsSourceLabel] = useState<string>('');
  const [newNewsSourceLink, setNewNewsSourceLink] = useState<string>('');
  
  const [newCommentText, setNewCommentText] = useState<string>('');

  // --- Developer/Admin Panel States ---
  const [isAdminMode, setIsAdminMode] = useState<boolean>(false);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem('public_square_admin_auth') === 'true';
  });
  const [adminUsername, setAdminUsername] = useState<string>('');
  const [adminPassword, setAdminPassword] = useState<string>('');
  const [adminAuthError, setAdminAuthError] = useState<string>('');
  const [searchFilterAdmin, setSearchFilterAdmin] = useState<string>('');
  const [systemLogs, setSystemLogs] = useState<string[]>([]);

  // --- Auto-Hide & Rate-Limiting/Spam States ---
  const [revealedItems, setRevealedItems] = useState<string[]>([]);
  const [bannedInputId, setBannedInputId] = useState<string>('');
  const [recentActionCount, setRecentActionCount] = useState<number>(0);

  // --- Real-time Weather Data Fetching ---
  useEffect(() => {
    const fetchWeather = async (latitude: number, longitude: number, locationName: string) => {
      try {
        setIsWeatherLoading(true);
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&temperature_unit=celsius&wind_speed_unit=kmh`;
        const res = await fetch(url);
        if (!res.ok) throw new Error("Weather fetch failed");
        const data = await res.json();
        const current = data.current;
        const now = new Date();
        const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        
        let hours = now.getHours();
        const minutes = now.getMinutes().toString().padStart(2, '0');
        const ampm = hours >= 12 ? 'pm' : 'am';
        hours = hours % 12;
        hours = hours ? hours : 12;
        const timeStr = `${hours.toString().padStart(2, '0')}:${minutes} ${ampm}`;

        setWeatherData({
          temp: Math.round(current.temperature_2m),
          realFeel: Math.round(current.apparent_temperature),
          humidity: current.relative_humidity_2m,
          windSpeed: Math.round(current.wind_speed_10m),
          weatherCode: current.weather_code,
          dayOfWeek: days[now.getDay()],
          timeStr,
          locationName
        });
      } catch (err) {
        console.error("Error fetching live weather:", err);
        const now = new Date();
        const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        let hours = now.getHours();
        const minutes = now.getMinutes().toString().padStart(2, '0');
        const ampm = hours >= 12 ? 'pm' : 'am';
        hours = hours % 12;
        hours = hours ? hours : 12;
        const timeStr = `${hours.toString().padStart(2, '0')}:${minutes} ${ampm}`;

        setWeatherData({
          temp: 24,
          realFeel: 16,
          humidity: 51,
          windSpeed: 7,
          weatherCode: 3,
          dayOfWeek: days[now.getDay()],
          timeStr,
          locationName: "Lagos, NG"
        });
      } finally {
        setIsWeatherLoading(false);
      }
    };

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          fetchWeather(position.coords.latitude, position.coords.longitude, "My Location");
        },
        () => {
          fetchWeather(6.5244, 3.3792, "Lagos, Nigeria");
        },
        { timeout: 7000 }
      );
    } else {
      fetchWeather(6.5244, 3.3792, "Lagos, Nigeria");
    }
  }, []);

  // Initialize Anonymous Client & Data
  useEffect(() => {
    // 1. Get or Generate Anonymous Client ID
    let storedId = localStorage.getItem('public_square_anon_id');
    if (!storedId) {
      storedId = generateUUID();
      localStorage.setItem('public_square_anon_id', storedId);
    }
    setClientId(storedId);
    setClientAnonName(generateAnonName(storedId));

    // 2. Load Bookmarks
    const storedBookmarks = localStorage.getItem('public_square_bookmarks');
    if (storedBookmarks) {
      setBookmarks(JSON.parse(storedBookmarks));
    }

    // 3. Load Banned Users
    const storedBanned = localStorage.getItem('public_square_banned_ids');
    if (storedBanned) {
      setBannedUsers(JSON.parse(storedBanned));
    }

    // 4. Load Gists
    const storedGists = localStorage.getItem('public_square_gists');
    if (storedGists) {
      setGists(JSON.parse(storedGists));
    } else {
      setGists(DEFAULT_GISTS);
      localStorage.setItem('public_square_gists', JSON.stringify(DEFAULT_GISTS));
    }
    fetchGists();

    // 5. Load News
    const storedNews = localStorage.getItem('public_square_news');
    if (storedNews) {
      setNews(JSON.parse(storedNews));
    } else {
      setNews(DEFAULT_NEWS);
      localStorage.setItem('public_square_news', JSON.stringify(DEFAULT_NEWS));
    }
    fetchNews();

    // 6. Load Comments
    const storedComments = localStorage.getItem('public_square_comments');
    if (storedComments) {
      setComments(JSON.parse(storedComments));
    } else {
      setComments(DEFAULT_COMMENTS);
      localStorage.setItem('public_square_comments', JSON.stringify(DEFAULT_COMMENTS));
    }
    fetchComments();

    // 7. Calculate initial rate limit count
    const storedActions = localStorage.getItem('public_square_user_actions') || '[]';
    try {
      const parsed: string[] = JSON.parse(storedActions);
      const oneHourAgo = Date.now() - 60 * 60 * 1000;
      const recent = parsed.filter(t => new Date(t).getTime() > oneHourAgo);
      setRecentActionCount(recent.length);
    } catch (err) {
      setRecentActionCount(0);
    }

    addLog('System initialized. Client set to ' + generateAnonName(storedId));
  }, []);

  const fetchHeadlines = async () => {
    try {
      const res = await fetch('/api/headlines');
      const data = await res.json();
      if (data.status === 'success') {
        setHeadlines(data.releasedHeadlines);
      }
    } catch (err) {
      console.error('Failed to fetch headlines:', err);
    }
  };

  const fetchNews = async () => {
    try {
      const res = await fetch('/api/news');
      const data = await res.json();
      if (data.status === 'success' && data.news) {
        setNews(data.news);
        localStorage.setItem('public_square_news', JSON.stringify(data.news));
      }
    } catch (err) {
      console.error('Failed to fetch news:', err);
    }
  };

  const fetchGists = async () => {
    try {
      const res = await fetch('/api/gists');
      const data = await res.json();
      if (data.status === 'success' && data.gists) {
        setGists(data.gists);
        localStorage.setItem('public_square_gists', JSON.stringify(data.gists));
      }
    } catch (err) {
      console.error('Failed to fetch gists:', err);
    }
  };

  const fetchComments = async () => {
    try {
      const res = await fetch('/api/comments');
      const data = await res.json();
      if (data.status === 'success' && data.comments) {
        setComments(data.comments);
        localStorage.setItem('public_square_comments', JSON.stringify(data.comments));
      }
    } catch (err) {
      console.error('Failed to fetch comments:', err);
    }
  };

  const fetchAdminQueue = async () => {
    try {
      const res = await fetch('/api/headlines/admin-queue');
      const data = await res.json();
      if (data.status === 'success') {
        setAdminQueue(data.ingestedQueue);
        setRssSourceHealth(data.sourceHealth);
        setReleaseIntervalMinutes(data.releaseIntervalMinutes || 3);
      }
    } catch (err) {
      console.error('Failed to fetch admin queue:', err);
    }
  };

  const triggerForceRssPoll = async () => {
    setIsPollingRss(true);
    setRssPollOutput(['Connecting and running Nigerian RSS feed polling parser...']);
    try {
      const res = await fetch('/api/headlines/poll', { method: 'POST' });
      const data = await res.json();
      setIsPollingRss(false);
      if (data.status === 'success') {
        setRssPollOutput(data.logs || ['Done!']);
        addLog('ADMIN: Forced manual RSS headline polling successful.');
        fetchHeadlines();
        fetchAdminQueue();
      } else {
        setRssPollOutput([`Error: ${data.message}`]);
      }
    } catch (err: any) {
      setIsPollingRss(false);
      setRssPollOutput([`Network error: ${err.message || err}`]);
    }
  };

  const triggerForceRelease = async () => {
    setIsReleasingItem(true);
    try {
      const res = await fetch('/api/headlines/release', { method: 'POST' });
      const data = await res.json();
      setIsReleasingItem(false);
      if (data.status === 'success') {
        addLog(`ADMIN: Forced manual release of headline: ${data.item.title}`);
        fetchHeadlines();
        fetchAdminQueue();
      } else {
        addToast(`Release failed: ${data.message}`, 'error');
      }
    } catch (err: any) {
      setIsReleasingItem(false);
      addToast(`Network error releasing item: ${err.message || err}`, 'error');
    }
  };

  const updateReleaseInterval = async (minutes: number) => {
    try {
      const res = await fetch('/api/headlines/set-interval', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ minutes })
      });
      const data = await res.json();
      if (data.status === 'success') {
        setReleaseIntervalMinutes(minutes);
        addLog(`ADMIN: Updated release worker speed to every ${minutes} minutes.`);
      }
    } catch (err) {
      console.error('Failed to change release interval:', err);
    }
  };

  // Real-time synchronization loop
  useEffect(() => {
    fetchHeadlines();
    fetchAdminQueue();
    fetchNews();
    fetchGists();
    fetchComments();
    
    let tickCount = 0;
    const interval = setInterval(() => {
      tickCount++;
      // Poll news, gists and comments every 4 seconds
      fetchNews();
      fetchGists();
      fetchComments();
      
      // Poll headlines and admin queue every 16 seconds (every 4th tick of 4s)
      if (tickCount % 4 === 0) {
        fetchHeadlines();
        fetchAdminQueue();
      }
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  // Animating trending search terms inside placeholder cycler
  useEffect(() => {
    const cycle = setInterval(() => {
      setTrendingTopicIndex((prev) => (prev + 1) % TRENDING_SEARCH_SUGGESTIONS.length);
    }, 2800);
    return () => clearInterval(cycle);
  }, []);

  // Reset preview states and reading progress when switching active posts
  useEffect(() => {
    setReadProgress(0);
    setZoomScale(1);
    setPreviewImage(null);
  }, [activePostId]);

  const handleArticleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const target = e.currentTarget;
    const scrollTop = target.scrollTop;
    const scrollHeight = target.scrollHeight;
    const clientHeight = target.clientHeight;
    const totalScroll = scrollHeight - clientHeight;
    if (totalScroll > 0) {
      const percentage = (scrollTop / totalScroll) * 100;
      setReadProgress(Math.min(percentage, 100));
    } else {
      setReadProgress(0);
    }
  };

  // --- Pull-To-Refresh Gesture Listeners ---
  const handleDragStart = (y: number, scrollTop: number) => {
    if (isRefreshingFeed || activePostId) return;
    if (scrollTop <= 2) {
      isAtTopRef.current = true;
      startYRef.current = y;
      setIsDragging(true);
    } else {
      isAtTopRef.current = false;
    }
  };

  const handleDragMove = (y: number) => {
    if (!isDragging || !isAtTopRef.current) return;
    const diff = y - startYRef.current;
    if (diff > 5) {
      // Premium logarithmic drag resistance equation
      const resistance = 0.35;
      const amount = Math.min(diff * resistance, 95);
      setPullAmount(amount);
    } else {
      setPullAmount(0);
    }
  };

  const handleDragEnd = async () => {
    if (!isDragging) return;
    setIsDragging(false);

    if (pullAmount >= 45) {
      setIsRefreshingFeed(true);
      setPullAmount(52); // Settle slightly for loader display

      addLog("Syncing public and RSS feed channels...");
      try {
        // Poll new headlines automatically to make the refresh realistic and real!
        // This fires the actual backend RSS parser to query for fresh headlines
        fetch('/api/headlines/poll', { method: 'POST' }).catch(() => {});

        // Fetch local DB datasets
        await Promise.all([
          fetchHeadlines(),
          fetchAdminQueue(),
          fetchNews(),
          fetchGists(),
          fetchComments()
        ]);

        await new Promise((resolve) => setTimeout(resolve, 1100)); // Buttery smooth hold
        addLog("Feed stream updated successfully.");
      } catch (err: any) {
        console.error("Failed to refresh feed channels:", err);
      } finally {
        setIsRefreshingFeed(false);
        setPullAmount(0);
      }
    } else {
      setPullAmount(0);
    }
  };

  const onTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const scrollTop = e.currentTarget.scrollTop;
    handleDragStart(e.touches[0].clientY, scrollTop);
  };

  const onTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    const scrollTop = e.currentTarget.scrollTop;
    if (scrollTop <= 2 && isDragging) {
      const currentY = e.touches[0].clientY;
      if (currentY > startYRef.current) {
        if (e.cancelable) e.preventDefault();
      }
      handleDragMove(currentY);
    }
  };

  const onTouchEnd = () => {
    handleDragEnd();
  };

  const onMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    // Only drag with left mouse click
    if (e.button !== 0) return;
    const scrollTop = e.currentTarget.scrollTop;
    handleDragStart(e.clientY, scrollTop);
  };

  const onMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isDragging) {
      handleDragMove(e.clientY);
    }
  };

  const onMouseUp = () => {
    handleDragEnd();
  };

  const onMouseLeave = () => {
    if (isDragging) {
      handleDragEnd();
    }
  };

  const addLog = (message: string) => {
    const time = new Date().toLocaleTimeString();
    setSystemLogs(prev => [`[${time}] ${message}`, ...prev.slice(0, 24)]);
  };

  const handleCopyAnonId = () => {
    if (!clientAnonName) return;
    navigator.clipboard.writeText(clientAnonName);
    setCopiedAnon(true);
    addLog(`Copied anonymous identifier ${clientAnonName} to clipboard.`);
    setTimeout(() => {
      setCopiedAnon(false);
    }, 2000);
  };

  const verifyRateLimitAndSpam = (textToCheck: string): boolean => {
    // 1. Spam check
    if (checkSpamText(textToCheck)) {
      addToast('Spam Intercepted: Your content contains language flagged by our community standard filters (unsolicited promotion / keywords). Please submit high-quality community observations.', 'warning');
      addLog(`SECURITY WARNING: Spam attempt blocked from anonymous client ID ${clientId}`);
      return false;
    }

    // 2. Rate limit check (max 5 posts/hour) - unified for posts and comments
    const storedTimestamps = localStorage.getItem('public_square_user_actions') || '[]';
    let timestamps: string[] = [];
    try {
      timestamps = JSON.parse(storedTimestamps);
    } catch (e) {
      timestamps = [];
    }
    
    const now = Date.now();
    const oneHourAgo = now - 60 * 60 * 1000;
    
    // Filter to last 60 minutes
    const recentActions = timestamps.filter(t => new Date(t).getTime() > oneHourAgo);
    
    if (recentActions.length >= 5) {
      addToast('Hourly Community Guard: You have reached the rate limit of 5 submissions per hour per user/device. Please wait before broadcasting more content.', 'error');
      addLog(`SECURITY REGULATION: Rate limit blocked anonymous client ID ${clientId}`);
      return false;
    }
    
    // Append and save
    const updated = [...recentActions, new Date().toISOString()];
    localStorage.setItem('public_square_user_actions', JSON.stringify(updated));
    setRecentActionCount(updated.length);
    return true;
  };

  const handleSetFeedSubTab = (subTab: 'news' | 'gists' | 'headlines') => {
    setFeedSubTab(subTab);
    setActivePostId(null);
    setCategoryFilter('All');
  };

  // Helper trigger to write updates to localStorage
  const saveGists = (updatedGists: GistItem[]) => {
    setGists(updatedGists);
    localStorage.setItem('public_square_gists', JSON.stringify(updatedGists));
  };

  const saveNews = (updatedNews: NewsItem[]) => {
    setNews(updatedNews);
    localStorage.setItem('public_square_news', JSON.stringify(updatedNews));
  };

  const saveComments = (updatedComments: CommentItem[]) => {
    setComments(updatedComments);
    localStorage.setItem('public_square_comments', JSON.stringify(updatedComments));
  };

  const handleToggleBookmark = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    let updated: string[];
    if (bookmarks.includes(id)) {
      updated = bookmarks.filter(b => b !== id);
      addLog(`Removed bookmark: ${id}`);
    } else {
      updated = [...bookmarks, id];
      addLog(`Added bookmark: ${id}`);
    }
    setBookmarks(updated);
    localStorage.setItem('public_square_bookmarks', JSON.stringify(updated));
  };

  // Switch identity logic (Developer-only, great for testing feeds and threading!)
  const handleRegenerateIdentity = () => {
    const newId = generateUUID();
    localStorage.setItem('public_square_anon_id', newId);
    setClientId(newId);
    const newName = generateAnonName(newId);
    setClientAnonName(newName);
    addLog(`Identity regenerated to ${newName}`);
  };

  // Reset core database to defaults
  const handleResetDatabase = () => {
    localStorage.removeItem('public_square_gists');
    localStorage.removeItem('public_square_news');
    localStorage.removeItem('public_square_comments');
    localStorage.removeItem('public_square_bookmarks');
    localStorage.removeItem('public_square_banned_ids');
    setGists(DEFAULT_GISTS);
    setNews(DEFAULT_NEWS);
    setComments(DEFAULT_COMMENTS);
    setBookmarks([]);
    setBannedUsers([]);
    setActivePostId(null);
    setCategoryFilter('All');
    setCurrentTab('feed');
    addLog('Database reset to initial mockup values successfully.');
  };

  // Upvote/Downvote Engine
  const handleVote = (itemId: string, itemType: 'news' | 'gist' | 'comment', direction: 'up' | 'down', e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    
    if (bannedUsers.includes(clientId)) {
      addToast('Your device has been community-flagged or restricted from interacting due to toxic behavior.', 'error');
      return;
    }

    if (itemType === 'gist') {
      const updated = gists.map(item => {
        if (item.id === itemId) {
          const upArr = item.votes.up.filter(id => id !== clientId);
          const downArr = item.votes.down.filter(id => id !== clientId);
          if (direction === 'up') {
            if (!item.votes.up.includes(clientId)) upArr.push(clientId);
          } else {
            if (!item.votes.down.includes(clientId)) downArr.push(clientId);
          }
          const score = upArr.length - downArr.length;
          return { ...item, votes: { up: upArr, down: downArr }, score };
        }
        return item;
      });
      saveGists(updated);
      addLog(`Voted ${direction} on Gist: ${itemId}`);

      // Synchronize with server in real-time
      fetch('/api/gists/vote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gistId: itemId, direction, clientId })
      }).then(res => res.json()).then(data => {
        if (data.status === 'success') {
          fetchGists();
        }
      }).catch(err => console.error('Failed to sync vote on gist:', err));

    } else if (itemType === 'news') {
      const updated = news.map(item => {
        if (item.id === itemId) {
          const upArr = item.votes.up.filter(id => id !== clientId);
          const downArr = item.votes.down.filter(id => id !== clientId);
          if (direction === 'up') {
            if (!item.votes.up.includes(clientId)) upArr.push(clientId);
          } else {
            if (!item.votes.down.includes(clientId)) downArr.push(clientId);
          }
          const score = upArr.length - downArr.length;
          return { ...item, votes: { up: upArr, down: downArr }, score };
        }
        return item;
      });
      saveNews(updated);
      addLog(`Voted ${direction} on News: ${itemId}`);

      // Synchronize with server in real-time
      fetch('/api/news/vote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newsId: itemId, direction, clientId })
      }).then(res => res.json()).then(data => {
        if (data.status === 'success') {
          fetchNews();
        }
      }).catch(err => console.error('Failed to sync vote on news:', err));
    } else {
      // Comment vote
      const updated = comments.map(item => {
        if (item.id === itemId) {
          const upArr = item.votes.up.filter(id => id !== clientId);
          const downArr = item.votes.down.filter(id => id !== clientId);
          if (direction === 'up') {
            if (!item.votes.up.includes(clientId)) upArr.push(clientId);
          } else {
            if (!item.votes.down.includes(clientId)) downArr.push(clientId);
          }
          const score = upArr.length - downArr.length;
          return { ...item, votes: { up: upArr, down: downArr }, score };
        }
        return item;
      });
      saveComments(updated);
      addLog(`Voted ${direction} on Comment: ${itemId}`);
    }
  };

  // Flag Report Engine
  const handleFlag = (itemId: string, itemType: 'news' | 'gist' | 'comment', e?: React.MouseEvent) => {
    if (e) e.stopPropagation();

    const confirmed = window.confirm('Are you sure you want to report this content for community guidelines violation? Excessive reports auto-hide the post.');
    if (!confirmed) return;

    if (itemType === 'gist') {
      const updated = gists.map(item => {
        if (item.id === itemId) {
          const flags = item.flags.includes(clientId) ? item.flags : [...item.flags, clientId];
          return { ...item, flags };
        }
        return item;
      });
      saveGists(updated);
      addLog(`Flagged Gist: ${itemId}`);

      fetch('/api/gists/flag', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gistId: itemId, clientId })
      }).then(res => res.json()).then(data => {
        if (data.status === 'success') {
          fetchGists();
        }
      }).catch(err => console.error('Failed to sync flag on gist:', err));
    } else if (itemType === 'news') {
      const updated = news.map(item => {
        if (item.id === itemId) {
          const flags = item.flags.includes(clientId) ? item.flags : [...item.flags, clientId];
          return { ...item, flags };
        }
        return item;
      });
      saveNews(updated);
      addLog(`Flagged News: ${itemId}`);

      // Synchronize with server in real-time
      fetch('/api/news/flag', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newsId: itemId, clientId })
      }).then(res => res.json()).then(data => {
        if (data.status === 'success') {
          fetchNews();
        }
      }).catch(err => console.error('Failed to sync flag on news:', err));
    } else {
      const updated = comments.map(item => {
        if (item.id === itemId) {
          const flags = item.flags.includes(clientId) ? item.flags : [...item.flags, clientId];
          return { ...item, flags };
        }
        return item;
      });
      saveComments(updated);
      addLog(`Flagged Comment: ${itemId}`);
    }
    addToast('Thank you. Post flagged successfully. Community moderation algorithms have logged this report.', 'success');
  };

  // Create Gist Post Form Handler
  const handleCreateGist = (e: React.FormEvent) => {
    e.preventDefault();
    if (bannedUsers.includes(clientId)) {
      addToast('This device ID has been restricted from posting due to community code violations.', 'error');
      return;
    }

    if (!newGistText.trim()) {
      addToast('Gist content cannot be blank.', 'info');
      return;
    }

    if (newGistText.length > 500) {
      addToast('Content exceeds the 500 characters threshold limit.', 'warning');
      return;
    }

    if (!verifyRateLimitAndSpam(newGistText)) {
      return;
    }

    const newGist: GistItem = {
      id: 'gist-' + Date.now(),
      type: 'gist',
      text: newGistText.trim(),
      image: newGistImage.trim() || undefined,
      category: newGistCategory,
      authorId: clientId,
      authorName: clientAnonName,
      createdAt: new Date().toISOString(),
      votes: { up: [clientId], down: [] },
      score: 1,
      flags: [],
      commentsCount: 0
    };

    saveGists([newGist, ...gists]);
    addLog(`Posted new Gist: ${newGist.id}`);

    // Sync with remote server API
    fetch('/api/gists', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ gist: newGist })
    }).then(res => res.json()).then(data => {
      if (data.status === 'success') {
        fetchGists();
      }
    }).catch(err => console.error('Failed to sync new gist with server:', err));
    
    // Clear & Close
    setNewGistText('');
    setNewGistImage('');
    setIsCreateOpen(false);
  };

  // Create News Article Form Handler
  const handleCreateNews = (e: React.FormEvent) => {
    e.preventDefault();
    if (bannedUsers.includes(clientId)) {
      addToast('This device ID has been restricted from creating news.', 'error');
      return;
    }

    if (!newNewsTitle.trim() || !newNewsBody.trim()) {
      addToast('News title and body cannot be left blank.', 'info');
      return;
    }

    if (!verifyRateLimitAndSpam(newNewsTitle + " " + newNewsBody)) {
      return;
    }

    const newArticle: NewsItem = {
      id: 'news-' + Date.now(),
      type: 'news',
      title: newNewsTitle.trim(),
      body: newNewsBody.trim(),
      image: newNewsImage.trim() || 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&q=80&w=800',
      category: newNewsCategory,
      sourceLabel: newNewsSourceLabel.trim() || 'Community Source',
      sourceLink: newNewsSourceLink.trim() || undefined,
      authorId: clientId,
      authorName: clientAnonName,
      createdAt: new Date().toISOString(),
      votes: { up: [clientId], down: [] },
      score: 1,
      flags: [],
      commentsCount: 0,
      readTime: `${Math.max(2, Math.ceil(newNewsBody.split(' ').length / 150))} min read`
    };

    saveNews([newArticle, ...news]);
    addLog(`Posted new Community News article: ${newArticle.id}`);

    // Synchronize with server in real-time
    fetch('/api/news', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newArticle)
    }).then(res => res.json()).then(data => {
      if (data.status === 'success') {
        fetchNews();
      }
    }).catch(err => console.error('Failed to sync new news with server:', err));

    // Clear & Close
    setNewNewsTitle('');
    setNewNewsBody('');
    setNewNewsImage('');
    setNewNewsSourceLabel('');
    setNewNewsSourceLink('');
    setIsCreateOpen(false);
  };

  // Submit Comment Handler
  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePostId) return;

    if (bannedUsers.includes(clientId)) {
      addToast('Your device has been muted by the community network.', 'error');
      return;
    }

    if (!newCommentText.trim()) return;

    if (!verifyRateLimitAndSpam(newCommentText)) {
      return;
    }

    const newComment: CommentItem = {
      id: 'com-' + Date.now(),
      postId: activePostId,
      text: newCommentText.trim(),
      authorId: clientId,
      authorName: clientAnonName,
      createdAt: new Date().toISOString(),
      votes: { up: [clientId], down: [] },
      score: 1,
      flags: []
    };

    const updatedComments = [...comments, newComment];
    saveComments(updatedComments);

    // Update commentsCount metric in relative feed
    const isGist = gists.some(g => g.id === activePostId);
    if (isGist) {
      saveGists(gists.map(g => g.id === activePostId ? { ...g, commentsCount: g.commentsCount + 1 } : g));
    } else {
      saveNews(news.map(n => n.id === activePostId ? { ...n, commentsCount: n.commentsCount + 1 } : n));
    }

    // Sync comment to server database
    fetch('/api/comments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newComment)
    }).then(res => res.json()).then(data => {
      if (data.status === 'success') {
        fetchComments();
        fetchGists(); // Refresh commentsCount metrics
        fetchNews();
      }
    }).catch(err => console.error('Failed to sync new comment with server:', err));

    addLog(`Commented on active post: ${activePostId}`);
    setNewCommentText('');
  };

  // --- Filter and Sort Feeds Computations ---
  // High-precision Time-decay Trending Algorithm
  // - considers votes of the post (weighted and age-decayed for posts > 24 hours)
  // - considers active comments received within the strict last 24 hours timeframe
  const getTrendingScore = (item: GistItem | NewsItem) => {
    const now = Date.now();
    const postTime = new Date(item.createdAt).getTime();
    const ageInHours = Math.max(0.1, (now - postTime) / (3600 * 1000));

    // Strict 24-hour window count for comments
    const recentComments = comments.filter(c => 
      c.postId === item.id && 
      (now - new Date(c.createdAt).getTime() <= 24 * 60 * 60 * 1000)
    ).length;

    // Since upvotes don't have individual timestamps, we assume all upvotes of posts 
    // within 24 hours are recent, while older posts decay exponentially to prevent stale content sticking.
    let recentVotes = 0;
    if (ageInHours <= 24) {
      recentVotes = item.score;
    } else {
      recentVotes = item.score / Math.pow(ageInHours / 24, 1.8);
    }

    // Ultimate score: 4.0 weighted ratio for recent comments, 2.0 weighted ratio for recent upvotes
    return (recentVotes * 2) + (recentComments * 4);
  };

  const filteredGists = gists.filter(item => {
    // 1. Filter by Active Bolbo Topic
    const activeTopic = bolboTopics.find(t => t.id === activeBolboTopicId);
    if (activeTopic && activeTopic.id !== 'all') {
      const topicNorm = activeTopic.name.toLowerCase();
      if (activeTopic.id === 'young-republicans') {
        // Cynthia's wildfire post or events show here
        if (item.category !== 'Event' && !item.text.toLowerCase().includes('wildfire') && item.category !== 'Young Republicans') return false;
      } else if (activeTopic.id === 'wildfire-safety') {
        if (!item.text.toLowerCase().includes('wildfire') && item.category !== 'Wildfire Safety') return false;
      } else if (activeTopic.id === 'tech') {
        if (item.category.toLowerCase() !== 'technology' && item.category.toLowerCase() !== 'tech' && !item.text.toLowerCase().includes('musk') && !item.text.toLowerCase().includes('twitter') && !item.text.toLowerCase().includes('apple')) return false;
      } else if (activeTopic.id === 'politics') {
        if (item.category.toLowerCase() !== 'politics') return false;
      } else if (activeTopic.id === 'education') {
        if (item.category.toLowerCase() !== 'education') return false;
      } else {
        // Dynamic Custom Topic! Match by category name
        if (item.category.toLowerCase() !== topicNorm) return false;
      }
    } else {
      // Fallback to standard category filter when on 'All/For You' view
      if (categoryFilter !== 'All' && item.category !== categoryFilter) return false;
    }

    // 2. Search query matching
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      if (!item.text.toLowerCase().includes(q) && !item.category.toLowerCase().includes(q)) return false;
    }
    // 3. Moment vs Status filter
    if (gistSectionTab === 'moment') {
      return !!item.image;
    }
    return true;
  }).sort((a, b) => {
    if (sortOrder === 'trending') {
      return getTrendingScore(b) - getTrendingScore(a);
    }
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  const filteredNews = news.filter(item => {
    // 1. Filter Category
    if (categoryFilter !== 'All' && item.category !== categoryFilter) return false;
    // 2. Search query matching
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      if (!item.title.toLowerCase().includes(q) && 
          !item.body.toLowerCase().includes(q) && 
          !item.category.toLowerCase().includes(q)) return false;
    }
    return true;
  }).sort((a, b) => {
    if (sortOrder === 'trending') {
      return getTrendingScore(b) - getTrendingScore(a);
    }
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  // Headlines list calculation
  const filteredHeadlines = headlines.filter(item => {
    // 1. Filter Category
    if (categoryFilter !== 'All' && item.category !== categoryFilter) return false;
    // 2. Search query matching
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      if (!item.title.toLowerCase().includes(q) && 
          !item.body.toLowerCase().includes(q) && 
          !item.category.toLowerCase().includes(q)) return false;
    }
    return true;
  }).sort((a, b) => {
    if (sortOrder === 'trending') {
      const scoreA = (a.commentsCount || comments.filter(c => c.postId === a.id).length);
      const scoreB = (b.commentsCount || comments.filter(c => c.postId === b.id).length);
      return scoreB - scoreA;
    }
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  // Headline list for sidebar or news widgets (Middle search screen)
  const trendyNewsList = [...news].sort((a, b) => getTrendingScore(b) - getTrendingScore(a));

  // Matched arrays for global real-time search filtering across News, Gists, and Headlines
  const query = searchQuery.trim().toLowerCase();
  const matchedNews = news.filter(item => {
    if (!query) return false;
    return item.title.toLowerCase().includes(query) || 
           item.body.toLowerCase().includes(query) || 
           item.category.toLowerCase().includes(query) ||
           (item.sourceLabel && item.sourceLabel.toLowerCase().includes(query));
  });

  const matchedGists = gists.filter(item => {
    if (!query) return false;
    return item.text.toLowerCase().includes(query) || 
           item.category.toLowerCase().includes(query) ||
           item.authorName.toLowerCase().includes(query);
  });

  const matchedHeadlines = headlines.filter(item => {
    if (!query) return false;
    return item.title.toLowerCase().includes(query) || 
           (item.body && item.body.toLowerCase().includes(query)) || 
           item.category.toLowerCase().includes(query) ||
           (item.sourceLabel && item.sourceLabel.toLowerCase().includes(query));
  });

  const newsWithAds = insertAdSlots(filteredNews);
  const gistsWithAds = insertAdSlots(filteredGists);
  const headlinesWithAds = insertAdSlots(filteredHeadlines);

  const totalMatchCount = matchedNews.length + matchedGists.length + matchedHeadlines.length;

  // Find active post details
  const activePost = [...news, ...gists, ...headlines].find(item => item.id === activePostId);
  const activePostComments = comments.filter(c => c.postId === activePostId);

  // --- Admin Logic ---
  const handleAdminBanId = (id: string) => {
    let updated: string[];
    if (bannedUsers.includes(id)) {
      updated = bannedUsers.filter(b => b !== id);
      addLog(`ADMIN: Unbanned client ID ${id}`);
    } else {
      updated = [...bannedUsers, id];
      addLog(`ADMIN: Banned client ID ${id}`);
    }
    setBannedUsers(updated);
    localStorage.setItem('public_square_banned_ids', JSON.stringify(updated));
  };

  const handleAdminDeletePost = (id: string, itemType: 'news' | 'gist' | 'comment') => {
    if (itemType === 'comment') {
      const commentObj = comments.find(c => c.id === id);
      if (commentObj) {
        const pId = commentObj.postId;
        if (gists.some(g => g.id === pId)) {
          saveGists(gists.map(g => g.id === pId ? { ...g, commentsCount: Math.max(0, g.commentsCount - 1) } : g));
        } else {
          saveNews(news.map(n => n.id === pId ? { ...n, commentsCount: Math.max(0, n.commentsCount - 1) } : n));
        }
      }
      saveComments(comments.filter(c => c.id !== id));
      addLog(`ADMIN: Permanently deleted comment ${id}`);

      // Synchronize with server in real-time
      fetch('/api/comments/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      }).then(res => res.json()).then(data => {
        if (data.status === 'success') {
          fetchComments();
          fetchGists();
          fetchNews();
        }
      }).catch(err => console.error('Failed to sync comment delete:', err));
    } else if (gists.some(g => g.id === id)) {
      saveGists(gists.filter(g => g.id !== id));
      addLog(`ADMIN: Permanently deleted gist ${id}`);

      // Synchronize with server in real-time
      fetch('/api/gists/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      }).then(res => res.json()).then(data => {
        if (data.status === 'success') {
          fetchGists();
        }
      }).catch(err => console.error('Failed to sync gist delete:', err));
    } else {
      saveNews(news.filter(n => n.id !== id));
      addLog(`ADMIN: Permanently deleted news ${id}`);

      // Synchronize with server in real-time
      fetch('/api/news/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      }).then(res => res.json()).then(data => {
        if (data.status === 'success') {
          fetchNews();
        }
      }).catch(err => console.error('Failed to sync news delete:', err));
    }
    if (activePostId === id) setActivePostId(null);
  };

  const handleAdminDismissFlags = (id: string, itemType: 'news' | 'gist' | 'comment') => {
    if (itemType === 'comment') {
      saveComments(comments.map(c => c.id === id ? { ...c, flags: [] } : c));
      addLog(`ADMIN: Cleared report flags on comment ${id}`);
    } else if (gists.some(g => g.id === id)) {
      saveGists(gists.map(g => g.id === id ? { ...g, flags: [] } : g));
      addLog(`ADMIN: Cleared report flags on gist ${id}`);
    } else {
      saveNews(news.map(n => n.id === id ? { ...n, flags: [] } : n));
      addLog(`ADMIN: Cleared report flags on article ${id}`);
    }

    // Synchronize flag dismissal with server
    fetch('/api/admin/dismiss', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, itemType })
    }).then(res => res.json()).then(data => {
      if (data.status === 'success') {
        fetchComments();
        fetchGists();
        fetchNews();
      }
    }).catch(err => console.error('Failed to sync flag dismissal:', err));
  };

  const isItemCollapsed = (item: { score: number; flags: string[] }) => {
    return item.score < -5 || item.flags.length > 5;
  };

  const renderCollapsedPlaceholder = (item: { id: string; score: number; flags: string[] }, typeLabel: string = "Content") => {
    return (
      <div key={item.id} className="bg-slate-50/95 border border-slate-200 p-3 rounded-2xl flex items-center justify-between text-xs text-slate-500 font-semibold shadow-xs select-none animate-fade-in w-full text-left">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
          <span className="text-[11px] text-slate-600">Collapsed due to low rating or reports (Score: {item.score}, Flags: {item.flags.length})</span>
        </div>
        <button 
          onClick={(e) => {
            e.stopPropagation();
            setRevealedItems(prev => [...prev, item.id]);
          }}
          className="px-2.5 py-1 bg-white hover:bg-slate-50 text-blue-600 border border-slate-200 cursor-pointer rounded-lg text-[10px] font-bold transition shadow-xs hover:border-slate-350 shrink-0"
        >
          Show anyway
        </button>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      
      {/* Top Header Banner for Workspace Info */}
      <header className="bg-slate-900/90 border-b border-slate-800 backdrop-blur px-6 py-4 flex flex-wrap items-center justify-between gap-4 z-40 sticky top-0">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 text-white p-2 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/10">
            <Newspaper className="w-6 h-6 stroke-[2.5]" id="app-logo-icon" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
              Public Square <span className="text-xs font-semibold px-2 py-0.5 bg-blue-500/10 text-blue-400 rounded-full border border-blue-500/20">Mobile MVP</span>
            </h1>
            <p className="text-xs text-slate-400">Anonymous Gists & News Discussion Portal</p>
          </div>
        </div>

        {/* Global Toolbar / Quick Switch */}
        <div className="flex items-center gap-2 flex-wrap text-sm">
          <div className="bg-slate-800/80 border border-slate-700 rounded-lg px-3 py-1.5 flex items-center gap-2">
            <div className={`w-2.5 h-2.5 rounded-full ${getAvatarColor(clientId)} animate-pulse`}></div>
            <span className="text-xs font-mono font-bold text-slate-300">{clientAnonName}</span>
          </div>

          <button 
            onClick={handleRegenerateIdentity}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 transition border border-slate-700 hover:border-slate-600 rounded-lg text-xs font-semibold flex items-center gap-1.5 text-slate-200"
            title="Shed current session key and generate a fresh random anonymous profile"
            id="regen-id-btn"
          >
            <RefreshCw className="w-3.5 h-3.5 text-blue-400" />
            Switch User Identity
          </button>

          <button
            onClick={() => setIsAdminMode(!isAdminMode)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 border ${
              isAdminMode 
                ? 'bg-red-500/20 border-red-500 text-red-300 shadow-lg shadow-red-500/10' 
                : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-300'
            }`}
            id="admin-mode-toggle"
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            {isAdminMode ? 'Exit Admin Mode' : 'Admin Panel'}
          </button>

          <button
            onClick={handleResetDatabase}
            className="px-3 py-1.5 border border-slate-800 bg-slate-950/40 hover:bg-red-950/20 hover:border-red-900/50 hover:text-red-400 transition rounded-lg text-xs font-medium"
            title="Clean localstorage and restore gorgeous seed data"
            id="reset-db-btn"
          >
            Reset Database
          </button>
        </div>
      </header>

      {/* Main Workspace Frame */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 lg:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* LEFT COLUMN: Simulated iOS Device Interface (Mobile Simulator) */}
        <div className="lg:col-span-7 xl:col-span-8 flex justify-center">
          
          {/* iOS iPhone Pro Body Container */}
          <div className="relative w-full max-w-[415px] aspect-[9/18.5] bg-black rounded-[52px] p-3.5 shadow-[0_0_80px_rgba(0,0,0,0.8)] border-[6px] border-slate-800 overflow-hidden flex flex-col select-none ring-1 ring-slate-700/55">
            
            {/* iPhone Top Features & Status Bar Layout */}
            <div className="relative h-11 w-full bg-slate-50 flex items-center justify-between px-7 rounded-t-[38px] z-30 select-none">
              
              {/* iOS System Clock Left */}
              <span className="text-xs font-bold text-slate-800 font-sans tracking-tight">9:41</span>
              
              {/* Dynamic Island Notch */}
              <div className="absolute left-1/2 -translate-x-1/2 w-28 h-6 bg-black rounded-full top-2 flex items-center justify-center overflow-hidden">
                <div className="w-1.5 h-1.5 bg-neutral-900 rounded-full absolute right-4"></div>
              </div>

              {/* iOS Status Bar Right */}
              <div className="flex items-center gap-1.5 text-slate-800">
                {/* Connection bars */}
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M2 17h2v4H2v-4zm4-4h2v8H6v-8zm4-4h2v12h-2V9zm4-4h2v16h-2V5zm4-4h2v20h-2V1z" />
                </svg>
                {/* Battery percentage */}
                <div className="w-6 h-3 border border-slate-800 rounded-sm p-0.5 flex items-center relative gap-[1px]">
                  <div className="bg-slate-800 h-full w-[80%] rounded-xs"></div>
                  <div className="w-[1.5px] h-1.5 bg-slate-800 rounded-r-xs absolute -right-[3px]"></div>
                </div>
              </div>
            </div>

            {/* Simulated Phone Content Body */}
            <div 
              className="flex-1 bg-[#F4F6F9] text-slate-900 flex flex-col relative overflow-y-auto no-scrollbar rounded-b-[38px] text-left"
              onTouchStart={onTouchStart}
              onTouchMove={onTouchMove}
              onTouchEnd={onTouchEnd}
              onMouseDown={onMouseDown}
              onMouseMove={onMouseMove}
              onMouseUp={onMouseUp}
              onMouseLeave={onMouseLeave}
            >
              {/* Pull-To-Refresh Elastic Indicator */}
              <div 
                className="absolute left-0 right-0 z-[60] flex items-center justify-center pointer-events-none transition-all duration-150 ease-out"
                style={{ 
                  top: `${pullAmount > 0 ? 10 + pullAmount * 0.45 : -60}px`,
                  opacity: pullAmount > 0 ? Math.min(pullAmount / 35, 1) : 0,
                  transform: `scale(${pullAmount > 0 ? Math.min(0.7 + pullAmount / 75, 1.05) : 0.7})`
                }}
              >
                <div className="bg-white/95 backdrop-blur-md px-4 py-2 rounded-full border border-slate-200/80 shadow-[0_4px_16px_rgba(0,0,0,0.08)] flex items-center gap-2">
                  <RefreshCw 
                    className={`w-3.5 h-3.5 text-blue-600 ${isRefreshingFeed ? 'animate-spin' : ''}`} 
                    style={!isRefreshingFeed ? { transform: `rotate(${pullAmount * 4.5}deg)` } : undefined} 
                  />
                  <span className="text-[10px] uppercase font-black tracking-widest text-slate-700 font-sans select-none">
                    {isRefreshingFeed ? "Syncing stream..." : pullAmount >= 45 ? "Release to sync" : "Pull down to refresh"}
                  </span>
                </div>
              </div>
              
              {/* If Single-Post Detail page is Active, overlay content */}
              {activePostId && activePost ? (
                <div className="flex-1 flex flex-col bg-white">
                  
                  {/* Article Detail Header */}
                  <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white/95 backdrop-blur z-20">
                    <button 
                      onClick={() => setActivePostId(null)}
                      className="p-1 rounded-full hover:bg-slate-100 transition text-slate-600 flex items-center gap-1 text-sm font-semibold"
                      id="back-feed-btn"
                    >
                      <ChevronLeft className="w-5 h-5 text-slate-950" />
                      Back
                    </button>
                    
                    <span className="text-xs font-bold font-mono text-slate-500 uppercase tracking-widest">{activePost.category}</span>
                    
                    <div className="flex items-center gap-1">
                      <button 
                        onClick={() => handleToggleBookmark(activePost.id)}
                        className="p-1.5 rounded-full hover:bg-slate-100 transition text-slate-600"
                        title="Add to read later"
                        id="bookmark-article-btn"
                      >
                        <Bookmark className={`w-5 h-5 ${bookmarks.includes(activePost.id) ? 'fill-blue-600 text-blue-600' : 'text-slate-700'}`} />
                      </button>
                    </div>
                  </div>

                  {/* Slim Reading Progress Bar */}
                  <div className="h-[3px] w-full bg-slate-100 relative overflow-hidden z-20 shrink-0">
                    <motion.div 
                      className="h-full bg-gradient-to-r from-blue-600 via-indigo-500 to-emerald-500"
                      initial={{ width: 0 }}
                      animate={{ width: `${readProgress}%` }}
                      transition={{ type: "tween", ease: "easeOut", duration: 0.1 }}
                    />
                  </div>

                  {/* Article Detail Main View */}
                  <div 
                    onScroll={handleArticleScroll}
                    className="flex-1 overflow-y-auto px-4 py-4 space-y-4 pb-20"
                  >
                    
                    {/* Source label if news or RSS headline */}
                    {(activePost.type === 'news' || activePost.type === 'headline') && (
                      <div className="flex items-center gap-2">
                        {getSourceLogo(activePost.sourceLabel) ? (
                          <div className="w-6 h-6 rounded-md bg-white border border-slate-200 flex items-center justify-center overflow-hidden p-0.5 shrink-0 shadow-2xs">
                            <img 
                              src={getSourceLogo(activePost.sourceLabel)!} 
                              alt=""
                              className="w-full h-full object-contain"
                              referrerPolicy="no-referrer"
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                                const fallback = document.createElement("span");
                                fallback.className = "text-[7.5px] font-black uppercase text-slate-500";
                                fallback.innerText = activePost.sourceLabel?.slice(0, 3).toUpperCase() || "PUB";
                                e.currentTarget.parentElement?.appendChild(fallback);
                              }}
                            />
                          </div>
                        ) : (
                          <span className="w-6 h-6 bg-red-650 rounded-md text-[9px] text-white flex items-center justify-center font-black">
                            {activePost.sourceLabel?.slice(0, 3).toUpperCase() || 'PUB'}
                          </span>
                        )}
                        <span className="text-xs font-bold text-slate-800">{activePost.sourceLabel || 'Anonymous News'}</span>
                        <span className="text-xs text-slate-400">• {activePost.type === 'headline' ? 'RSS Ingestion' : 'Citizen News'}</span>
                      </div>
                    )}

                    {/* Title */}
                    <h2 className="text-xl lg:text-2xl font-extrabold tracking-tight text-slate-900 leading-tight">
                      {activePost.type === 'gist' ? 'Short Gist Post' : activePost.title}
                    </h2>

                    {/* Metadata Author Row */}
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                      <div className="flex items-center gap-2">
                        {getSourceLogo(activePost.sourceLabel || activePost.authorName) ? (
                          <div className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center overflow-hidden p-1 shrink-0 shadow-2xs">
                            <img 
                              src={getSourceLogo(activePost.sourceLabel || activePost.authorName)!} 
                              alt=""
                              className="w-full h-full object-contain"
                              referrerPolicy="no-referrer"
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                                const fallback = document.createElement("span");
                                fallback.className = "text-[9px] font-bold uppercase text-slate-500";
                                fallback.innerText = (activePost.authorName || 'Anonymous').slice(0, 2).toUpperCase();
                                e.currentTarget.parentElement?.appendChild(fallback);
                              }}
                            />
                          </div>
                        ) : (
                          <div className={`w-8 h-8 rounded-full text-white flex items-center justify-center font-bold text-xs ${getAvatarColor(activePost.authorId)}`}>
                            {(activePost.authorName || 'Anonymous').slice(0, 2).toUpperCase()}
                          </div>
                        )}
                        <div>
                          <p className="text-xs font-bold text-slate-800">{activePost.authorName}</p>
                          <p className="text-[10px] text-slate-400">{new Date(activePost.createdAt).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] uppercase font-bold text-blue-600 tracking-wider bg-blue-50 px-2 py-1 rounded">
                          {activePost.type === 'gist' ? 'Short read' : activePost.readTime || '3 min read'}
                        </span>
                      </div>
                    </div>

                    {/* Optional Hero Cover Image with Tap-to-Zoom */}
                    {activePost.image && (
                      <div 
                        onClick={() => {
                          setPreviewImage(activePost.image || null);
                          setZoomScale(1);
                        }}
                        className="rounded-2xl overflow-hidden shadow-sm border border-slate-150 cursor-zoom-in relative group transition-all duration-300 hover:brightness-95 hover:shadow-md"
                      >
                        <img 
                          src={activePost.image} 
                          alt="Cover Image" 
                          className="w-full object-cover max-h-56 transition-transform duration-500 group-hover:scale-[1.03]"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-slate-950/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                          <span className="bg-slate-950/80 text-white text-[10px] font-black px-3.5 py-1.5 rounded-full flex items-center gap-1.5 backdrop-blur-md shadow-lg border border-white/10 uppercase tracking-widest leading-none">
                            <ZoomIn className="w-3.5 h-3.5 text-blue-400" /> Tap to zoom
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Embedded Video Coverage Player if available */}
                    {activePost.video_url && (
                      <div className="rounded-2xl overflow-hidden shadow-sm border border-slate-200 bg-black relative aspect-video shrink-0">
                        {activePost.video_url.includes("youtube.com") || activePost.video_url.includes("youtu.be") || activePost.video_url.includes("player.vimeo.com") || activePost.video_url.includes("embed") ? (
                          <iframe 
                            src={activePost.video_url}
                            title="Video Coverage Player"
                            className="w-full h-full border-0"
                            allowFullScreen
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <video 
                            src={activePost.video_url}
                            controls
                            className="w-full h-full"
                            referrerPolicy="no-referrer"
                          />
                        )}
                      </div>
                    )}

                    {/* Article / Gist Text Content */}
                    <div className="text-slate-800 text-sm whitespace-pre-wrap leading-relaxed">
                      {activePost.type === 'gist' ? activePost.text : activePost.body}
                    </div>

                    {/* Source link citation indicator if exists */}
                    {(activePost.type === 'news' || activePost.type === 'headline') && activePost.sourceLink && (
                      <a 
                        href={activePost.sourceLink} 
                        target="_blank" 
                        rel="noreferrer"
                        className="p-3 bg-slate-50 rounded-xl hover:bg-slate-100 border border-slate-200 flex items-center justify-between text-xs font-medium text-slate-700 transition"
                      >
                        <span className="flex items-center gap-2">
                          <ExternalLink className="w-4 h-4 text-slate-500" />
                          View original coverage citation source ({activePost.sourceLabel})
                        </span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </a>
                    )}

                    {/* Engagement Interaction Bar */}
                    <div className="flex items-center justify-between bg-slate-50 rounded-xl p-3 border border-slate-100">
                      {activePost.type !== 'headline' ? (
                        <div className="flex items-center gap-1.5">
                          <button 
                            onClick={(e) => handleVote(activePost.id, activePost.type, 'up', e)}
                            className={`p-2 rounded-lg flex items-center gap-1 text-xs font-bold transition ${
                              activePost.votes.up.includes(clientId) ? 'bg-blue-600 text-white shadow-sm' : 'hover:bg-slate-200 text-slate-700'
                            }`}
                          >
                            <ThumbsUp className="w-3.5 h-3.5" />
                            <span>{activePost.votes.up.length}</span>
                          </button>
                          <button 
                            onClick={(e) => handleVote(activePost.id, activePost.type, 'down', e)}
                            className={`p-2 rounded-lg flex items-center gap-1 text-xs font-bold transition ${
                              activePost.votes.down.includes(clientId) ? 'bg-red-500 text-white shadow-sm' : 'hover:bg-slate-200 text-slate-700'
                            }`}
                          >
                            <ThumbsDown className="w-3.5 h-3.5" />
                            <span>{activePost.votes.down.length}</span>
                          </button>
                        </div>
                      ) : (
                        <span className="text-[10px] uppercase font-mono font-black text-slate-400 select-none flex items-center gap-1">
                          <Lock className="w-3 h-3 text-slate-450" /> Voting disabled for RSS
                        </span>
                      )}
                      
                      <button 
                        onClick={(e) => handleFlag(activePost.id, activePost.type, e)}
                        className={`p-2 rounded-lg hover:bg-red-50 hover:text-red-600 text-slate-400 transition text-[11px] font-bold flex items-center gap-1`}
                        title="Report offensive anonymous content"
                      >
                        <Flag className="w-3 h-3" />
                        Report Flag
                      </button>
                    </div>

                    {/* Shared flat comments block */}
                    <div className="border-t border-slate-100 pt-4 space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-xs font-black uppercase tracking-wider text-slate-500">
                          Anonymous Comments ({activePostComments.length})
                        </h3>
                        <span className="text-[10px] text-slate-400">Moderated flat tree</span>
                      </div>

                      {/* Comment insertion box */}
                      <form onSubmit={handleAddComment} className="flex gap-2">
                        <input 
                          type="text" 
                          placeholder="Reply anonymously to this square..."
                          value={newCommentText}
                          onChange={(e) => setNewCommentText(e.target.value)}
                          maxLength={300}
                          className="flex-1 px-3 py-2 bg-slate-50 hover:bg-slate-100/80 focus:bg-white text-xs border border-slate-200 focus:border-slate-300 rounded-xl focus:outline-none text-slate-900 transition font-medium"
                        />
                        <button 
                          type="submit"
                          className="p-2 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white rounded-xl shadow-md shadow-blue-500/15 transition flex items-center justify-center"
                          id="submit-comment-btn"
                        >
                          <Send className="w-4 h-4" />
                        </button>
                      </form>

                      {/* Render absolute flattened comments */}
                      <div className="space-y-2.5">
                        {activePostComments.length === 0 ? (
                          <div className="text-center py-6 px-4 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                            <p className="text-xs font-semibold text-slate-400">No comments yet. Have your anonymous say below!</p>
                          </div>
                        ) : (
                          activePostComments.map(comment => {
                            if (isItemCollapsed(comment) && !revealedItems.includes(comment.id)) {
                              return (
                                <div key={comment.id} className="w-full">
                                  {renderCollapsedPlaceholder(comment, 'Reply')}
                                </div>
                              );
                            }

                            return (
                              <div key={comment.id} className="bg-slate-50/80 border border-slate-100 p-3 rounded-2xl space-y-1.5 transition hover:bg-slate-50">
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-1.5">
                                    <div className={`w-4 h-4 rounded-full text-white flex items-center justify-center font-extrabold text-[8px] ${getAvatarColor(comment.authorId)}`}>
                                      {comment.authorName.slice(6, 8)}
                                    </div>
                                    <span className="text-[10px] font-bold text-slate-700">{comment.authorName}</span>
                                    {comment.authorId === activePost.authorId && (
                                      <span className="bg-blue-100 text-blue-700 text-[8px] font-bold px-1.5 py-0.5 rounded-full">Author</span>
                                    )}
                                    {comment.authorId === clientId && (
                                      <span className="bg-amber-100 text-amber-700 text-[8px] font-bold px-1.5 py-0.5 rounded-full">You</span>
                                    )}
                                  </div>
                                  <span className="text-[9px] text-slate-400 font-medium">
                                    {new Date(comment.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                  </span>
                                </div>
                                <p className="text-xs text-slate-800 leading-relaxed font-normal">{comment.text}</p>
                                
                                <div className="flex items-center justify-between pt-1">
                                  <div className="flex items-center gap-1">
                                    <button 
                                      onClick={() => handleVote(comment.id, 'comment', 'up')}
                                      className={`p-1 rounded hover:bg-slate-200 transition text-[9px] font-bold flex items-center gap-0.5 ${
                                        comment.votes.up.includes(clientId) ? 'text-blue-600' : 'text-slate-500'
                                      }`}
                                    >
                                      <ThumbsUp className="w-2.5 h-2.5" />
                                      <span>{comment.votes.up.length}</span>
                                    </button>
                                    <button 
                                      onClick={() => handleVote(comment.id, 'comment', 'down')}
                                      className={`p-1 rounded hover:bg-slate-200 transition text-[9px] font-bold flex items-center gap-0.5 ${
                                        comment.votes.down.includes(clientId) ? 'text-red-500' : 'text-slate-500'
                                      }`}
                                    >
                                      <ThumbsDown className="w-2.5 h-2.5" />
                                      <span>{comment.votes.down.length}</span>
                                    </button>
                                  </div>
                                  <button 
                                    onClick={() => handleFlag(comment.id, 'comment')}
                                    className="text-[8px] font-bold text-slate-400 hover:text-red-500 transition"
                                  >
                                    Report Reply
                                  </button>
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>

                  </div>
                </div>
              ) : (
                /* Main Screens (Tabs View) */
                <div 
                  className="flex-1 flex flex-col relative select-none"
                  style={{ 
                    transform: pullAmount > 0 ? `translateY(${pullAmount}px)` : undefined, 
                    transition: isDragging ? 'none' : 'transform 320ms cubic-bezier(0.16, 1, 0.3, 1)' 
                  }}
                >
                  
                  {/* TAB 1: LIVE FEED (Matching Left Mockup Screenshot) */}
                  {currentTab === 'feed' && (
                    feedSubTab === 'gists' ? (
                      /* =========================================================
                         NEW DYNAMIC "BOLBO" DARK WORLD HUB LAYOUT
                         ========================================================= */
                      <div className="flex-1 flex bg-[#060a13] text-slate-100 min-h-0 select-none overflow-hidden relative">
                        
                        {/* LEFT RAIL: Vertical Space Channels */}
                        <div className="w-[66px] shrink-0 bg-slate-950/90 border-r border-slate-900/60 p-2 flex flex-col items-center gap-4 py-5 select-none relative overflow-y-auto no-scrollbar h-full">
                          <div className="text-[8px] font-black text-slate-500 tracking-wider uppercase mb-1">Spaces</div>
                          
                          {bolboTopics.map((topic) => {
                            const isActive = activeBolboTopicId === topic.id;
                            return (
                              <div key={topic.id} className="relative group">
                                <button
                                  onClick={() => {
                                    setActiveBolboTopicId(topic.id);
                                    setBolboSubFilter('foryou');
                                    setCategoryFilter('All');
                                  }}
                                  className={`w-11 h-11 rounded-2xl flex items-center justify-center text-lg font-black transition-all duration-305 relative select-none bg-gradient-to-br ${topic.color} ${
                                    isActive 
                                      ? 'ring-2 ring-blue-500 ring-offset-2 ring-offset-slate-950 scale-105 shadow-md shadow-blue-500/20' 
                                      : 'opacity-80 hover:opacity-100 hover:scale-[1.04]'
                                  }`}
                                  title={topic.name}
                                >
                                  {topic.icon || topic.name[0]}
                                  {topic.badge > 0 && (
                                    <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[8px] font-black w-4 h-4 rounded-full ring-1 ring-slate-950 flex items-center justify-center animate-pulse">
                                      {topic.badge}
                                    </span>
                                  )}
                                </button>
                                <div className="absolute left-[52px] top-1/2 -translate-y-1/2 bg-slate-950/95 text-white text-[9px] font-black px-2 py-1 rounded-md opacity-0 pointer-events-none group-hover:opacity-100 transition whitespace-nowrap z-40 border border-slate-800 shadow-2xl">
                                  {topic.name}
                                </div>
                              </div>
                            );
                          })}
                          
                          <button
                            onClick={() => setIsAddTopicOpen(true)}
                            className="w-11 h-11 rounded-2xl bg-slate-900 border border-slate-850 hover:bg-slate-800 hover:scale-[1.04] transition flex items-center justify-center text-slate-300 hover:text-white select-none mt-2 shrink-0 group relative cursor-pointer"
                            title="Create Space"
                          >
                            <Plus className="w-5 h-5 stroke-[2.5]" />
                            <div className="absolute left-[52px] top-1/2 -translate-y-1/2 bg-slate-950/95 text-white text-[9px] font-black px-2 py-1 rounded-md opacity-0 pointer-events-none group-hover:opacity-100 transition whitespace-nowrap z-40 border border-slate-800 shadow-2xl">
                              Deploy Space
                            </div>
                          </button>
                        </div>

                        {/* RIGHT COLUMN: Stream Area */}
                        <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
                          {/* Top Header Bar */}
                          <div className="px-4 py-3 bg-slate-950/90 border-b border-slate-900/80 flex items-center justify-between sticky top-0 z-20 shrink-0">
                            <div className="flex items-center gap-1.5 shrink-0 py-0.5">
                              <div className="w-5 h-5 rounded bg-gradient-to-tr from-blue-500 to-pink-500 flex items-center justify-center text-white text-[10px] font-black shadow-sm select-none">b</div>
                              <span className="text-base font-sans font-black text-white tracking-widest uppercase">bolbo</span>
                            </div>
                            
                            <div className="bg-slate-900 border border-slate-800 p-0.8 rounded-xl flex items-center scale-90 select-none">
                              <button 
                                onClick={() => handleSetFeedSubTab('news')}
                                className="px-2 py-1 text-center text-[9px] font-black rounded-lg transition uppercase tracking-tight text-slate-400 hover:text-white whitespace-nowrap cursor-pointer"
                              >
                                News
                              </button>
                              <button 
                                onClick={() => handleSetFeedSubTab('gists')}
                                className="px-2.5 py-1 text-center text-[9.5px] font-black rounded-lg transition uppercase tracking-tight bg-blue-600 text-white shadow-sm whitespace-nowrap cursor-pointer"
                              >
                                bolbo
                              </button>
                              <button 
                                onClick={() => handleSetFeedSubTab('headlines')}
                                className="px-2 py-1 text-center text-[9px] font-black rounded-lg transition uppercase tracking-tight text-slate-400 hover:text-white whitespace-nowrap cursor-pointer"
                              >
                                RSS
                              </button>
                            </div>
                          </div>

                          {/* Subtabs Selection Area */}
                          <div className="px-4 bg-slate-950/70 border-b border-slate-900/60 flex items-center gap-6 text-xs text-slate-400 font-bold shrink-0">
                            <button
                              onClick={() => setBolboSubFilter('foryou')}
                              className={`py-3.5 relative transition-all uppercase tracking-wider text-[10.5px] font-black cursor-pointer ${
                                bolboSubFilter === 'foryou' ? 'text-white' : 'text-slate-500 hover:text-slate-300'
                              }`}
                            >
                              For you
                              {bolboSubFilter === 'foryou' && (
                                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500 rounded-full shadow-md shadow-blue-400/80"></span>
                              )}
                            </button>
                            <button
                              onClick={() => setBolboSubFilter('following')}
                              className={`py-3.5 relative transition-all uppercase tracking-wider text-[10.5px] font-black cursor-pointer ${
                                bolboSubFilter === 'following' ? 'text-white' : 'text-slate-500 hover:text-slate-300'
                              }`}
                            >
                              Following
                              {bolboSubFilter === 'following' && (
                                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500 rounded-full shadow-md shadow-blue-400/80"></span>
                              )}
                            </button>
                            <button
                              onClick={() => setBolboSubFilter('spaces')}
                              className={`py-3.5 relative transition-all uppercase tracking-wider text-[10.5px] font-black cursor-pointer ${
                                bolboSubFilter === 'spaces' ? 'text-white' : 'text-slate-500 hover:text-slate-300'
                              }`}
                            >
                              Spaces Directory
                              {bolboSubFilter === 'spaces' && (
                                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500 rounded-full shadow-md shadow-blue-400/80"></span>
                              )}
                            </button>
                          </div>

                          {/* Render Area for Stream Columns */}
                          <div className="flex-1 overflow-y-auto no-scrollbar p-3 space-y-4 pb-24">
                            {bolboSubFilter === 'spaces' ? (
                              <div className="space-y-3.5 pt-2 text-left">
                                <div className="px-1 text-left">
                                  <h3 className="text-sm font-black text-white uppercase tracking-wider">Public Channel Categories</h3>
                                  <p className="text-[11px] text-slate-400">Discover and participate in server-authorized channels instantly.</p>
                                </div>
                                <div className="grid grid-cols-1 gap-2.5">
                                  {bolboTopics.map((topic) => (
                                    <div 
                                      key={topic.id}
                                      onClick={() => {
                                        setActiveBolboTopicId(topic.id);
                                        setBolboSubFilter('foryou');
                                        addToast(`Switched space to: ${topic.name}`, 'info');
                                      }}
                                      className="bg-slate-900/50 border border-slate-850 rounded-2xl p-3.5 flex items-center justify-between hover:border-blue-500/60 transition cursor-pointer group"
                                    >
                                      <div className="flex items-center gap-3">
                                        <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${topic.color} flex items-center justify-center text-lg shadow-sm shrink-0`}>
                                          {topic.icon}
                                        </div>
                                        <div className="text-left">
                                          <div className="flex items-center gap-1.5">
                                            <h4 className="text-xs font-black text-white group-hover:text-blue-400 transition">{topic.name}</h4>
                                            {topic.badge > 0 && <span className="bg-red-500 text-white text-[8px] font-black px-1.5 py-0.2 rounded-full">LIVE</span>}
                                          </div>
                                          <p className="text-[10px] text-slate-400 mt-0.5">
                                            {topic.id === 'all' ? 'Universal general feed stream.' : `Leaked anonymous posts regarding "${topic.name}"`}
                                          </p>
                                        </div>
                                      </div>
                                      <div className="flex items-center gap-1 text-slate-500 group-hover:text-white transition">
                                        <span className="text-[10px] font-extrabold uppercase">Join</span>
                                        <ChevronRight className="w-3.5 h-3.5" />
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            ) : bolboSubFilter === 'following' ? (
                              <div className="space-y-4 text-left py-6">
                                <div className="text-center py-8 px-4 bg-slate-900/30 border border-slate-850 rounded-2xl space-y-2">
                                  <Activity className="w-8 h-8 text-slate-600 mx-auto animate-pulse" />
                                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider">Syncing Peer Nodes</h3>
                                  <p className="text-[10.5px] text-slate-500 max-w-xs mx-auto">You receive verified live updates of peers you interface with. Currently showcasing latest certified channels.</p>
                                </div>
                                {filteredGists.length > 0 && (
                                  <div 
                                    onClick={() => setActivePostId(filteredGists[0].id)}
                                    className="bg-slate-900/40 border border-slate-80 p-4 rounded-3xl hover:border-slate-85 transition cursor-pointer text-left space-y-3"
                                  >
                                    <div className="flex gap-3">
                                      <div className="w-10 h-10 rounded-full overflow-hidden border border-slate-800 shrink-0 bg-slate-900 select-none">
                                        <img src={getProfileAvatar(filteredGists[0].authorName)} alt="" className="w-full h-full object-cover" />
                                      </div>
                                      <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-1 text-xs font-bold text-white">
                                          <span>{filteredGists[0].authorName}</span>
                                          <span className="w-3.5 h-3.5 rounded-full bg-blue-500 flex items-center justify-center shrink-0">
                                            <span className="text-[7.5px] font-black text-white">✓</span>
                                          </span>
                                          <span className="text-slate-500 text-[10px]">• {getRelativeTime(filteredGists[0].createdAt)}</span>
                                        </div>
                                        <span className="text-[10px] text-slate-400 font-extrabold uppercase mt-1 inline-block">
                                          in Young Republicans <span className="inline-block w-1.5 h-1.5 rounded-full bg-red-500 ml-0.5"></span>
                                        </span>
                                      </div>
                                    </div>
                                    <p className="text-xs text-slate-300 font-normal leading-relaxed whitespace-pre-wrap">{filteredGists[0].text}</p>
                                    {filteredGists[0].image && (
                                      <div className="rounded-2xl overflow-hidden max-h-48 border border-slate-80 select-none">
                                        <img src={filteredGists[0].image} alt="" className="w-full object-cover max-h-48" />
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            ) : (
                              <>
                                {/* Fast Composer matching Left Mockup Screenshot */}
                                <div className="bg-slate-900/85 border border-slate-850 p-4 rounded-3xl space-y-3 text-left">
                                  <div className="flex items-start gap-3">
                                    <div className="w-10 h-10 rounded-full overflow-hidden shrink-0 border border-slate-800 bg-slate-950 select-none">
                                      <img src={getProfileAvatar('Kate Smothers')} alt="ActiveUser" className="w-full h-full object-cover" />
                                    </div>
                                    <div className="flex-1">
                                      <span className="text-[11.5px] font-extrabold text-slate-200 block">
                                        {clientAnonName || 'Anonymous User'}
                                        <span className="text-[9px] uppercase tracking-wider px-1.5 py-0.5 bg-slate-800 rounded ml-2 text-slate-400 border border-slate-705 font-black select-none">anon visitor</span>
                                      </span>
                                      {!isInlinePublisherExpanded ? (
                                        <div 
                                          onClick={() => setIsInlinePublisherExpanded(true)}
                                          className="text-xs font-semibold text-slate-500 hover:text-slate-400 cursor-pointer pt-1.5 select-none transition"
                                        >
                                          What's code? Post leaks, spills, opinion polls or breaking alerts...
                                        </div>
                                      ) : (
                                        <div className="space-y-3 pt-2 text-left">
                                          <textarea
                                            placeholder="What is happening? Share standard leaks, spills, or breaking community updates..."
                                            value={newGistText}
                                            onChange={(e) => setNewGistText(e.target.value)}
                                            className="w-full bg-slate-950/80 text-slate-100 placeholder-slate-655 text-xs rounded-xl p-3 focus:outline-none focus:border-blue-500 border border-slate-850 resize-none font-medium"
                                            rows={3}
                                            maxLength={500}
                                            autoFocus
                                          />
                                          
                                          <div className="flex gap-2">
                                            <input
                                              type="text"
                                              placeholder="Unsplash image URL (optional)..."
                                              value={newGistImage}
                                              onChange={(e) => setNewGistImage(e.target.value)}
                                              className="bg-slate-950/80 text-slate-200 placeholder-slate-650 text-[10.5px] rounded-xl px-3 py-1.5 focus:outline-none focus:border-blue-500 border border-slate-850 flex-1 font-semibold"
                                            />
                                            <button
                                              type="button"
                                              onClick={() => {
                                                const presetUrls = [
                                                  'https://images.unsplash.com/photo-1622547748225-3fc4abd2cca0?auto=format&fit=crop&q=80&w=600',
                                                  'https://images.unsplash.com/photo-1542281286-9e0a16bb7366?auto=format&fit=crop&q=80&w=600',
                                                  'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&q=80&w=600'
                                                ];
                                                setNewGistImage(presetUrls[Math.floor(Math.random() * presetUrls.length)]);
                                                addToast('Attached dynamic illustration!', 'success');
                                              }}
                                              className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-350 text-[10.5px] font-black rounded-xl transition uppercase tracking-tight cursor-pointer"
                                            >
                                              Cover Image
                                            </button>
                                          </div>

                                          <div className="flex justify-end gap-2 pt-1 border-t border-slate-800/40">
                                            <button
                                              type="button"
                                              onClick={() => {
                                                setNewGistText('');
                                                setNewGistImage('');
                                                setIsInlinePublisherExpanded(false);
                                              }}
                                              className="py-1 px-3 text-[10.5px] font-bold text-slate-400 hover:text-white rounded-lg transition uppercase tracking-tight cursor-pointer"
                                            >
                                              Clear
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => {
                                                if (!newGistText.trim()) {
                                                  addToast('Gist description reside empty.', 'info');
                                                  return;
                                                }
                                                const cleanText = newGistText.trim();
                                                const cleanImg = newGistImage.trim();
                                                const selTopic = bolboTopics.find(t => t.id === activeBolboTopicId);
                                                const cleanCat = selTopic && selTopic.id !== 'all' ? selTopic.name : 'Rumor';
                                                
                                                const newGist: GistItem = {
                                                  id: 'gist-' + Date.now(),
                                                  type: 'gist',
                                                  text: cleanText,
                                                  image: cleanImg || undefined,
                                                  category: cleanCat,
                                                  authorId: clientId,
                                                  authorName: clientAnonName,
                                                  createdAt: new Date().toISOString(),
                                                  votes: { up: [clientId], down: [] },
                                                  score: 1,
                                                  flags: [],
                                                  commentsCount: 0,
                                                  likesCount: 1,
                                                  retweetsCount: 0,
                                                  sharesCount: 0,
                                                  starsCount: 0
                                                };
                                                
                                                saveGists([newGist, ...gists]);
                                                
                                                fetch('/api/gists', {
                                                  method: 'POST',
                                                  headers: { 'Content-Type': 'application/json' },
                                                  body: JSON.stringify({ gist: newGist })
                                                }).catch(() => {});
                                                
                                                setNewGistText('');
                                                setNewGistImage('');
                                                setIsInlinePublisherExpanded(false);
                                                addToast('Gist broadcasted live on Public Square!', 'success');
                                              }}
                                              className="py-1 px-3 bg-blue-600 hover:bg-blue-500 text-white text-[10.5px] font-black rounded-lg transition uppercase tracking-tight shadow-md cursor-pointer"
                                            >
                                              Post Gist
                                            </button>
                                          </div>
                                        </div>
                                      )}
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-4 mt-1 pt-2 text-slate-500 select-none border-t border-slate-800/40">
                                    <button 
                                      type="button"
                                      onClick={() => {
                                        setIsInlinePublisherExpanded(true);
                                        setNewGistImage('https://images.unsplash.com/photo-1606244864456-8bea63fcf25b?auto=format&fit=crop&q=80&w=800');
                                        addToast('Cover Photo pre-staged!', 'success');
                                      }}
                                      className="text-slate-400 hover:text-blue-400 transition hover:scale-105 flex items-center cursor-pointer"
                                    >
                                      <Image className="w-5 h-5" />
                                    </button>
                                    <button 
                                      type="button"
                                      onClick={() => { addToast('Recording voice note...', 'info'); }}
                                      className="text-slate-400 hover:text-sky-450 transition hover:scale-105 flex items-center cursor-pointer"
                                    >
                                      <Mic className="w-5 h-5" />
                                    </button>
                                    <button 
                                      type="button"
                                      onClick={() => {
                                        setIsInlinePublisherExpanded(true);
                                        setNewGistText("❓ Community Opinion Poll:\n- Support [Type 1]\n- Reject [Type 2]");
                                      }}
                                      className="text-slate-400 hover:text-indigo-400 transition hover:scale-105 flex items-center cursor-pointer"
                                    >
                                      <List className="w-5 h-5" />
                                    </button>
                                    <button 
                                      type="button"
                                      onClick={() => { addToast('Live broadcasting channel synced!', 'success'); }}
                                      className="text-slate-400 hover:text-red-500 transition hover:scale-105 flex items-center cursor-pointer"
                                    >
                                      <Radio className="w-5 h-5" />
                                    </button>
                                  </div>
                                </div>

                                {/* Active labels */}
                                <div className="px-1 flex items-center justify-between text-[10px] text-slate-500 font-black uppercase tracking-widest pt-1 select-none">
                                  <span>Secure Feed Stream ({filteredGists.length})</span>
                                  <span>verified encrypted</span>
                                </div>

                                {filteredGists.map((gist, idx) => {
                                  if (isItemCollapsed(gist) && !revealedItems.includes(gist.id)) {
                                    return (
                                      <div key={gist.id} className="bg-slate-900/30 border border-slate-850 p-4 rounded-2xl flex items-center justify-between text-left">
                                        <div className="flex items-center gap-2">
                                          <AlertTriangle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                                          <div>
                                            <h4 className="text-xs font-bold text-slate-450">Content flagged by peers</h4>
                                            <p className="text-[10px] text-slate-500 font-mono">Score: {gist.score}</p>
                                          </div>
                                        </div>
                                        <button 
                                          onClick={() => setRevealedItems([...revealedItems, gist.id])}
                                          className="px-2 py-1 bg-slate-800 text-[10px] font-bold rounded-lg text-slate-300"
                                        >
                                          Reveal
                                        </button>
                                      </div>
                                    );
                                  }

                                  const isCynthiaDetail = gist.id === 'gist-cynthia' || gist.authorName.includes('Cynthia');

                                  return (
                                    <div
                                      key={gist.id}
                                      onClick={() => setActivePostId(gist.id)}
                                      className="bg-slate-900/50 border border-slate-850 p-4.5 rounded-[24px] hover:border-slate-80 hover:bg-slate-900/80 transition-all duration-200 cursor-pointer text-left space-y-3 relative group"
                                    >
                                      <div className="absolute left-0 top-6 bottom-6 w-1 rounded-r bg-blue-500 opacity-0 group-hover:opacity-100 transition"></div>
                                      <div className="flex gap-3">
                                        <div className="w-10 h-10 rounded-full overflow-hidden border border-slate-800 shrink-0 bg-slate-950 select-none">
                                          <img src={getProfileAvatar(gist.authorName)} alt="" className="w-full h-full object-cover animate-fade" />
                                        </div>
                                        <div className="flex-1 min-w-0 text-left">
                                          <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-1.5 min-w-0">
                                              <span className="text-[13px] font-black text-white truncate">{gist.authorName}</span>
                                              {(isCynthiaDetail || gist.authorName.includes('Kate') || gist.authorName.includes('Sitti')) && (
                                                <span className="w-3.5 h-3.5 rounded-full bg-blue-500 flex items-center justify-center shrink-0">
                                                  <span className="text-[7.5px] font-black text-white">✓</span>
                                                </span>
                                              )}
                                              <span className="text-slate-500 text-[10px]">• {getRelativeTime(gist.createdAt)}</span>
                                            </div>
                                            <button onClick={(e) => { e.stopPropagation(); addToast('Copied feed reference!', 'success'); }} className="p-1 text-slate-650 hover:text-white rounded-full">
                                              <MoreHorizontal className="w-4 h-4" />
                                            </button>
                                          </div>
                                          <div className="flex items-center gap-1 text-[10px] text-slate-450 mt-0.5 font-bold uppercase select-none">
                                            <span>in {isCynthiaDetail ? 'Young Republicans' : gist.category}</span>
                                            <span className="inline-block w-1.5 h-1.5 rounded-full bg-red-500 shrink-0"></span>
                                          </div>
                                        </div>
                                      </div>

                                      <div className="space-y-1 text-left">
                                        {gist.text.includes('\n') ? (
                                          <>
                                            <h3 className="text-sm font-black text-white leading-snug tracking-tight font-sans">{gist.text.split('\n')[0]}</h3>
                                            <p className="text-xs text-slate-350 leading-relaxed whitespace-pre-wrap">{gist.text.split('\n').slice(1).join('\n').trim()}</p>
                                          </>
                                        ) : (
                                          <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap">{gist.text}</p>
                                        )}
                                      </div>

                                      {gist.image && (
                                        <div className="rounded-[20px] overflow-hidden max-h-48 border border-slate-850/60 bg-slate-950 mt-1 select-none">
                                          <img src={gist.image} alt="" className="w-full object-cover max-h-48" />
                                        </div>
                                      )}

                                      <div className="flex items-center justify-between pt-2 text-slate-500 text-xs select-none border-t border-slate-850/40">
                                        <button onClick={(e) => { e.stopPropagation(); setActivePostId(gist.id); }} className="flex items-center gap-1.5 hover:text-white transition cursor-pointer">
                                          <MessageSquare className="w-4 h-4" />
                                          <span className="text-[10.5px] font-extrabold">{gist.commentsCount || 16}</span>
                                        </button>
                                        <div className="flex items-center gap-1 text-[9px] font-mono text-slate-600 font-extrabold">
                                          <span>📶</span>
                                          <span>2</span>
                                        </div>
                                        <button onClick={(e) => { e.stopPropagation(); handleVote(gist.id, 'gist', 'up', e); }} className={`flex items-center gap-1.5 transition cursor-pointer ${gist.votes?.up?.includes(clientId) ? 'text-rose-500 font-bold animate-pulse' : ''}`}>
                                          <Heart className={`w-4 h-4 ${gist.votes?.up?.includes(clientId) ? 'fill-rose-500 text-rose-500' : ''}`} />
                                          <span className="text-[10.5px] font-extrabold">{gist.likesCount || 256}</span>
                                        </button>
                                        <button 
                                          onClick={(e) => { 
                                            e.stopPropagation(); 
                                            addToast('Reposted successfully!', 'success');
                                            gist.retweetsCount = (gist.retweetsCount || 24) + 1;
                                            setGists([...gists]);
                                          }} 
                                          className="flex items-center gap-1.5 text-emerald-500 hover:text-emerald-400 cursor-pointer"
                                        >
                                          <Repeat2 className="w-4 h-4" />
                                          <span className="text-[10.5px] font-extrabold">{gist.retweetsCount || 24}</span>
                                        </button>
                                        <button 
                                          onClick={(e) => { 
                                            e.stopPropagation(); 
                                            addToast('Starred Gist!', 'success'); 
                                            gist.starsCount = (gist.starsCount || 44) + 1;
                                            setGists([...gists]);
                                          }} 
                                          className="flex items-center gap-1.5 text-amber-500 cursor-pointer"
                                        >
                                          <Star className="w-4 h-4 fill-amber-500/20 text-amber-500" />
                                          <span className="text-[10.5px] font-extrabold">{gist.starsCount || 44}</span>
                                        </button>
                                      </div>
                                    </div>
                                  );
                                })}
                              </>
                            )}
                          </div>
                        </div>

                      </div>
                    ) : (
                      <div className="flex-1 flex flex-col">
                      
                      {/* Top Header Row of public screen */}
                      <div className="px-5 pt-4 pb-2 flex items-center justify-between sticky top-0 bg-[#F4F6F9]/95 backdrop-blur z-20">
                        <button className="p-2 bg-white rounded-full shadow-sm text-slate-700 hover:text-slate-900 transition">
                          <Menu className="w-4 h-4 stroke-[2]" />
                        </button>
                        
                        {/* Weather mini-widget */}
                        <button 
                          onClick={() => setIsWeatherExpanded(true)}
                          className="bg-white/95 backdrop-blur shadow-sm border border-slate-100 rounded-full px-3 py-1.5 flex items-center gap-1.5 text-xs text-slate-800 font-bold hover:scale-[1.02] transition active:scale-95 cursor-pointer select-none"
                          id="weather-toggle-widget"
                        >
                          {isWeatherLoading ? (
                            <>
                              <RefreshCw className="w-3.5 h-3.5 text-slate-400 animate-spin" />
                              <span className="text-slate-400">Loading...</span>
                            </>
                          ) : (
                            <>
                              {weatherData?.weatherCode !== undefined && (
                                <span className="scale-90 flex items-center justify-center">
                                  {weatherData.weatherCode === 0 && <Sun className="w-3.5 h-3.5 text-amber-500 stroke-[2.5]" />}
                                  {[1, 2, 3].includes(weatherData.weatherCode) && <Cloud className="w-3.5 h-3.5 text-slate-400 stroke-[2.5]" />}
                                  {[45, 48].includes(weatherData.weatherCode) && <Cloud className="w-3.5 h-3.5 text-slate-300 stroke-[2.5]" />}
                                  {[51, 53, 55].includes(weatherData.weatherCode) && <CloudDrizzle className="w-3.5 h-3.5 text-blue-400 stroke-[2.5]" />}
                                  {[61, 63, 65, 80, 81, 82].includes(weatherData.weatherCode) && <CloudRain className="w-3.5 h-3.5 text-blue-500 stroke-[2.5]" />}
                                  {[71, 73, 75].includes(weatherData.weatherCode) && <Cloud className="w-3.5 h-3.5 text-blue-300 stroke-[2.5]" />}
                                  {[95, 96, 99].includes(weatherData.weatherCode) && <CloudLightning className="w-3.5 h-3.5 text-indigo-500 stroke-[2.5]" />}
                                </span>
                              )}
                              <span>{weatherData ? `${weatherData.temp}°C` : '24°C'}</span>
                            </>
                          )}
                        </button>

                        {/* Notification with Badge */}
                        <div className="relative">
                          <button className="p-2 bg-white rounded-full shadow-sm text-slate-700 transition">
                            <Bell className="w-4 h-4" />
                          </button>
                          <span className="absolute top-1 right-1 w-2 h-2 bg-red-600 rounded-full border border-white"></span>
                        </div>
                      </div>

                      {/* Header Date and Section Tag */}
                      <div className="px-5 py-2">
                        <span className="text-[10px] uppercase font-black tracking-widest text-blue-600">BROADCAST PLATFORM</span>
                        <h2 className="text-2xl font-black text-slate-900 font-sans tracking-tight">Public Square</h2>
                        <span className="text-xs text-slate-500 font-medium">{new Date().toDateString()}</span>
                      </div>

                      {/* Gists vs Community News Subtab (Phase 1 key constraint!) */}
                      <div className="mx-5 my-2 bg-slate-200/60 p-1 rounded-2xl flex border border-slate-200">
                        <button 
                          onClick={() => handleSetFeedSubTab('news')}
                          className={`flex-1 py-1 px-1.5 text-center text-[10.5px] font-black rounded-xl transition uppercase tracking-tight ${
                            feedSubTab === 'news' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                          }`}
                          id="tab-feed-news"
                        >
                          News
                        </button>
                        <button 
                          onClick={() => handleSetFeedSubTab('gists')}
                          className={`flex-1 py-1 px-1.5 text-center text-[10.5px] font-black rounded-xl transition uppercase tracking-tight ${
                            feedSubTab === 'gists' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                          }`}
                          id="tab-feed-gists"
                        >
                          Gists
                        </button>
                        <button 
                          onClick={() => handleSetFeedSubTab('headlines')}
                          className={`flex-1 py-1 px-1.5 text-center text-[10.5px] font-black rounded-xl transition uppercase tracking-tight flex items-center justify-center gap-0.5 ${
                            feedSubTab === 'headlines' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                          }`}
                          id="tab-feed-headlines"
                        >
                          <Rss className="w-3 h-3 text-blue-500 shrink-0" /> RSS
                        </button>
                      </div>

                      {/* Category Slider Capsule list */}
                      <div className="flex gap-2 items-center px-5 py-2 overflow-x-auto no-scrollbar select-none">
                        {(feedSubTab === 'gists' ? GIST_CATEGORIES : NEWS_CATEGORIES).map(cat => (
                          <button
                            key={cat}
                            onClick={() => setCategoryFilter(cat)}
                            className={`px-4 py-1.5 rounded-full text-xs font-bold transition whitespace-nowrap ${
                              categoryFilter === cat 
                                ? 'bg-blue-600 text-white shadow-md shadow-blue-500/15' 
                                : 'bg-white/80 hover:bg-white text-slate-600 border border-slate-100 hover:border-slate-200'
                            }`}
                          >
                            {cat}
                          </button>
                        ))}
                      </div>

                      {/* Moment vs Status Slider (If inside gists subtab) */}
                      {feedSubTab === 'gists' && (
                        <div className="px-5 py-2">
                          <div className="bg-slate-200/50 p-1 rounded-xl flex border border-slate-100/60 shadow-inner">
                            <button
                              onClick={() => setGistSectionTab('status')}
                              className={`flex-1 py-1.5 text-center text-[11px] font-black rounded-lg transition uppercase tracking-tight flex items-center justify-center gap-1.5 ${
                                gistSectionTab === 'status' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600 hover:text-slate-800'
                              }`}
                            >
                              Status ({gists.length})
                            </button>
                            <button
                              onClick={() => setGistSectionTab('moment')}
                              className={`flex-1 py-1.5 text-center text-[11px] font-black rounded-lg transition uppercase tracking-tight flex items-center justify-center gap-1.5 ${
                                gistSectionTab === 'moment' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600 hover:text-slate-800'
                              }`}
                            >
                              Moment ({gists.filter(g => !!g.image).length})
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Latest vs Trending Sort Options */}
                      <div className="px-5 py-1.5 flex items-center justify-between text-xs text-slate-500 font-bold border-b border-slate-100">
                        <span>Showing {categoryFilter} feed results</span>
                        <div className="flex items-center gap-2">
                          <button 
                            onClick={() => setSortOrder('latest')}
                            className={`hover:text-slate-900 transition pb-0.5 ${sortOrder === 'latest' ? 'text-blue-600 border-b border-blue-600 font-black' : ''}`}
                          >
                            Latest
                          </button>
                          <span>|</span>
                          <button 
                            onClick={() => setSortOrder('trending')}
                            className={`hover:text-slate-900 transition pb-0.5 ${sortOrder === 'trending' ? 'text-blue-600 border-b border-blue-600 font-black' : ''}`}
                          >
                            Trending
                          </button>
                        </div>
                      </div>

                      {/* The Feed Stream */}
                      <div className="flex-1 p-4 space-y-4 pb-24">
                        
                        {feedSubTab === 'news' ? (
                          filteredNews.length === 0 ? (
                            <div className="text-center py-10 px-5 bg-white rounded-3xl border border-slate-200 shadow-sm space-y-2">
                              <p className="text-slate-400 text-xs font-bold font-sans">No matching News articles found.</p>
                              <button 
                                onClick={() => setIsCreateOpen(true)}
                                className="text-xs bg-blue-600 text-white hover:bg-blue-700 px-3 py-1.5 rounded-xl font-bold transition inline-flex items-center gap-1"
                              >
                                <Plus className="w-3.5 h-3.5" /> Submit First Post
                              </button>
                            </div>
                          ) : (
                            newsWithAds.map((item: any, idx) => {
                              if (item.type === 'ad') {
                                return <GoogleAdUnit key={item.id} ad={item as AdItem} format="news" />;
                              }
                              const article = item as NewsItem;

                              if (isItemCollapsed(article) && !revealedItems.includes(article.id)) {
                                return renderCollapsedPlaceholder(article, 'News Article');
                              }

                              // Standard design for first big card, and compressed layout for others to match screenshot look and feel
                              const isHeroCard = idx === 0 && categoryFilter === 'All';
                              if (isHeroCard) {
                                return (
                                  <div 
                                    key={article.id} 
                                    onClick={() => setActivePostId(article.id)}
                                    className="relative bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-200 hover:border-blue-300 transition cursor-pointer group"
                                  >
                                    <div className="relative h-44 overflow-hidden">
                                      <img 
                                        src={article.image} 
                                        alt={article.title}
                                        className="w-full h-full object-cover group-hover:scale-105 transition duration-500" 
                                      />
                                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent flex flex-col justify-end p-4">
                                        <div className="flex items-center gap-1.5 text-xs text-white/90 font-bold mb-1">
                                          <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0"></span>
                                          {getSourceLogo(article.sourceLabel) && (
                                            <img 
                                              src={getSourceLogo(article.sourceLabel)!} 
                                              alt="" 
                                              className="w-4 h-4 object-contain rounded bg-white p-0.5 shrink-0"
                                              referrerPolicy="no-referrer"
                                            />
                                          )}
                                          <span>{article.sourceLabel || 'CNN Indonesia'} • 12h</span>
                                        </div>
                                        <h3 className="text-sm font-black text-white leading-snug line-clamp-2">
                                          {article.title}
                                        </h3>
                                      </div>
                                    </div>
                                    <div className="p-4 space-y-2">
                                      <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                                        {article.body}
                                      </p>
                                      <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 font-bold">
                                        <span className="text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md uppercase text-[9px] tracking-wide">{article.category}</span>
                                        <div className="flex items-center gap-3">
                                          <span className="flex items-center gap-0.5"><ThumbsUp className="w-3 h-3 text-emerald-500" /> {article.score}</span>
                                          <span className="flex items-center gap-0.5"><MessageSquare className="w-3 h-3 text-blue-500" /> {article.commentsCount}</span>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                );
                              }

                              return (
                                <div 
                                  key={article.id}
                                  onClick={() => setActivePostId(article.id)}
                                  className="bg-white p-3.5 rounded-2xl border border-slate-200 hover:border-blue-300 transition shadow-xs flex items-start gap-3 cursor-pointer group"
                                >
                                  <div className="flex-1 space-y-1 text-left">
                                    <div className="flex items-center gap-1.5 text-[10px] text-slate-450 font-bold">
                                      {getSourceLogo(article.sourceLabel) && (
                                        <img 
                                          src={getSourceLogo(article.sourceLabel)!} 
                                          alt="" 
                                          className="w-3.5 h-3.5 object-contain rounded bg-white border border-slate-150 p-0.5 shrink-0"
                                          referrerPolicy="no-referrer"
                                        />
                                      )}
                                      <span className="text-slate-705 font-black uppercase text-[9px] tracking-wide">{article.sourceLabel || 'CNN Indonesia'}</span>
                                      <span>• 12h</span>
                                    </div>
                                    <h4 className="text-xs font-extrabold text-slate-900 group-hover:text-blue-700 leading-snug line-clamp-2 transition duration-150">
                                      {article.title}
                                    </h4>
                                    <p className="text-[10px] text-slate-400 line-clamp-2 leading-relaxed">
                                      {article.body}
                                    </p>
                                    <div className="flex items-center gap-4 text-[10.5px] font-semibold text-slate-400 pt-1">
                                      <span>{article.readTime}</span>
                                      <span className="flex items-center gap-0.5"><ThumbsUp className="w-3 h-3 text-emerald-500" /> {article.score}</span>
                                      <span className="flex items-center gap-0.5"><MessageSquare className="w-3 h-3 text-blue-500" /> {article.commentsCount}</span>
                                    </div>
                                  </div>
                                  {article.image && (
                                    <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0 border border-slate-100 bg-slate-50">
                                      <img src={article.image} alt="Thumbnail" className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                                    </div>
                                  )}
                                </div>
                              );
                            })
                          )
                        ) : feedSubTab === 'gists' ? (
                          filteredGists.length === 0 ? (
                            <div className="text-center py-10 px-5 bg-white rounded-3xl border border-slate-200 shadow-sm">
                              <p className="text-slate-400 text-xs font-bold leading-relaxed">No Gists created in {categoryFilter} yet.</p>
                            </div>
                          ) : (
                            gistsWithAds.map((item: any) => {
                              if (item.type === 'ad') {
                                return <GoogleAdUnit key={item.id} ad={item as AdItem} format="gist" />;
                              }
                              const gist = item as GistItem;

                              if (isItemCollapsed(gist) && !revealedItems.includes(gist.id)) {
                                return renderCollapsedPlaceholder(gist, 'Gist');
                              }

                              return (
                                <motion.div 
                                  key={gist.id}
                                  initial={{ opacity: 0, y: 15 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  exit={{ opacity: 0, y: -15 }}
                                  transition={{ duration: 0.3 }}
                                  onClick={() => setActivePostId(gist.id)}
                                  className="bg-white p-5 border-b border-rose-100/10 border-slate-100 hover:bg-slate-50/50 transition-all duration-300 cursor-pointer text-left group"
                                >
                                  <div className="flex gap-3">
                                    {/* Left side: Profile Avatar */}
                                    <div className="w-10 h-10 rounded-full overflow-hidden shrink-0 border border-slate-100 bg-slate-50 relative">
                                      <img 
                                        src={getProfileAvatar(gist.authorName)} 
                                        alt={gist.authorName} 
                                        className="w-full h-full object-cover select-none"
                                        referrerPolicy="no-referrer"
                                      />
                                    </div>

                                    {/* Right side: Post Main body */}
                                    <div className="flex-1 min-w-0">
                                      {/* Header name & timer info block */}
                                      <div className="flex items-center justify-between">
                                        <div className="flex items-baseline gap-1.5 min-w-0">
                                          <span className="text-[14px] font-black text-slate-900 hover:underline tracking-tight truncate block">
                                            {gist.authorName}
                                          </span>
                                          <span className="text-[11px] text-slate-400 font-medium select-none shrink-0">•</span>
                                          <span className="text-[11px] text-slate-400 font-bold tracking-wide uppercase select-none shrink-0">
                                            {getRelativeTime(gist.createdAt)}
                                          </span>
                                        </div>
                                        <button className="p-1 hover:bg-slate-100 rounded-full text-slate-300 hover:text-slate-500 transition shrink-0">
                                          <MoreHorizontal className="w-4 h-4" />
                                        </button>
                                      </div>

                                      {/* Category Label Capsule row */}
                                      <div className="mt-0.5">
                                        <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded-md select-none ${getCategoryStyle(gist.category)}`}>
                                          {gist.category}
                                        </span>
                                      </div>

                                      {/* Content Text Block */}
                                      <p className="text-[13.5px] font-normal text-slate-800 leading-relaxed tracking-tight text-left mt-2 whitespace-pre-wrap">
                                        {gist.text}
                                      </p>

                                      {/* Threaded Quoted reply box (michael taeh status inset layout) */}
                                      {gist.id === 'gist-2' && (
                                        <div className="border border-slate-200/80 rounded-[14px] p-4 mt-3 bg-white text-left hover:border-slate-300 transition-colors group/nested relative">
                                          <div className="flex items-center gap-2 select-none">
                                            <div className="w-5 h-5 rounded-full overflow-hidden border border-slate-100 shrink-0 bg-slate-50">
                                              <img 
                                                src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200" 
                                                alt="Sitti" 
                                                className="w-full h-full object-cover" 
                                                referrerPolicy="no-referrer"
                                              />
                                            </div>
                                            <span className="text-[11.5px] font-black text-slate-800 uppercase tracking-tight">Sitti Rumjarum</span>
                                            <span className="text-[10px] text-slate-400 font-extrabold">• 2h</span>
                                          </div>
                                          <p className="text-[12.5px] font-bold text-slate-900 leading-relaxed tracking-tight mt-1.5 hover:text-blue-600 transition-colors">
                                            Tesla CEO Elon Musk Officially Terminates $44 Billion Twitter Deal - Twitter Threatens Lawsuit
                                          </p>
                                          <span className="text-[10.5px] text-slate-400 font-bold tracking-wide uppercase mt-1.5 inline-block cursor-pointer hover:underline select-none">
                                            read more &gt;
                                          </span>
                                        </div>
                                      )}

                                      {/* Attached media image (Hodden Alexander photo status card card) */}
                                      {gist.image && (
                                        <div className="rounded-[18px] overflow-hidden max-h-52 border border-slate-100 bg-slate-50 mt-3 shadow-2xs relative select-none">
                                          <img 
                                            src={gist.image} 
                                            alt="Attached media" 
                                            className="w-full object-cover max-h-52 hover:scale-[1.015] transition-transform duration-500" 
                                            referrerPolicy="no-referrer"
                                          />
                                        </div>
                                      )}

                                      {/* Social Interaction Buttons list */}
                                      <div className="flex items-center justify-between pt-3.5 mt-3 text-slate-400 text-xs select-none">
                                        
                                        {/* Heart/Like Button */}
                                        <motion.button 
                                          whileHover={{ scale: 1.08 }}
                                          whileTap={{ scale: 0.93 }}
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            handleVote(gist.id, 'gist', 'up', e);
                                          }}
                                          className={`flex items-center gap-1.5 px-1 py-0.5 rounded-lg transition ${
                                            gist.votes?.up?.includes(clientId) 
                                              ? 'text-rose-500 font-bold' 
                                              : 'hover:text-slate-600'
                                          }`}
                                        >
                                          <Heart className={`w-4 h-4 ${gist.votes?.up?.includes(clientId) ? 'fill-rose-500 text-rose-500' : ''}`} />
                                          <span className="text-[11px] font-medium text-slate-500">{gist.likesCount || (gist.votes?.up?.length ? gist.votes.up.length + 120 : 123)}</span>
                                        </motion.button>

                                        {/* Comment Bubble Button */}
                                        <motion.button 
                                          whileHover={{ scale: 1.08 }}
                                          whileTap={{ scale: 0.93 }}
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            setActivePostId(gist.id);
                                          }}
                                          className="flex items-center gap-1.5 px-1 py-0.5 rounded-lg transition hover:text-slate-600 text-slate-400"
                                        >
                                          <MessageSquare className="w-4 h-4" />
                                          <span className="text-[11px] font-medium text-slate-500">{gist.commentsCount || 42}</span>
                                        </motion.button>

                                        {/* Retweet/Repost Button (Success toast feedback!) */}
                                        <motion.button 
                                          whileHover={{ scale: 1.08 }}
                                          whileTap={{ scale: 0.93 }}
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            addToast('Reposted successfully to your network!', 'success');
                                            gist.retweetsCount = (gist.retweetsCount || 90) + 1;
                                            setGists([...gists]);
                                          }}
                                          className="flex items-center gap-1.5 px-1 py-0.5 rounded-lg text-emerald-500 transition hover:text-emerald-600"
                                        >
                                          <Repeat2 className="w-4 h-4" />
                                          <span className="text-[11px] font-bold">{gist.retweetsCount || 90}</span>
                                        </motion.button>

                                        {/* Send/Share link button */}
                                        <motion.button 
                                          whileHover={{ scale: 1.08 }}
                                          whileTap={{ scale: 0.93 }}
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            navigator.clipboard.writeText(`${window.location.origin}/post/${gist.id}`);
                                            addToast('Post link copied to clipboard!', 'success');
                                          }}
                                          className="flex items-center gap-1.5 px-1 py-0.5 rounded-lg transition hover:text-slate-600 text-slate-400 font-sans font-medium"
                                        >
                                          <Share2 className="w-4 h-4" />
                                          <span className="text-[11px] text-slate-500">{gist.sharesCount || 12} shared</span>
                                        </motion.button>

                                        {/* Star Button */}
                                        <motion.button 
                                          whileHover={{ scale: 1.08 }}
                                          whileTap={{ scale: 0.93 }}
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            addToast('Added post to starred favorites!', 'success');
                                            gist.starsCount = (gist.starsCount || 237) + 1;
                                            setGists([...gists]);
                                          }}
                                          className="flex items-center gap-1.5 px-1 py-0.5 rounded-lg text-amber-500 transition hover:text-amber-600"
                                        >
                                          <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
                                          <span className="text-[11px] font-bold">{gist.starsCount || 237}</span>
                                        </motion.button>

                                      </div>
                                    </div>
                                  </div>
                                </motion.div>
                              );
                            })
                          )
                        ) : (
                          // RENDER RSS HEADLINES (Branch 3)
                          filteredHeadlines.length === 0 ? (
                            <div className="text-center py-10 px-5 bg-white rounded-3xl border border-slate-200 shadow-sm space-y-2">
                              <p className="text-slate-400 text-xs font-bold leading-relaxed">No RSS Headlines found in {categoryFilter}.</p>
                              <p className="text-[10px] text-slate-400">Articles are automatically polled from Nigerian outlets and added gradually.</p>
                            </div>
                          ) : (
                            headlinesWithAds.map((item: any) => {
                              if (item.type === 'ad') {
                                return <GoogleAdUnit key={item.id} ad={item as AdItem} format="headline" />;
                              }
                              const headline = item as any;

                              return (
                                <div 
                                  key={headline.id}
                                  onClick={() => setActivePostId(headline.id)}
                                  className="bg-white p-3.5 rounded-3xl border border-slate-200 hover:border-blue-300 transition shadow-xs flex items-start gap-3 cursor-pointer group text-left"
                                >
                                  <div className="flex-1 space-y-1.5 min-w-0">
                                    <div className="flex flex-wrap items-center gap-1.5 text-[9.5px] text-slate-400 font-extrabold">
                                      {headline.isTrending ? (
                                        <span className="px-1.5 py-0.5 bg-rose-50 text-rose-600 rounded text-[8px] uppercase tracking-wider font-black flex items-center gap-0.5 border border-rose-100 shrink-0">
                                          <Flame className="w-2.5 h-2.5 text-rose-500 shrink-0 fill-rose-500 animate-pulse" /> TRENDING
                                        </span>
                                      ) : (
                                        <span className="px-1.5 py-0.5 bg-blue-50 text-blue-600 rounded text-[8px] uppercase tracking-wider font-black flex items-center gap-0.5 shrink-0">
                                          <Sparkles className="w-2.5 h-2.5 text-blue-500 shrink-0" /> AI Digested
                                        </span>
                                      )}
                                      
                                      {headline.video_url && (
                                        <span className="px-1.5 py-0.5 bg-amber-50 text-amber-700 rounded text-[8px] uppercase tracking-wider font-black flex items-center gap-0.5 border border-amber-100 shrink-0">
                                          <Video className="w-2.5 h-2.5 text-amber-600 shrink-0" /> VIDEO
                                        </span>
                                      )}

                                      {headline.trendingScore && headline.trendingScore > 1 && (
                                        <span className="px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded text-[8px] tracking-wider font-extrabold shrink-0">
                                          {headline.trendingScore} sources
                                        </span>
                                      )}

                                      {getSourceLogo(headline.sourceLabel) && (
                                        <img 
                                          src={getSourceLogo(headline.sourceLabel)!} 
                                          alt="" 
                                          className="w-3.5 h-3.5 object-contain rounded bg-white border border-slate-150 p-0.5 shrink-0"
                                          referrerPolicy="no-referrer"
                                        />
                                      )}
                                      <span className="text-slate-705 font-black hover:underline uppercase shrink-0">
                                        {headline.sourceLabel}
                                      </span>
                                      <span className="shrink-0">• {new Date(headline.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                    </div>
                                    <h4 className="text-xs font-black text-slate-900 group-hover:text-blue-700 leading-snug line-clamp-2 transition duration-150">
                                      {headline.title}
                                    </h4>
                                    <p className="text-[10.5px] text-slate-500 line-clamp-2 leading-relaxed italic pr-1">
                                      "{headline.body}"
                                    </p>
                                    <div className="flex items-center justify-between text-[10px] font-extrabold text-slate-400 pt-1">
                                      <span className="text-[9px] text-blue-600 bg-blue-50 px-2 py-0.5 rounded uppercase tracking-wide">{headline.category}</span>
                                      <div className="flex items-center gap-3">
                                        <span className="flex items-center gap-1 hover:text-blue-600">
                                          <MessageSquare className="w-3.5 h-3.5 text-blue-500" />
                                          <span>{comments.filter(c => c.postId === headline.id).length} comments</span>
                                        </span>
                                        <a 
                                          href={headline.sourceLink} 
                                          target="_blank" 
                                          rel="noreferrer"
                                          onClick={(e) => e.stopPropagation()}
                                          className="inline-flex items-center gap-0.5 text-slate-400 hover:text-blue-600 transition"
                                        >
                                          <ExternalLink className="w-3 h-3" /> Link
                                        </a>
                                      </div>
                                    </div>
                                  </div>
                                  {headline.image && (
                                    <div className="w-16 h-16 rounded-2xl overflow-hidden shrink-0 border border-slate-100 bg-slate-50">
                                      <img src={headline.image} alt="Thumbnail" className="w-full h-full object-cover group-hover:scale-105 transition duration-300" referrerPolicy="no-referrer" />
                                    </div>
                                  )}
                                </div>
                              );
                            })
                          )
                        )}

                      </div>
                    </div>
                  )
                )}

                  {/* TAB 2: EXPLORE / DISCOVER (Middle Mockup Screenshot layout) */}
                  {currentTab === 'explore' && (
                    <div className="flex-1 flex flex-col">
                      
                      {/* Search Bar Block */}
                      <div className="px-5 pt-5 pb-3 bg-white border-b border-slate-100 sticky top-0 z-20 space-y-3">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 relative flex items-center">
                            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 z-10" />
                            <input 
                              type="text"
                              value={searchQuery}
                              onChange={(e) => setSearchQuery(e.target.value)}
                              placeholder=""
                              className="w-full pl-9 pr-8 py-2 bg-slate-100 text-xs rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-950 font-semibold relative z-0"
                            />
                            
                            {/* Animated placeholders inside the input */}
                            <AnimatePresence mode="wait">
                              {!searchQuery && (
                                <motion.div
                                  key={trendingTopicIndex}
                                  initial={{ opacity: 0, y: 7 }}
                                  animate={{ opacity: 0.6, y: 0 }}
                                  exit={{ opacity: 0, y: -7 }}
                                  transition={{ duration: 0.35, ease: "easeInOut" }}
                                  className="absolute left-9 top-1/2 -translate-y-1/2 pointer-events-none text-[10px] text-slate-500 font-medium select-none flex items-center gap-1 max-w-[80%]"
                                >
                                  <span>Search:</span>
                                  <span className="text-blue-600 font-extrabold truncate">"{TRENDING_SEARCH_SUGGESTIONS[trendingTopicIndex]}"</span>
                                </motion.div>
                              )}
                            </AnimatePresence>

                            {searchQuery && (
                              <button onClick={() => setSearchQuery('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 bg-slate-200/60 hover:bg-slate-250 p-1 text-slate-500 hover:text-slate-900 rounded-full flex items-center justify-center transition z-10 duration-200">
                                <X className="w-2.5 h-2.5" />
                              </button>
                            )}
                          </div>
                          <button onClick={() => setSearchQuery('')} className="text-xs font-bold text-slate-500 hover:text-blue-600 transition">
                            Cancel
                          </button>
                        </div>

                        {/* Top Categories for explore */}
                        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
                          {NEWS_CATEGORIES.map(cat => (
                            <button
                              key={cat}
                              onClick={() => setCategoryFilter(cat)}
                              className={`px-3 py-1 bg-slate-50 hover:bg-slate-100 border text-[10px] font-bold rounded-lg transition ${
                                categoryFilter === cat ? 'bg-blue-600 hover:bg-blue-700 text-white border-blue-600' : 'text-slate-600 border-slate-200'
                              }`}
                            >
                              {cat}
                            </button>
                          ))}
                        </div>
                      </div>

                      {searchQuery.trim() !== '' ? (
                        /* --- REAL-TIME SEARCH RESULTS VIEWER --- */
                        <div className="flex-1 flex flex-col min-h-0 bg-[#F4F6F9]">
                          
                          {/* Search Subtabs bar */}
                          <div className="px-5 py-2.5 bg-white border-b border-slate-100 flex gap-2 overflow-x-auto no-scrollbar scroll-smooth shrink-0 sticky top-0 z-10">
                            {[
                              { id: 'all', label: 'All', count: totalMatchCount },
                              { id: 'news', label: 'News', count: matchedNews.length },
                              { id: 'gists', label: 'Observations', count: matchedGists.length },
                              { id: 'headlines', label: 'Wire Feeds', count: matchedHeadlines.length }
                            ].map(st => (
                              <button
                                key={st.id}
                                onClick={() => setSearchResultTab(st.id as any)}
                                className={`px-3 py-1.5 rounded-lg text-[9.5px] font-black uppercase tracking-wider flex items-center gap-1.5 transition ${
                                  searchResultTab === st.id 
                                    ? 'bg-blue-600 text-white shadow-sm' 
                                    : 'bg-slate-50 text-slate-600 hover:text-slate-900 border border-slate-150'
                                }`}
                              >
                                <span>{st.label}</span>
                                <span className={`text-[8px] font-black px-1.5 py-0.2 rounded-full ${
                                  searchResultTab === st.id ? 'bg-white/25 text-white' : 'bg-slate-200/80 text-slate-500'
                                }`}>{st.count}</span>
                              </button>
                            ))}
                          </div>

                          {/* Search Results listing or empty state */}
                          <div className="flex-1 overflow-y-auto no-scrollbar px-4 py-4 pb-24 space-y-4">
                            {totalMatchCount === 0 ? (
                              <div className="flex-1 flex flex-col items-center justify-center py-12 px-6 text-center space-y-4 bg-white rounded-3xl border border-slate-150 shadow-xs m-2">
                                <div className="w-14 h-14 bg-blue-50/80 rounded-full flex items-center justify-center text-xl font-bold animate-pulse shadow-sm">
                                  <Search className="w-5 h-5 text-blue-600" />
                                </div>
                                <div className="space-y-1">
                                  <h4 className="text-xs font-black text-slate-950 uppercase tracking-wide">No Matches on Public Square</h4>
                                  <p className="text-[11px] text-slate-505 max-w-xs leading-relaxed">We loaded zero matching news articles, community observations, or RSS streams containing "{searchQuery}".</p>
                                </div>
                                
                                <div className="w-full pt-1.5 max-w-xs space-y-2 text-left">
                                  <span className="text-[9px] uppercase font-black text-slate-400 tracking-wider block text-center">Try hot keywords instead:</span>
                                  <div className="flex flex-wrap gap-1 justify-center">
                                    {["Starliner", "Sharon Stone", "Turkey", "satellites", "Fuel"].map(seed => (
                                      <button
                                        key={seed}
                                        onClick={() => setSearchQuery(seed)}
                                        className="px-2.5 py-1 text-[10px] font-extrabold text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition"
                                      >
                                        #{seed}
                                      </button>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            ) : (
                              <div className="space-y-5">
                                
                                {/* News Matches Section */}
                                {(searchResultTab === 'all' || searchResultTab === 'news') && matchedNews.length > 0 && (
                                  <div className="space-y-3">
                                    {searchResultTab === 'all' && (
                                      <div className="flex items-center justify-between border-b border-slate-205 pb-1.5 px-1">
                                        <span className="text-[9px] font-black uppercase tracking-widest text-slate-705 flex items-center gap-1.5">
                                          <span className="w-1.5 h-1.5 rounded-full bg-blue-600"></span> News Articles
                                        </span>
                                        <span className="text-[9px] text-slate-400 font-extrabold">{matchedNews.length} matches</span>
                                      </div>
                                    )}
                                    {matchedNews.map(item => (
                                      <div 
                                        key={item.id}
                                        onClick={() => setActivePostId(item.id)}
                                        className="bg-white p-3.5 rounded-2xl border border-slate-200 hover:border-blue-300 transition shadow-xs cursor-pointer flex flex-col space-y-2 text-left"
                                      >
                                        <div className="flex justify-between items-start gap-4">
                                          <div className="space-y-1 flex-1 min-w-0">
                                            <div className="flex items-center gap-1.5">
                                              <span className="text-[8px] font-black text-blue-650 uppercase bg-blue-50 px-1.5 py-0.2 rounded-md tracking-wider">{item.category}</span>
                                              <span className="text-[8px] text-slate-305">•</span>
                                              {getSourceLogo(item.sourceLabel) && (
                                                <img 
                                                  src={getSourceLogo(item.sourceLabel)!} 
                                                  alt="" 
                                                  className="w-3.5 h-3.5 object-contain rounded bg-white border border-slate-150 p-0.5 shrink-0"
                                                  referrerPolicy="no-referrer"
                                                />
                                              )}
                                              <span className="text-[9px] font-black text-slate-705 uppercase">{item.sourceLabel || 'CNN'}</span>
                                            </div>
                                            <h4 className="text-[11px] font-extrabold text-slate-900 leading-tight line-clamp-2">{item.title}</h4>
                                            <p className="text-[10px] text-slate-500 line-clamp-2 leading-relaxed">{item.body}</p>
                                          </div>
                                          {item.image && (
                                            <img src={item.image} alt="" className="w-12 h-12 rounded-xl object-cover shrink-0 border border-slate-100 bg-slate-50" referrerPolicy="no-referrer" />
                                          )}
                                        </div>
                                        <div className="flex items-center justify-between text-[8.5px] text-slate-400 font-bold pt-1.5 border-t border-slate-50">
                                          <span>Reported by {item.authorName}</span>
                                          <div className="flex items-center gap-2">
                                            <span className="flex items-center gap-0.5 text-emerald-500"><ThumbsUp className="w-2.5 h-2.5" /> {item.score}</span>
                                            <span className="flex items-center gap-0.5 text-blue-500"><MessageSquare className="w-2.5 h-2.5" /> {item.commentsCount}</span>
                                          </div>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                )}

                                {/* Gist Matches Section */}
                                {(searchResultTab === 'all' || searchResultTab === 'gists') && matchedGists.length > 0 && (
                                  <div className="space-y-3">
                                    {searchResultTab === 'all' && (
                                      <div className="flex items-center justify-between border-b border-slate-205 pb-1.5 px-1 pt-1">
                                        <span className="text-[9px] font-black uppercase tracking-widest text-slate-705 flex items-center gap-1.5">
                                          <span className="w-1.5 h-1.5 rounded-full bg-purple-600"></span> Observations
                                        </span>
                                        <span className="text-[9px] text-slate-400 font-extrabold">{matchedGists.length} matches</span>
                                      </div>
                                    )}
                                    {matchedGists.map(item => {
                                      const charCode = item.authorName.charCodeAt(0) || 0;
                                      const avatarColor = AVATAR_COLORS[charCode % AVATAR_COLORS.length];
                                      return (
                                        <div 
                                          key={item.id}
                                          onClick={() => setActivePostId(item.id)}
                                          className="bg-white p-3.5 rounded-2xl border border-slate-200 hover:border-purple-300 transition shadow-xs cursor-pointer flex flex-col space-y-2 text-left"
                                        >
                                          <div className="flex gap-3">
                                            <div className={`w-8 h-8 rounded-full ${avatarColor} flex items-center justify-center text-white font-black text-xs shrink-0 shadow-sm uppercase`}>
                                              {item.authorName.slice(0, 2)}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                              <div className="flex items-center gap-1.5">
                                                <span className="text-[10px] font-extrabold text-slate-800">{item.authorName}</span>
                                                <span className="text-[8px] font-bold text-purple-650 bg-purple-50 px-1.5 py-0.2 rounded-md uppercase tracking-wider">{item.category}</span>
                                              </div>
                                              <p className="text-[11px] text-slate-700 leading-relaxed font-semibold mt-1 line-clamp-3">{item.text}</p>
                                            </div>
                                          </div>
                                          <div className="flex items-center justify-between text-[8.5px] text-slate-400 font-bold pt-1.5 border-t border-slate-50">
                                            <span>Posted anonymously</span>
                                            <div className="flex items-center gap-2">
                                              <span className="flex items-center gap-0.5 text-emerald-500"><ThumbsUp className="w-2.5 h-2.5" /> {item.votes.up.length}</span>
                                              <span className="flex items-center gap-0.5 text-blue-500"><MessageSquare className="w-2.5 h-2.5" /> {item.commentsCount}</span>
                                            </div>
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                )}

                                {/* Headline Matches Section */}
                                {(searchResultTab === 'all' || searchResultTab === 'headlines') && matchedHeadlines.length > 0 && (
                                  <div className="space-y-3">
                                    {searchResultTab === 'all' && (
                                      <div className="flex items-center justify-between border-b border-slate-205 pb-1.5 px-1 pt-1">
                                        <span className="text-[9px] font-black uppercase tracking-widest text-slate-705 flex items-center gap-1.5">
                                          <span className="w-1.5 h-1.5 rounded-full bg-red-650"></span> RSS Wire Feeds
                                        </span>
                                        <span className="text-[9px] text-slate-400 font-extrabold">{matchedHeadlines.length} matches</span>
                                      </div>
                                    )}
                                    {matchedHeadlines.map(item => (
                                      <div 
                                        key={item.id}
                                        onClick={() => setActivePostId(item.id)}
                                        className="bg-white p-3.5 rounded-2xl border border-slate-200 hover:border-red-300 transition shadow-xs cursor-pointer flex flex-col space-y-2 text-left"
                                      >
                                        <div className="flex justify-between items-start gap-4">
                                          <div className="space-y-1 flex-1 min-w-0">
                                            <div className="flex items-center gap-1.5">
                                              {getSourceLogo(item.sourceLabel) && (
                                                <img 
                                                  src={getSourceLogo(item.sourceLabel)!} 
                                                  alt="" 
                                                  className="w-3.5 h-3.5 object-contain rounded bg-white border border-slate-150 p-0.5 shrink-0 inline-block mr-1"
                                                  referrerPolicy="no-referrer"
                                                />
                                              )}
                                              <span className="text-[9px] font-black text-slate-705 uppercase">{item.sourceLabel || "RSS"}</span>
                                              <span className="text-[8px] text-slate-305">•</span>
                                              <span className="text-[8px] font-extrabold text-slate-450 uppercase">{item.category}</span>
                                            </div>
                                            <h4 className="text-[11px] font-extrabold text-slate-900 leading-tight line-clamp-2">{item.title}</h4>
                                            {item.body && <p className="text-[10px] text-slate-500 line-clamp-2 leading-relaxed">{item.body}</p>}
                                          </div>
                                          {item.image && (
                                            <img src={item.image} alt="" className="w-12 h-12 rounded-xl object-cover shrink-0 border border-slate-100 bg-slate-50" referrerPolicy="no-referrer" />
                                          )}
                                        </div>
                                        <div className="flex items-center justify-between text-[8.5px] text-slate-400 font-bold pt-1.5 border-t border-slate-50">
                                          <span className="flex items-center gap-1"><Clock className="w-2.5 h-2.5" /> RSS feed stream</span>
                                          <span className="text-blue-600 font-extrabold hover:underline flex items-center gap-0.5">Read details <ArrowRight className="w-2 h-2" /></span>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                )}

                              </div>
                            )}
                          </div>
                        </div>
                      ) : (
                        /* --- NORMAL DISCOVER STREAM VIEW --- */
                        <>
                          {/* Trendy News segment title */}
                          <div className="px-5 pt-4 flex items-center justify-between">
                            <h3 className="text-xs font-black uppercase tracking-wider text-slate-500">Trendy news</h3>
                            <span className="text-[11px] font-bold text-blue-600 cursor-pointer">See all</span>
                          </div>

                          {/* Trendy news side slider */}
                          <div className="px-5 py-2.5 flex gap-3 overflow-x-auto no-scrollbar scroll-smooth">
                            {trendyNewsList.slice(0, 3).map(item => (
                              <div 
                                key={item.id}
                                onClick={() => setActivePostId(item.id)}
                                className="w-56 shrink-0 bg-white border border-slate-200 rounded-2xl overflow-hidden hover:border-blue-300 transition cursor-pointer flex flex-col justify-between"
                              >
                                <div className="h-28 overflow-hidden bg-slate-100 relative">
                                  <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
                                  <span className="absolute top-2 left-2 bg-blue-600 text-[8px] font-bold text-white uppercase px-1.5 py-0.5 rounded-full">
                                    {item.category}
                                  </span>
                                </div>
                                <div className="p-3 space-y-2">
                                  <p className="text-[11px] font-extrabold text-slate-800 line-clamp-2 leading-snug">
                                    {item.title}
                                  </p>
                                  <div className="flex items-center justify-between text-[9px] text-slate-400 font-bold">
                                    <span>5 articles • 4.2k reads</span>
                                    <span>12h</span>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>

                          {/* Media Publishers Section */}
                          <div className="px-5 pt-3 flex items-center justify-between">
                            <h3 className="text-xs font-black uppercase tracking-wider text-slate-500">Publishers</h3>
                            <span className="text-[11px] font-bold text-blue-600 cursor-pointer">See all</span>
                          </div>

                          <div className="px-5 py-2.5 flex items-center bg-white border-y border-slate-100 my-1 overflow-x-auto gap-4 no-scrollbar">
                            {[
                              { name: 'Punch', domain: 'punchng.com' },
                              { name: 'Vanguard', domain: 'vanguardngr.com' },
                              { name: 'Premium Times', domain: 'premiumtimesng.com' },
                              { name: 'The Guardian', domain: 'guardian.ng' },
                              { name: 'Daily Trust', domain: 'dailytrust.com' },
                              { name: 'The Cable', domain: 'thecable.ng' },
                              { name: 'Channels TV', domain: 'channelstv.com' },
                              { name: 'Nairametrics', domain: 'nairametrics.com' },
                              { name: 'Legit.ng', domain: 'legit.ng' }
                            ].map((pub, idx) => (
                              <div 
                                key={idx} 
                                onClick={() => setSearchQuery(pub.name)}
                                className="flex flex-col items-center gap-1 shrink-0 cursor-pointer group"
                              >
                                <div className="w-11 h-11 bg-white p-2 rounded-full border border-slate-200 shadow-sm flex items-center justify-center transition group-hover:scale-105">
                                  <img 
                                    src={`https://www.google.com/s2/favicons?sz=128&domain=${pub.domain}`} 
                                    alt={pub.name}
                                    className="w-full h-full object-contain rounded-full"
                                    referrerPolicy="no-referrer"
                                  />
                                </div>
                                <span className="text-[9px] font-extrabold text-slate-700">{pub.name}</span>
                              </div>
                            ))}
                          </div>

                          {/* Top News Stream */}
                          <div className="px-5 pt-3 flex items-center justify-between">
                            <h3 className="text-xs font-black uppercase tracking-wider text-slate-500">Top news</h3>
                            <span className="text-[11px] font-bold text-blue-600 cursor-pointer">See all</span>
                          </div>

                          <div className="p-4 space-y-3 pb-24">
                            {trendyNewsList.map(item => (
                              <div 
                                key={item.id}
                                onClick={() => setActivePostId(item.id)}
                                className="bg-white p-2.5 rounded-xl border border-slate-150 hover:border-blue-200 transition shadow-xs flex gap-3 cursor-pointer text-left"
                              >
                                {item.image && (
                                  <img src={item.image} alt="Thumbnail" className="w-16 h-16 rounded-lg object-cover shrink-0" />
                                )}
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-1.5 mb-1">
                                    {getSourceLogo(item.sourceLabel) && (
                                      <img 
                                        src={getSourceLogo(item.sourceLabel)!} 
                                        alt="" 
                                        className="w-3.5 h-3.5 object-contain rounded bg-white border border-slate-150 p-0.5 shrink-0"
                                        referrerPolicy="no-referrer"
                                      />
                                    )}
                                    <span className="text-[8px] font-black text-slate-705 uppercase tracking-widest">{item.sourceLabel || 'CNN'}</span>
                                  </div>
                                  <h4 className="text-[11px] font-bold text-slate-900 leading-tight line-clamp-2">{item.title}</h4>
                                  <p className="text-[9px] text-slate-400 mt-1">{item.readTime} • <ThumbsUp className="w-2.5 h-2.5 inline" /> {item.score}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </>
                      )}

                    </div>
                  )}

                  {/* TAB 3: BOOKMARKS / READ LATER */}
                  {currentTab === 'bookmarks' && (
                    <div className="flex-1 flex flex-col p-4">
                      <div className="py-2">
                        <span className="text-[10px] uppercase font-black text-blue-600 tracking-wider">SAVED HEADLINES</span>
                        <h3 className="text-xl font-black text-slate-900">Read Later Drawer</h3>
                        <p className="text-[11px] text-slate-500">Saved private session bookmarks</p>
                      </div>

                      <div className="mt-4 space-y-3 pb-24">
                        {bookmarks.length === 0 ? (
                          <div className="text-center py-12 px-4 bg-white/60 border border-dashed border-slate-200 rounded-3xl space-y-2.5">
                            <Bookmark className="w-5 h-5 text-slate-350 mx-auto" />
                            <h4 className="text-xs font-bold text-slate-400">Your Read Later List is Empty</h4>
                            <p className="text-[10px] text-slate-400 max-w-xs mx-auto">Click the bookmark icon at the top of any news article to preserve it indefinitely on your local dashboard.</p>
                          </div>
                        ) : (
                          [...news, ...gists].filter(p => bookmarks.includes(p.id)).map(item => (
                            <div 
                              key={item.id}
                              onClick={() => setActivePostId(item.id)}
                              className="bg-white p-3 rounded-2xl border border-slate-150 relative cursor-pointer hover:border-blue-300 transition text-left flex gap-3 items-center"
                            >
                              {item.image && (
                                <img src={item.image} alt="" className="w-12 h-12 object-cover rounded-lg shrink-0 bg-slate-50" />
                              )}
                              <div className="flex-1 min-w-0">
                                <span className="text-[9px] font-extrabold text-blue-600 uppercase bg-blue-50 px-1 py-0.2 rounded-md">{item.category}</span>
                                <h4 className="text-xs font-black text-slate-900 line-clamp-1 mt-0.5 leading-snug">
                                  {item.type === 'news' ? (item as NewsItem).title : item.text}
                                </h4>
                                <p className="text-[9px] text-slate-400">Created: {new Date(item.createdAt).toLocaleDateString()}</p>
                              </div>
                              <button 
                                onClick={(e) => handleToggleBookmark(item.id, e)}
                                className="p-1 text-slate-400 hover:text-red-500 transition"
                                title="Remove bookmark"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}

                  {/* TAB 4: PROFILE & INFO */}
                  {currentTab === 'profile' && (
                    <div className="flex-1 flex flex-col p-5 space-y-4 pb-24 scroll-smooth">
                      
                      {/* Identity Card */}
                      <div className="bg-slate-900 text-white p-5 rounded-[28px] space-y-4 shadow-xl border border-slate-800 relative overflow-hidden group">
                        {/* Background subtle mesh glow based on avatar color */}
                        <div className={`absolute -right-6 -top-6 w-32 h-32 rounded-full filter blur-3xl opacity-20 pointer-events-none transition duration-500 group-hover:scale-125 ${getAvatarColor(clientId)}`}></div>
                        
                        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                          <div className="space-y-0.5">
                            <p className="font-mono text-[9px] tracking-wider text-slate-500 uppercase font-black">Cryptographic ID Pass</p>
                            <div className="flex items-center gap-1.5">
                              <span className={`w-1.5 h-1.5 rounded-full ${getAvatarColor(clientId)} animate-pulse`}></span>
                              <span className="text-[10px] text-emerald-400 uppercase font-extrabold tracking-tight">Active Session</span>
                            </div>
                          </div>
                          
                          {/* Unique Identity Seed Pattern Grid */}
                          <div className="grid grid-cols-4 gap-[2px] w-9 h-9 p-0.5 bg-slate-950 rounded-lg shadow-inner ring-1 ring-slate-800 shrink-0">
                            {Array.from({ length: 16 }).map((_, i) => {
                              const charCode = clientId.charCodeAt(i % clientId.length) || 0;
                              const colorClass = AVATAR_COLORS[(charCode + i) % AVATAR_COLORS.length];
                              return (
                                <div 
                                  key={i} 
                                  className={`w-full h-full rounded-[1px] transition-all duration-300 ${colorClass}`}
                                />
                              );
                            })}
                          </div>
                        </div>

                        <div className="flex items-start gap-4">
                          {/* Left: Avatar with pulsing concentric border */}
                          <div className="relative shrink-0 flex flex-col items-center">
                            <div className={`w-14 h-14 rounded-2xl text-white font-black text-xl flex items-center justify-center shadow-lg relative z-10 select-none ${getAvatarColor(clientId)}`}>
                              {clientAnonName.slice(6, 8) || 'AN'}
                            </div>
                            <div className={`absolute inset-0 rounded-2xl opacity-25 filter blur-xs ${getAvatarColor(clientId)}`}></div>
                          </div>

                          {/* Right: Info and Quick Copy Actions */}
                          <div className="flex-1 min-w-0 space-y-2">
                            <div>
                              <p className="text-[9px] text-slate-500 font-mono font-bold uppercase tracking-wider">Pseudonymous Identifier</p>
                              <div className="flex items-center justify-between gap-1.5 bg-slate-950 px-2.5 py-1.5 rounded-xl border border-slate-800 mt-1">
                                <span className="text-xs font-mono font-extrabold text-slate-200 tracking-tight select-all">
                                  {clientAnonName}
                                </span>
                                <button
                                  onClick={handleCopyAnonId}
                                  className="p-1 hover:bg-slate-850 active:bg-slate-800 text-slate-450 hover:text-white transition rounded-md flex items-center gap-1.5"
                                  title="Copy Anon Identifier"
                                >
                                  {copiedAnon ? (
                                    <>
                                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                                      <span className="text-[9px] text-emerald-400 font-black animate-fade-in uppercase">Copied</span>
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="w-3.5 h-3.5 text-slate-400 hover:text-blue-400" />
                                      <span className="text-[9px] text-slate-500 font-bold uppercase">Copy</span>
                                    </>
                                  )}
                                </button>
                              </div>
                            </div>

                            {/* Device & network token details */}
                            <div className="space-y-1">
                              <p className="text-[9px] text-slate-500 font-mono font-bold uppercase tracking-wider leading-none font-black">Security Device Signature</p>
                              <p className="text-[10px] text-slate-400 font-mono truncate leading-none mt-1 select-all">{clientId || "Awaiting hardware token key..."}</p>
                            </div>
                          </div>
                        </div>

                        {/* Signature Color Map spectrum bar display */}
                        <div className="pt-3 border-t border-slate-850 space-y-1.5 text-left">
                          <p className="text-[8.5px] font-bold text-slate-500 font-mono uppercase tracking-wider">Unique Color Signature Spectrum</p>
                          <div className="flex items-center gap-1.5 h-2 rounded-full overflow-hidden w-full bg-slate-950 p-[2px]">
                            {Array.from({ length: 8 }).map((_, i) => {
                              const charCode = clientId.charCodeAt(i % clientId.length) || 0;
                              const colorClass = AVATAR_COLORS[(charCode * (i + 1)) % AVATAR_COLORS.length];
                              return (
                                <div 
                                  key={i} 
                                  title={`Spec Block ${i + 1}`}
                                  className={`flex-1 h-full rounded-xs transition-colors duration-200 ${colorClass}`}
                                />
                              );
                            })}
                          </div>
                        </div>

                        <div className="pt-2 border-t border-slate-850 flex items-center justify-between text-[10px] font-mono text-slate-400">
                          <div>
                            <span className="text-[8.5px] text-slate-500 font-bold">REPUTATION LEVEL</span>
                            <p className="text-[11px] font-black text-slate-200 uppercase tracking-tight">Square Citizen</p>
                          </div>
                          <div className="text-right">
                            <span className="text-[8.5px] text-slate-500 font-bold">BROADCASTS</span>
                            <p className="text-[11px] font-black text-slate-200">
                              {[...news, ...gists].filter(p => p.authorId === clientId).length} items
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Community Guard Status */}
                      <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-3xl space-y-2.5 text-left">
                        <div className="flex items-center gap-2">
                          <Activity className="w-4 h-4 text-blue-600 animate-pulse" />
                          <h4 className="text-xs font-black uppercase tracking-wider text-slate-700">Submissions Rate Regulator</h4>
                        </div>
                        <div className="space-y-1.5">
                          <div className="flex justify-between items-center text-[11px] font-bold text-slate-600">
                            <span>Hourly Rate Limit</span>
                            <span className={recentActionCount >= 5 ? "text-red-500 font-extrabold" : "text-blue-600"}>
                              {recentActionCount} / 5 used (last 60m)
                            </span>
                          </div>
                          <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                            <div 
                              className={`h-full rounded-full transition-all duration-300 ${recentActionCount >= 5 ? "bg-red-500" : "bg-blue-600"}`} 
                              style={{ width: `${Math.min(100, (recentActionCount / 5) * 100)}%` }}
                            ></div>
                          </div>
                        </div>
                        <div className="pt-2 border-t border-slate-100 space-y-1">
                          <p className="text-[10px] text-slate-400 font-medium flex items-start gap-1"><ShieldAlert className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" /> <span><span className="font-bold text-slate-500">Spam Guard Filter active:</span> Language containing unsolicited promotions (e.g. "buy crypto", "free money", "get rich", "gamble now") violates community standard guidelines and is automatically blocked on submission.</span></p>
                        </div>
                      </div>

                      {/* Your footprint list */}
                      <div className="space-y-1.5 text-left">
                        <h4 className="text-xs font-black uppercase tracking-wider text-slate-500">Your Anonymous Submissions</h4>
                        {
                          [...news, ...gists].filter(p => p.authorId === clientId).length === 0 ? (
                            <p className="text-[11px] text-slate-400 italic">No posts made from this browser yet.</p>
                          ) : (
                            <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                              {[...news, ...gists].filter(p => p.authorId === clientId).map(p => (
                                <div key={p.id} className="text-[11px] bg-white border border-slate-150 p-2 rounded-xl flex items-center justify-between">
                                  <span className="font-extrabold text-slate-800 truncate max-w-[180px]">
                                    {p.type === 'news' ? (p as NewsItem).title : p.text}
                                  </span>
                                  <span className="text-[8px] bg-slate-100 font-black uppercase px-2 py-0.5 rounded">{p.type}</span>
                                </div>
                              ))}
                            </div>
                          )
                        }
                      </div>

                      {/* Important Disclaimers Privacy section */}
                      <div className="bg-amber-50/70 border border-amber-200 p-3.5 rounded-2xl text-left space-y-1.5">
                        <div className="flex items-center gap-1.5 text-amber-800 text-xs font-black uppercase">
                          <ShieldAlert className="w-4 h-4 text-amber-600" />
                          <span>Strict Privacy Disclosures</span>
                        </div>
                        <p className="text-[10px] text-slate-700 leading-relaxed font-semibold">
                          Identity is purely device-persistent hash-based. No registration records compiled. 
                          IP records are logged on physical network edge points solely to mitigate bot-driven spam spikes.
                        </p>
                        <p className="text-[9px] text-amber-700 font-bold">
                          Rules: Defamatory text or coordinate harassment prompts client-level restriction bans by community algorithm consensus.
                        </p>
                      </div>

                    </div>
                  )}

                   {/* BOTTOM FLOATING capsule NAVIGATION PILL (Matches second mockup screenshot exactly!) */}
                   <div 
                     className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-slate-950/95 p-2 rounded-[32px] shadow-2xl flex items-center gap-2.5 z-50 border border-slate-800/80 backdrop-blur-md select-none animate-fade-in"
                     id="custom-capsule-navigation-bar"
                   >
                     {/* Tab 1: Home/Feed */}
                     <button
                       onClick={() => { setCurrentTab('feed'); setActivePostId(null); }}
                       className={`group flex items-center transition-all duration-300 rounded-full h-[40px] select-none cursor-pointer ${
                         currentTab === 'feed' 
                           ? 'bg-blue-600 pl-1 pr-4 gap-2 text-white shadow-lg' 
                           : 'p-0 text-slate-800 bg-transparent'
                       }`}
                       title="Feed Directory"
                       id="nav-feed"
                     >
                       <div className={`w-[32px] h-[32px] rounded-full flex items-center justify-center transition-all duration-300 ${
                         currentTab === 'feed' 
                           ? 'bg-white text-slate-950' 
                           : 'bg-white hover:bg-slate-100 text-slate-800 shadow'
                       }`}>
                         <Home className="w-[15px] h-[15px] stroke-[2.5]" />
                       </div>
                       {currentTab === 'feed' && (
                         <motion.span 
                           initial={{ opacity: 0, x: -4 }}
                           animate={{ opacity: 1, x: 0 }}
                           exit={{ opacity: 0, x: -4 }}
                           transition={{ duration: 0.2 }}
                           className="text-xs font-black tracking-wide"
                         >
                           Home
                         </motion.span>
                       )}
                     </button>

                     {/* Tab 2: Explore */}
                     <button
                       onClick={() => { setCurrentTab('explore'); setActivePostId(null); }}
                       className={`group flex items-center transition-all duration-300 rounded-full h-[40px] select-none cursor-pointer ${
                         currentTab === 'explore' 
                           ? 'bg-blue-600 pl-1 pr-4 gap-2 text-white shadow-lg' 
                           : 'p-0 text-slate-800 bg-transparent'
                       }`}
                       title="Search Topics"
                       id="nav-explore"
                     >
                       <div className={`w-[32px] h-[32px] rounded-full flex items-center justify-center transition-all duration-300 ${
                         currentTab === 'explore' 
                           ? 'bg-white text-slate-950' 
                           : 'bg-white hover:bg-slate-100 text-slate-800 shadow'
                       }`}>
                         <Compass className="w-[15px] h-[15px] stroke-[2.5]" />
                       </div>
                       {currentTab === 'explore' && (
                         <motion.span 
                           initial={{ opacity: 0, x: -4 }}
                           animate={{ opacity: 1, x: 0 }}
                           exit={{ opacity: 0, x: -4 }}
                           transition={{ duration: 0.2 }}
                           className="text-xs font-black tracking-wide"
                         >
                           Explore
                         </motion.span>
                       )}
                     </button>

                     {/* Tab 3: Saved */}
                     <button
                       onClick={() => { setCurrentTab('bookmarks'); setActivePostId(null); }}
                       className={`group flex items-center transition-all duration-300 rounded-full h-[40px] select-none cursor-pointer ${
                         currentTab === 'bookmarks' 
                           ? 'bg-blue-600 pl-1 pr-4 gap-2 text-white shadow-lg' 
                           : 'p-0 text-slate-800 bg-transparent'
                       }`}
                       title="Read Later Archive"
                       id="nav-bookmarks"
                     >
                       <div className={`w-[32px] h-[32px] rounded-full flex items-center justify-center transition-all duration-300 ${
                         currentTab === 'bookmarks' 
                           ? 'bg-white text-slate-950' 
                           : 'bg-white hover:bg-slate-100 text-slate-800 shadow'
                       }`}>
                         <Bookmark className="w-[15px] h-[15px] stroke-[2.5]" />
                       </div>
                       {currentTab === 'bookmarks' && (
                         <motion.span 
                           initial={{ opacity: 0, x: -4 }}
                           animate={{ opacity: 1, x: 0 }}
                           exit={{ opacity: 0, x: -4 }}
                           transition={{ duration: 0.2 }}
                           className="text-xs font-black tracking-wide"
                         >
                           Saved
                         </motion.span>
                       )}
                     </button>

                     {/* Tab 4: Profile */}
                     <button
                       onClick={() => { setCurrentTab('profile'); setActivePostId(null); }}
                       className={`group flex items-center transition-all duration-300 rounded-full h-[40px] select-none cursor-pointer ${
                         currentTab === 'profile' 
                           ? 'bg-blue-600 pl-1 pr-4 gap-2 text-white shadow-lg' 
                           : 'p-0 text-slate-800 bg-transparent'
                       }`}
                       title="Settings & Privacy Profile"
                       id="nav-profile"
                     >
                       <div className={`w-[32px] h-[32px] rounded-full flex items-center justify-center transition-all duration-300 ${
                         currentTab === 'profile' 
                           ? 'bg-white text-slate-950' 
                           : 'bg-white hover:bg-slate-100 text-slate-800 shadow'
                       }`}>
                         <User className="w-[15px] h-[15px] stroke-[2.5]" />
                       </div>
                       {currentTab === 'profile' && (
                         <motion.span 
                           initial={{ opacity: 0, x: -4 }}
                           animate={{ opacity: 1, x: 0 }}
                           exit={{ opacity: 0, x: -4 }}
                           transition={{ duration: 0.2 }}
                           className="text-xs font-black tracking-wide"
                         >
                           Profile
                         </motion.span>
                       )}
                     </button>
                   </div>

                  {/* iOS Create Post Button Overlay Trigger (Floats above the tab bar on mobile screens) */}
                  <button 
                    onClick={() => setIsCreateOpen(true)}
                    className="absolute bottom-20 right-6 p-3 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-[0_4px_16px_rgba(37,99,235,0.4)] active:scale-95 transition z-30 flex items-center justify-center animate-bounce duration-1000"
                    title="Write Anonymous Gist or Article"
                    id="mobile-modal-trigger"
                  >
                    <Plus className="w-5 h-5 stroke-[2.5]" />
                  </button>

                </div>
              )}

              {/* iOS MODAL FORM OVERLAY FOR CREATING NEW ANONYMOUS PASSAGES */}
              {isCreateOpen && (
                <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs z-40 flex flex-col justify-end">
                  <div className="bg-white rounded-t-[32px] p-5 space-y-4 border-t border-slate-100 animate-slide-up shadow-2xl relative max-h-[85%] overflow-y-auto text-left">
                    
                    {/* Header line */}
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                      <div>
                        <span className="text-[10px] uppercase font-black text-rose-500 tracking-wider">SECURED ANONYMOUS TERMINAL</span>
                        <h4 className="text-lg font-black text-slate-900">Publish to Public Square</h4>
                      </div>
                      <button 
                        onClick={() => setIsCreateOpen(false)}
                        className="p-1 rounded-full hover:bg-slate-100 text-slate-500 transition"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    {/* Toggle post format */}
                    <div className="bg-slate-100 p-1 rounded-xl flex gap-1 text-xs font-bold text-slate-600">
                      <button
                        onClick={() => setCreateType('gist')}
                        className={`flex-1 py-1.5 rounded-lg text-center transition ${createType === 'gist' ? 'bg-white text-blue-700 shadow-xs' : 'hover:text-slate-900'}`}
                      >
                        Short Gist (Max 500 Chars)
                      </button>
                      <button
                        onClick={() => setCreateType('news')}
                        className={`flex-1 py-1.5 rounded-lg text-center transition ${createType === 'news' ? 'bg-white text-blue-700 shadow-xs' : 'hover:text-slate-900'}`}
                      >
                        Long Community Article
                      </button>
                    </div>

                    {/* Gist Posting form */}
                    {createType === 'gist' ? (
                      <form onSubmit={handleCreateGist} className="space-y-3">
                        <div className="space-y-1">
                          <label className="text-[10px] uppercase font-black tracking-wider text-slate-400">Content Body</label>
                          <textarea
                            placeholder="Share an anonymous rumor, highlight, event snippet or query immediately..."
                            value={newGistText}
                            onChange={(e) => setNewGistText(e.target.value)}
                            maxLength={500}
                            rows={4}
                            className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 focus:border-slate-300 rounded-xl focus:outline-none text-slate-900 font-medium transition"
                          />
                          <div className="flex justify-between items-center text-[10px] font-bold">
                            <span className="text-slate-400">Identity Tag of author: <span className="text-blue-600">{clientAnonName}</span></span>
                            <span className={newGistText.length > 460 ? 'text-red-500 font-extrabold' : 'text-slate-400'}>
                              {newGistText.length} / 500
                            </span>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="text-[10px] uppercase font-black tracking-wider text-slate-400">Optional Image link</label>
                            <input 
                              type="url"
                              value={newGistImage}
                              onChange={(e) => setNewGistImage(e.target.value)}
                              placeholder="e.g. https://images.unsplash..."
                              className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 focus:border-slate-300 rounded-xl focus:outline-none text-slate-900" 
                            />
                          </div>

                          <div>
                            <label className="text-[10px] uppercase font-black tracking-wider text-slate-400">Category Tag</label>
                            <select
                              value={newGistCategory}
                              onChange={(e) => setNewGistCategory(e.target.value)}
                              className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                            >
                              {GIST_CATEGORIES.filter(tag => tag !== 'All').map(tag => (
                                <option key={tag} value={tag}>{tag}</option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <button 
                          type="submit"
                          className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs tracking-wider rounded-xl shadow-lg shadow-blue-500/20 active:scale-98 transition flex items-center justify-center gap-1.5"
                          id="submit-new-gist-btn"
                        >
                          <CheckCircle className="w-4 h-4" /> Publish Gist Post Now
                        </button>
                      </form>
                    ) : (
                      // Long-form News Article posting form
                      <form onSubmit={handleCreateNews} className="space-y-3">
                        <div className="space-y-1">
                          <label className="text-[10px] uppercase font-black tracking-wider text-slate-400">Headline/Title</label>
                          <input 
                            type="text"
                            placeholder="Enter a descriptive, high-quality citizen news title..."
                            value={newNewsTitle}
                            onChange={(e) => setNewNewsTitle(e.target.value)}
                            required
                            className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 focus:border-slate-300 rounded-xl focus:outline-none text-slate-900 font-extrabold"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="text-[10px] uppercase font-black tracking-wider text-slate-400">Category Portal</label>
                            <select
                              value={newNewsCategory}
                              onChange={(e) => setNewNewsCategory(e.target.value)}
                              className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-bold"
                            >
                              {NEWS_CATEGORIES.filter(tag => tag !== 'All').map(tag => (
                                <option key={tag} value={tag}>{tag}</option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="text-[10px] uppercase font-black tracking-wider text-slate-400">Cover Image URL</label>
                            <select
                              value={newNewsImage}
                              onChange={(e) => setNewNewsImage(e.target.value)}
                              className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-medium"
                            >
                              <option value="https://images.unsplash.com/photo-1541185933-ef5d8ed016c2?auto=format&fit=crop&q=80&w=800">Space Astronaut Cover</option>
                              <option value="https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&q=80&w=800">Community Emergency</option>
                              <option value="https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&q=80&w=800">Press Broadcast Stage</option>
                              <option value="https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&q=80&w=800">General News desk</option>
                            </select>
                          </div>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] uppercase font-black tracking-wider text-slate-400">Body Content (Rich descriptive text / paragraphs)</label>
                          <textarea
                            placeholder="Write comprehensive story paragraphs. Citation links and verified information aggregates trust upvotes..."
                            value={newNewsBody}
                            onChange={(e) => setNewNewsBody(e.target.value)}
                            rows={4}
                            required
                            className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 focus:border-slate-300 rounded-xl focus:outline-none text-slate-900 font-medium transition"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="text-[10px] uppercase font-black tracking-wider text-slate-400">Citation Source Name</label>
                            <input 
                              type="text"
                              placeholder="e.g. Local Eyewitness Group, Reuters"
                              value={newNewsSourceLabel}
                              onChange={(e) => setNewNewsSourceLabel(e.target.value)}
                              className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 focus:border-slate-300 rounded-xl text-slate-900"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] uppercase font-black tracking-wider text-slate-400">Optional Citation Link</label>
                            <input 
                              type="url"
                              placeholder="e.g. https://www.news..."
                              value={newNewsSourceLink}
                              onChange={(e) => setNewNewsSourceLink(e.target.value)}
                              className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 focus:border-slate-300 rounded-xl text-slate-900"
                            />
                          </div>
                        </div>

                        <button 
                          type="submit"
                          className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs tracking-wider rounded-xl shadow-lg shadow-blue-500/20 active:scale-98 transition flex items-center justify-center gap-1.5"
                          id="submit-new-news-btn"
                        >
                          <CheckCircle className="w-4 h-4" /> Release Live Article
                        </button>
                      </form>
                    )}

                  </div>
                </div>
              )}

            </div>

            {/* Simulated iPhone Screen Bottom Bar Area */}
            <div className="h-6 w-full bg-white flex items-center justify-center rounded-b-[38px] z-30 select-none">
              <div className="w-[110px] h-1.5 bg-slate-300/60 rounded-full"></div>
            </div>

          </div>
        </div>

        {/* RIGHT COLUMN: Developers & Moderator Admin Dashboard (Dual Column Workspace) */}
        <div className="lg:col-span-5 xl:col-span-4 space-y-6">
          
          {/* Section: Interactive Developer & Simulator HUD */}
          <section className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4 shadow-sm text-left">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black uppercase text-blue-400 tracking-wider flex items-center gap-2">
                <Sparkles className="w-4 h-4" /> Setup & Simulator Utility
              </h3>
              <span className="text-[9px] font-mono text-slate-500">MVP CONTROL</span>
            </div>
            
            <p className="text-xs text-slate-300 leading-relaxed font-semibold">
              Testing anonymous interaction usually requires switching personalities. Use the simulator tools below to mimic multiple concurrent citizens:
            </p>

            <div className="space-y-2.5 pt-1">
              <div className="p-3 bg-slate-950/80 border border-slate-800 rounded-2xl space-y-1">
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Active Simulator Identity</p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className={`w-3.5 h-3.5 rounded-full ${getAvatarColor(clientId)}`}></span>
                    <span className="text-xs font-mono font-black text-white">{clientAnonName}</span>
                  </div>
                  <span className="text-[10px] font-mono text-slate-500">ID: {clientId}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button 
                  onClick={handleRegenerateIdentity}
                  className="p-2 sm:p-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-extrabold transition flex items-center justify-center gap-1.5 border border-blue-500 shadow-sm active:scale-95"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Force New User
                </button>
                <button 
                  onClick={handleResetDatabase}
                  className="p-2 sm:p-2.5 bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-300 hover:text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 active:scale-95"
                >
                  <Trash2 className="w-3.5 h-3.5 text-rose-500" /> Restock Seed
                </button>
              </div>

              {/* Developer Logs Console */}
              <div className="space-y-1">
                <span className="text-[9px] uppercase font-black tracking-widest text-slate-400">Session Simulator Log feed</span>
                <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800 text-[10px] font-mono h-24 overflow-y-auto space-y-1.5 text-emerald-400 select-text">
                  {systemLogs.length === 0 ? (
                    <p className="text-slate-600">No events simulated yet.</p>
                  ) : (
                    systemLogs.map((log, lIdx) => (
                      <p key={lIdx} className="line-clamp-2 leading-tight">{log}</p>
                    ))
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* Section: Premium Live Moderation Dashboard (Responsive flag actions!) */}
          <section className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4 shadow-md text-left">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black uppercase text-red-400 tracking-wider flex items-center gap-2">
                <ShieldAlert className="w-4.5 h-4.5" /> Moderation Control Panel
              </h3>
              <span className="text-[9px] bg-red-950 text-red-500 border border-red-900 px-2 py-0.5 rounded-full font-black">ADMIN MODE</span>
            </div>

            {!isAdminAuthenticated ? (
              <div className="bg-slate-955 p-1 rounded-2xl space-y-4">
                <div className="space-y-1 text-center bg-slate-950 border border-slate-800 p-4 rounded-2xl">
                  <span className="text-[10px] text-slate-400 font-mono block">DEFAULT CREDENTIALS: <strong className="text-blue-400">admin / admin</strong></span>
                  <p className="text-xs text-slate-200">Unlock live citizen telemetry review queues and muting registries.</p>
                </div>

                {adminAuthError && (
                  <div className="p-2.5 bg-rose-950/70 border border-rose-900 text-rose-400 text-[10px] font-bold rounded-xl text-center">
                    <span className="flex items-center justify-center gap-1.5"><AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" /> {adminAuthError}</span>
                  </div>
                )}

                <div className="space-y-2">
                  <div>
                    <label className="text-[9px] uppercase font-black tracking-widest text-slate-400 block mb-1">Username</label>
                    <input 
                      type="text"
                      value={adminUsername}
                      onChange={(e) => setAdminUsername(e.target.value)}
                      placeholder="e.g. admin"
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-800 focus:border-slate-700 focus:outline-none rounded-xl text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] uppercase font-black tracking-widest text-slate-400 block mb-1">Passkey</label>
                    <input 
                      type="password"
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      placeholder="e.g. admin"
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-800 focus:border-slate-700 focus:outline-none rounded-xl text-xs text-white"
                    />
                  </div>
                  <button 
                    onClick={() => {
                      if (adminUsername === 'admin' && adminPassword === 'admin') {
                        setIsAdminAuthenticated(true);
                        localStorage.setItem('public_square_admin_auth', 'true');
                        setAdminAuthError('');
                        addLog('ADMIN: Access gate unlocked.');
                        addToast('Terminal access granted.', 'success');
                      } else {
                        setAdminAuthError('Invalid credentials. Cipher mismatch.');
                      }
                    }}
                    className="w-full py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-black transition cursor-pointer mt-1"
                  >
                    Verify Passcode
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4 pt-1">
                <div className="flex items-center justify-between">
                  <p className="text-xs text-slate-300 font-semibold">Logged in as Administrator</p>
                  <button 
                    onClick={() => {
                      setIsAdminAuthenticated(false);
                      localStorage.removeItem('public_square_admin_auth');
                      addLog('ADMIN: Security key revoked by manual signout.');
                    }}
                    className="text-[9px] bg-slate-800 hover:bg-slate-750 text-slate-300 border border-slate-700 px-2 py-0.5 rounded-lg font-bold"
                  >
                    Logout Terminal
                  </button>
                </div>

                {/* Flag queue lists */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] uppercase font-black text-slate-400">
                      Flag review queue ({
                        (() => {
                          const flaggedList = [
                            ...news.filter(n => n.flags.length > 0).map(n => ({ ...n, itemType: 'news' as const })),
                            ...gists.filter(g => g.flags.length > 0).map(g => ({ ...g, itemType: 'gist' as const })),
                            ...comments.filter(c => c.flags.length > 0).map(c => ({ ...c, itemType: 'comment' as const }))
                          ];
                          return flaggedList.length;
                        })()
                      })
                    </span>
                    <input 
                      type="text" 
                      placeholder="Search flagged..." 
                      value={searchFilterAdmin}
                      onChange={(e) => setSearchFilterAdmin(e.target.value)}
                      className="px-2 py-0.5 bg-slate-950 text-[10px] border border-slate-800 rounded focus:outline-none text-slate-200 max-w-[120px]"
                    />
                  </div>

                  <div className="bg-slate-950 rounded-2xl border border-slate-800 divide-y divide-slate-900 max-h-56 overflow-y-auto font-sans text-xs">
                    {(() => {
                      const flaggedEntries = [
                        ...news.filter(n => n.flags.length > 0).map(n => ({ ...n, itemType: 'news' as const })),
                        ...gists.filter(g => g.flags.length > 0).map(g => ({ ...g, itemType: 'gist' as const })),
                        ...comments.filter(c => c.flags.length > 0).map(c => ({ ...c, itemType: 'comment' as const }))
                      ];
                      
                      const filteredEntries = flaggedEntries.filter(item => {
                        if (!searchFilterAdmin.trim()) return true;
                        const query = searchFilterAdmin.toLowerCase();
                        const searchContent = item.itemType === 'news' 
                          ? (item.title + ' ' + item.body) 
                          : (item as any).text || '';
                        return searchContent.toLowerCase().includes(query) || item.id.toLowerCase().includes(query);
                      });

                      if (filteredEntries.length === 0) {
                        return (
                          <div className="p-5 text-center text-slate-500 font-bold space-y-1">
                            <CheckCircle className="w-6 h-6 text-emerald-500 mx-auto" />
                            <p className="text-[11px] text-slate-400">Report queues are clean. Security compliance solid.</p>
                          </div>
                        );
                      }

                      return filteredEntries.map(item => (
                        <div key={item.id} className="p-3 space-y-2 hover:bg-slate-900/50 transition">
                          <div className="flex items-center justify-between flex-wrap gap-1">
                            <span className="text-[8px] font-bold font-mono text-slate-500 uppercase">
                              ID: {item.id} • <span className="bg-slate-800 text-slate-300 px-1 py-0.2 rounded uppercase">{item.itemType}</span>
                            </span>
                            <span className="bg-red-950 border border-red-900 text-red-400 text-[8px] font-black px-1.5 py-0.5 rounded-full">
                              Flags: {item.flags.length} / 5
                            </span>
                          </div>

                          <p className="text-[11px] text-slate-200 line-clamp-2">
                            {item.itemType === 'news' ? (
                              <span><strong>{(item as NewsItem).title}:</strong> {(item as NewsItem).body}</span>
                            ) : (
                              <span>{(item as any).text}</span>
                            )}
                          </p>

                          <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                            <button 
                              onClick={() => handleAdminDismissFlags(item.id, item.itemType)}
                              className="px-2 py-1 bg-emerald-950 border border-emerald-900 text-emerald-400 hover:bg-emerald-900 transition rounded text-[9px] font-bold cursor-pointer"
                            >
                              Dismiss Flags
                            </button>
                            <button 
                              onClick={() => handleAdminDeletePost(item.id, item.itemType)}
                              className="px-2 py-1 bg-red-950 border border-red-900 text-red-400 hover:bg-red-905 transition rounded text-[9px] font-bold cursor-pointer"
                            >
                              Remove Forever
                            </button>
                            <button 
                              onClick={() => handleAdminBanId(item.authorId)}
                              className={`px-2 py-1 rounded text-[9px] font-bold transition border cursor-pointer ${
                                bannedUsers.includes(item.authorId)
                                  ? 'bg-amber-955 border-amber-900 text-amber-400'
                                  : 'bg-slate-900 border-slate-800 text-slate-300'
                              }`}
                            >
                              {bannedUsers.includes(item.authorId) ? 'Lift Ban' : 'Soft-Ban'}
                            </button>
                          </div>
                        </div>
                      ));
                    })()}
                  </div>
                </div>

                {/* Banned anonymous user registry lists */}
                <div className="space-y-1.5">
                  <span className="text-[9px] uppercase font-black text-slate-400">Muted anonymous keys registry ({bannedUsers.length})</span>
                  <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800 text-xs text-left">
                    {bannedUsers.length === 0 ? (
                      <p className="text-slate-500 italic text-[11px] font-medium">Banned registry is clean. No operator restrictions.</p>
                    ) : (
                      <div className="space-y-1.5 max-h-28 overflow-y-auto pr-1">
                        {bannedUsers.map(bId => (
                          <div key={bId} className="flex items-center justify-between bg-slate-905 p-2 rounded-xl border border-slate-800">
                            <span className="text-rose-400 font-mono text-[10px] select-text">{bId}</span>
                            <button 
                              onClick={() => handleAdminBanId(bId)}
                              className="text-[9px] text-emerald-400 hover:underline font-bold"
                            >
                              Lift Ban
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Ban manual user ID text inputs */}
                <div className="space-y-1.5 border-t border-slate-800 pt-3">
                  <span className="text-[9px] uppercase font-black text-slate-400">Soft-Ban Client ID manually</span>
                  <div className="flex gap-2">
                    <input 
                      type="text"
                      value={bannedInputId}
                      onChange={(e) => setBannedInputId(e.target.value)}
                      placeholder="Paste Client UUID / Hash..."
                      className="flex-1 px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none"
                    />
                    <button 
                      onClick={() => {
                        if (!bannedInputId.trim()) return;
                        handleAdminBanId(bannedInputId.trim());
                        setBannedInputId('');
                      }}
                      className="px-3 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer"
                    >
                      Ban ID
                    </button>
                  </div>
                </div>

                {/* RSS Headlines Ingestion Pipeline Manager */}
                <div className="space-y-3 border-t border-slate-800 pt-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] uppercase font-black text-slate-400 flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-blue-400" /> RSS Feed Extraction Pipeline
                    </span>
                    <span className="text-[9.5px] bg-blue-950/70 text-blue-400 border border-blue-900/60 px-1.5 py-0.2 rounded font-bold">
                      Queue: {adminQueue.length} items
                    </span>
                  </div>

                  {/* Manual trigger controls */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={triggerForceRssPoll}
                      disabled={isPollingRss}
                      className="p-2 bg-slate-950 border border-slate-800 hover:bg-slate-900 rounded-xl text-[10.5px] font-bold text-blue-400 transition flex items-center justify-center gap-1 active:scale-95 disabled:opacity-50"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isPollingRss ? 'animate-spin' : ''}`} />
                      {isPollingRss ? "Scraping..." : "Force RSS Poll"}
                    </button>
                    <button
                      onClick={triggerForceRelease}
                      disabled={isReleasingItem || adminQueue.length === 0}
                      className="p-2 bg-blue-600/10 hover:bg-blue-600/15 border border-blue-500/20 text-blue-300 rounded-xl text-[10.5px] font-bold transition flex items-center justify-center gap-1 active:scale-95 disabled:opacity-50"
                      title="Force release the first item from the queue to headlines stream now"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Force Release
                    </button>
                  </div>

                  {/* Poll run output logger */}
                  {rssPollOutput.length > 0 && (
                    <div className="bg-slate-950 p-2 rounded-lg border border-slate-900 font-mono text-[9px] text-slate-300 max-h-24 overflow-y-auto space-y-0.5 whitespace-pre-wrap text-left">
                      <p className="font-bold text-slate-500 text-[9px]">Poll Execution Log:</p>
                      {rssPollOutput.map((lg, i) => (
                        <p key={i}>• {lg}</p>
                      ))}
                    </div>
                  )}

                  {/* Queue Release minutes setting */}
                  <div className="flex items-center justify-between gap-4 bg-slate-950 p-2 rounded-xl border border-slate-800 text-left">
                    <div>
                      <p className="text-[9.5px] font-bold text-slate-300 text-left">Gradual Release Timer</p>
                      <p className="text-[8.5px] text-slate-400 text-left">Release queue item interval</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        min="1"
                        max="60"
                        value={releaseIntervalMinutes}
                        onChange={(e) => {
                          const val = parseInt(e.target.value);
                          if (val > 0) {
                            setReleaseIntervalMinutes(val);
                            updateReleaseInterval(val);
                          }
                        }}
                        className="w-10 px-1.5 py-0.5 bg-slate-900 border border-slate-700 rounded text-center text-xs font-bold font-mono text-white text-[11px]"
                      />
                      <span className="text-[9px] text-slate-400 font-bold">Min</span>
                    </div>
                  </div>

                  {/* RSS Source Health dashboard */}
                  <div className="space-y-1.5 text-left">
                    <span className="text-[9px] uppercase font-black text-slate-500 block text-left">RSS Ingestion Health status</span>
                    <div className="grid grid-cols-2 gap-2 text-left">
                      {Object.entries(rssSourceHealth).map(([pName, health]: [string, any]) => {
                        const isErr = health.status === 'error';
                        return (
                          <div key={pName} className="p-2 bg-slate-950/60 rounded-xl border border-slate-800 flex flex-col justify-between text-left">
                            <div className="flex items-center justify-between gap-1 text-left">
                              <span className="font-bold text-[9.5px] text-white tracking-tight leading-none truncate max-w-[85px]">{pName}</span>
                              <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${isErr ? 'bg-rose-500 animate-pulse' : 'bg-emerald-500'}`}></span>
                            </div>
                            <div className="mt-1 space-y-0.5 text-[8.5px] text-slate-400 leading-tight text-left">
                              <p>Polled: {health.lastPolled ? new Date(health.lastPolled).toLocaleTimeString() : 'Never'}</p>
                              <p className={isErr ? "text-rose-400 font-bold italic" : "text-slate-400"}>
                                {isErr ? `Err: ${health.error?.substring(0, 15)}` : `Ingested: ${health.count || 0}`}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Queue elements preview lists */}
                  <div className="space-y-1.5 text-left">
                    <span className="text-[9px] uppercase font-black text-slate-500 text-left block">Queue items awaiting release ({adminQueue.length})</span>
                    <div className="bg-slate-950 p-2 rounded-xl border border-slate-800 divide-y divide-slate-950 max-h-32 overflow-y-auto">
                      {adminQueue.length === 0 ? (
                        <p className="p-3 text-[9.5px] text-center text-slate-500 italic block">The pending release queue is empty.</p>
                      ) : (
                        adminQueue.map((item, idx) => (
                          <div key={item.id} className="p-1.5 text-[9px] text-left hover:bg-slate-900/30 transition">
                            <div className="flex justify-between font-bold text-slate-400 text-[8.5px]">
                              <span className="text-blue-400">{item.sourceLabel}</span>
                              <span>#{idx + 1} Pin</span>
                            </div>
                            <p className="text-white font-extrabold truncate text-[10px]">{item.title}</p>
                            <p className="text-slate-500 truncate leading-none mt-0.5 text-[9.5px]">{item.body}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>

              </div>
            )}
          </section>

          {/* Guidelines info card for Citizen Journalism */}
          <div className="bg-slate-900/60 border border-slate-800 p-4 rounded-3xl text-left text-xs font-medium space-y-2 text-slate-400">
            <h4 className="text-white font-black uppercase text-[10px] tracking-wider">Citizen Journalism Guidelines</h4>
            <p className="leading-relaxed text-[11px]">
              This architecture adheres fully to the MVP criteria by rendering live submission pipelines while defending quality with reactive content report flags.
            </p>
            <div className="flex gap-3 text-[10px] items-center pt-1.5 flex-wrap font-bold">
              <span className="flex items-center gap-1 bg-slate-950 px-2.5 py-1 rounded-lg text-emerald-400 border border-emerald-950"><Check className="w-3 h-3 text-emerald-400" /> Flat commenting</span>
              <span className="flex items-center gap-1 bg-slate-950 px-2.5 py-1 rounded-lg text-emerald-400 border border-emerald-950"><Check className="w-3 h-3 text-emerald-400" /> Identity hashing</span>
              <span className="flex items-center gap-1 bg-slate-950 px-2.5 py-1 rounded-lg text-emerald-400 border border-emerald-950"><Check className="w-3 h-3 text-emerald-400" /> Interactive mockup UI</span>
            </div>
          </div>

        </div>

      </main>

      {/* Workspace Footer */}
      <footer className="mt-auto bg-slate-950 py-6 border-t border-slate-900 text-center text-xs text-slate-500 px-6 font-semibold space-y-1.5 font-sans">
        <p>© 2026 Public Square Corp. All content published anonymously under extreme local jurisdiction constraints.</p>
        <p className="text-[10px] text-slate-600">Client UUID generated and localized securely in the local cookie namespace.</p>
      </footer>

      {/* FULL-SCREEN ZOOMABLE PREVIEW MODAL */}
      <AnimatePresence>
        {previewImage && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-md flex flex-col items-center justify-center p-4 overflow-hidden select-none"
            id="fullscreen-image-modal"
          >
            {/* Top Close Bar */}
            <div className="absolute top-4 right-4 z-10">
              <button
                onClick={() => {
                  setPreviewImage(null);
                  setZoomScale(1);
                }}
                className="p-3 bg-white/10 hover:bg-white/20 active:scale-95 text-white rounded-full transition-all duration-200 backdrop-blur shadow-lg border border-white/10"
                title="Close Lightbox"
                id="close-lightbox-btn"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Main Zoom and Drag Area */}
            <div className="flex-1 w-full flex items-center justify-center overflow-hidden relative">
              <motion.div className="relative flex items-center justify-center pointer-events-auto">
                <motion.img
                  src={previewImage}
                  alt="Enlarged zoomable view"
                  key={previewImage}
                  initial={{ scale: 0.92, opacity: 0 }}
                  animate={{ 
                    scale: zoomScale, 
                    opacity: 1,
                    transition: { type: "spring", damping: 25, stiffness: 180 }
                  }}
                  exit={{ scale: 0.92, opacity: 0 }}
                  drag={zoomScale > 1}
                  dragConstraints={{ 
                    left: -350 * (zoomScale - 1), 
                    right: 350 * (zoomScale - 1), 
                    top: -300 * (zoomScale - 1), 
                    bottom: 300 * (zoomScale - 1) 
                  }}
                  dragElastic={0.15}
                  onClick={() => {
                    // Tap to zoom 1x <-> 2.5x toggle
                    if (zoomScale === 1) {
                      setZoomScale(2.5);
                    } else {
                      setZoomScale(1);
                    }
                  }}
                  className={`max-h-[75vh] max-w-full object-contain rounded-xl select-none shadow-2xl border border-white/10 transition-all duration-100
                    ${zoomScale > 1 ? 'cursor-grab active:cursor-grabbing' : 'cursor-zoom-in'}
                  `}
                  referrerPolicy="no-referrer"
                />
              </motion.div>
            </div>

            {/* Premium Controls Row */}
            <div className="pb-8 flex flex-col items-center gap-3 w-full max-w-sm shrink-0">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 backdrop-blur px-3 py-1 bg-black/40 rounded-full border border-white/5 shadow-sm">
                {zoomScale > 1 ? "Drag to pan • Tap image to reset" : "Tap image to zoom 2.5x"}
              </span>

              <div className="flex items-center justify-between gap-4 bg-white/10 backdrop-blur-md border border-white/15 px-4 py-2.5 rounded-full text-white shadow-2xl w-full">
                <button
                  disabled={zoomScale <= 1}
                  onClick={() => setZoomScale(prev => Math.max(1, prev - 0.5))}
                  className="p-1.5 hover:bg-white/15 active:scale-90 text-white disabled:opacity-30 disabled:pointer-events-none rounded-full transition"
                  title="Zoom Out"
                >
                  <ZoomOut className="w-4.5 h-4.5" />
                </button>

                <div className="flex flex-col items-center">
                  <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Scale</span>
                  <span className="text-xs font-black text-blue-400 font-mono">{Math.round(zoomScale * 100)}%</span>
                </div>

                <button
                  disabled={zoomScale >= 4}
                  onClick={() => setZoomScale(prev => Math.min(4, prev + 0.5))}
                  className="p-1.5 hover:bg-white/15 active:scale-90 text-white disabled:opacity-30 disabled:pointer-events-none rounded-full transition"
                  title="Zoom In"
                >
                  <ZoomIn className="w-4.5 h-4.5" />
                </button>

                <div className="w-[1px] h-6 bg-white/15 mx-1"></div>

                <button
                  onClick={() => setZoomScale(1)}
                  disabled={zoomScale === 1}
                  className="px-3.5 py-1.5 rounded-full text-[10px] uppercase font-bold tracking-wider bg-white/10 hover:bg-white/20 text-white transition disabled:opacity-30 duration-200"
                >
                  Reset
                </button>
              </div>
            </div>

          </motion.div>
        )}
      </AnimatePresence>

      {/* EXPANDED WEATHER MODAL */}
      <AnimatePresence>
        {isWeatherExpanded && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsWeatherExpanded(false)}
            className="fixed inset-0 z-[110] bg-slate-950/45 backdrop-blur-sm flex items-center justify-center p-5 select-none"
            id="weather-modal-backdrop"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 350 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm bg-white/95 backdrop-blur-xl border border-white/60 shadow-2xl rounded-[32px] p-6 text-left relative overflow-hidden"
              id="weather-expanded-card"
            >
              {/* Close Button "X" */}
              <button 
                onClick={() => setIsWeatherExpanded(false)}
                className="absolute top-4 right-4 p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 rounded-full transition active:scale-95 cursor-pointer"
                id="close-weather-modal-btn"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Day and Time Row */}
              <div className="flex justify-between items-center text-slate-950 mb-6 mt-1">
                <span className="text-xl font-black font-sans">
                  {weatherData?.dayOfWeek || "Thursday"}
                </span>
                <span className="text-sm font-bold font-sans text-slate-500">
                  {weatherData?.timeStr || "02:42 pm"}
                </span>
              </div>

              {/* Main Content Row: Temp and Icon */}
              <div className="flex items-center justify-between mb-8">
                <div className="space-y-1">
                  <div className="flex items-start">
                    <span className="text-7xl font-sans tracking-tight text-slate-900 leading-none font-bold">
                      {weatherData?.temp || 24}
                    </span>
                    <span className="text-3xl font-bold font-sans text-slate-900 relative -top-1">
                      °C
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-slate-500 font-sans mt-1">
                    Real feel <span className="text-slate-800 font-extrabold">{weatherData?.realFeel || 16}°C</span>
                  </p>
                </div>

                {/* Weather Illustration matching image mockup */}
                <div className="relative mr-2 w-24 h-16 flex items-center justify-center">
                  {/* Sun with golden gradient */}
                  <div className="absolute -top-3 -right-1 w-14 h-14 bg-gradient-to-tr from-amber-400 via-amber-300 to-yellow-300 rounded-full blur-[0.5px] opacity-90 shadow-md" />
                  
                  {/* Soft cloud body */}
                  <div className="relative w-20 h-12 bg-gradient-to-b from-sky-100 via-sky-200/90 to-blue-200 rounded-full shadow-inner border border-white flex items-center justify-center">
                    <Cloud className="w-10 h-10 text-white/90" />
                  </div>
                </div>
              </div>

              {/* Location info */}
              <div className="mb-4 -mt-2 text-[10px] font-extrabold text-blue-600 uppercase tracking-wider flex items-center gap-1">
                <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-blue-600" /> Currently: {weatherData?.locationName || "Detecting Location"}</span>
              </div>

              {/* Three bottom cards */}
              <div className="grid grid-cols-3 gap-3">
                {/* Wind Card */}
                <div className="bg-[#E1F0FF] p-3 rounded-2xl border border-blue-100 flex flex-col justify-between h-[100px] text-slate-900 text-left">
                  <span className="p-1 bg-white/60 w-fit rounded-lg shadow-sm">
                    <Wind className="w-4 h-4 text-blue-600" />
                  </span>
                  <div>
                    <h5 className="text-[10px] font-extrabold text-blue-800/80 uppercase tracking-tight">Wind</h5>
                    <p className="text-xs font-black text-blue-900 font-mono mt-0.5 leading-none">
                      {weatherData?.windSpeed ? `${weatherData.windSpeed} km/h` : '6-8 km/h'}
                    </p>
                  </div>
                </div>

                {/* Temperature Card */}
                <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 flex flex-col justify-between h-[100px] text-slate-900 text-left">
                  <span className="p-1 bg-white w-fit rounded-lg shadow-sm border border-slate-100">
                    <Thermometer className="w-4 h-4 text-slate-600" />
                  </span>
                  <div>
                    <h5 className="text-[10px] font-extrabold text-slate-500 uppercase tracking-tight">Real Feel</h5>
                    <p className="text-xs font-black text-slate-800 font-mono mt-0.5 leading-none">
                      {weatherData?.realFeel ? `${weatherData.realFeel}°C` : '16°C'}
                    </p>
                  </div>
                </div>

                {/* Humidity Card */}
                <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 flex flex-col justify-between h-[100px] text-slate-950 text-left">
                  <span className="p-1 bg-white w-fit rounded-lg shadow-sm border border-slate-100">
                    <Droplets className="w-4 h-4 text-blue-500" />
                  </span>
                  <div>
                    <h5 className="text-[10px] font-extrabold text-slate-500 uppercase tracking-tight">Humidity</h5>
                    <p className="text-xs font-black text-slate-800 font-mono mt-0.5 leading-none">
                      {weatherData ? `${weatherData.humidity}%` : '51%'}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Elegant Toast Notifications overlay */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">
        <AnimatePresence>
          {toasts.map(toast => {
            const iconMap = {
              success: <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />,
              warning: <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />,
              error: <ShieldAlert className="w-5 h-5 text-rose-500 shrink-0" />,
              info: <Sparkles className="w-5 h-5 text-blue-500 shrink-0" />
            };
            const borderMap = {
              success: 'border-emerald-100 bg-white/95 shadow-emerald-50/50',
              warning: 'border-amber-100 bg-white/95 shadow-amber-50/50',
              error: 'border-rose-100 bg-white/95 shadow-rose-50/50',
              info: 'border-blue-100 bg-white/95 shadow-blue-50/50'
            };
            return (
              <motion.div
                key={toast.id}
                layout
                initial={{ opacity: 0, y: 50, scale: 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 20, scale: 0.95 }}
                transition={{ duration: 0.28, ease: 'easeOut' }}
                className={`pointer-events-auto w-full p-4 rounded-2xl border ${borderMap[toast.type]} shadow-xl backdrop-blur-md flex items-start gap-3 select-none`}
              >
                {iconMap[toast.type]}
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-slate-850 leading-relaxed text-left">{toast.message}</p>
                </div>
                <button
                  onClick={() => setToasts(prev => prev.filter(t => t.id !== toast.id))}
                  className="text-slate-400 hover:text-slate-600 transition p-0.5 cursor-pointer shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

    </div>
  );
}
