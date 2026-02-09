import express from "express";
import cookieParser from "cookie-parser";

import http from 'node:http';
import { URL, fileURLToPath } from 'node:url';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
const app = express();
app.use(cookieParser());
app.use(express.json());
app.get("/__whoami", (req, res) => {
  res.json({
    ok: true,
    file: "connector-backend/server.js",
    ts: new Date().toISOString(),
  });
});

app.post("/test-json", (req, res) => {
  res.json({ received: req.body });
});
// --- OAuth: Threa// --- OAuth: Threads (start) ---

app.get("/auth/threads/start", (req, res) => {
  const state = crypto.randomBytes(16).toString("hex");

  STATE_STORE.set(state, { platform: "threads", createdAt: Date.now() });

  res.cookie("threads_oauth_state", state, {
    httpOnly: true,
    sameSite: "lax",
    maxAge: 10 * 60 * 1000,
  });

  const authUrl = new URL("https://www.threads.net/oauth/authorize");
  authUrl.searchParams.set("client_id", process.env.THREADS_CLIENT_ID);
  authUrl.searchParams.set("redirect_uri", `${BASE_URL}/auth/threads/callback`);
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("scope", "threads_basic");
  authUrl.searchParams.set("state", state);

  console.log("THREADS AUTH URL:", authUrl.toString());
  res.redirect(authUrl.toString());
});


// --- OAuth: Threads (callback) ---
app.get("/auth/threads/callback", async (req, res) => {
  try {
    const { code, state, error, error_description } = req.query;

    if (error) {
      return res.status(400).send(`OAuth error: ${error}${error_description ? ` - ${error_description}` : ""}`);
    }
    if (!code || !state) {
      return res.status(400).send("Missing code or state in callback.");
    }

    const record = STATE_STORE.get(String(state));
    if (!record || record.platform !== "threads") {
      return res.status(400).send("Invalid or expired state.");
    }

    // optional: remove state once used
    STATE_STORE.delete(String(state));

    // Exchange the code for tokens (you already have exchangeToken())
    const token = await exchangeToken("threads", String(code));

    // Store the token for future API calls
    TOKEN_STORE.set("threads", { token, updatedAt: Date.now() });

    return res.send("✅ Threads connected! You can close this tab.");
  } catch (e) {
    return res.status(500).send(`Token exchange failed: ${e?.message || e}`);
  }
});

const loadEnvFile = () => {
  const filePath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '.env');
  if (!fs.existsSync(filePath)) return;
  const contents = fs.readFileSync(filePath, 'utf8');
  contents.split(/\r?\n/).forEach((line) => {
    if (!line || line.startsWith('#')) return;
    const idx = line.indexOf('=');
    if (idx === -1) return;
    const key = line.slice(0, idx).trim();
    const value = line.slice(idx + 1).trim();
    if (key && process.env[key] === undefined) {
      process.env[key] = value;
    }
  });
};

const PORT = process.env.CONNECTOR_PORT || 8787;
const HOST = process.env.CONNECTOR_HOST || '0.0.0.0';

// For local dev, BASE_URL must match where this server is reachable
const BASE_URL = process.env.BASE_URL || `http://localhost:${PORT}`;
const BASE_URL = process.env.BASE_URL || 'https://www.trueintent.ai';
// or:const BASE_URL = process.env.BASE_URL || 'https://trueintent-analyzer.vercel.app';
const BASE_URL = process.env.BASE_URL || 'https://trueintent-analyzer.vercel.app';


const API_KEY = process.env.CONNECTOR_API_KEY || '';


const TOKEN_STORE = new Map();
const STATE_STORE = new Map();
const RATE_LIMIT_STORE = new Map();
const CACHE_STORE = new Map();
const RATE_LIMIT_SECONDS = 15 * 60;
const CACHE_TTL_SECONDS = 60;

const base64UrlEncode = (buffer) =>
  buffer
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

const createCodeVerifier = () => base64UrlEncode(crypto.randomBytes(32));

const createCodeChallenge = (verifier) =>
  base64UrlEncode(crypto.createHash('sha256').update(verifier).digest());

const PLATFORM_CONFIG = {
  twitter: {
    authUrl: 'https://twitter.com/i/oauth2/authorize',
    tokenUrl: 'https://api.twitter.com/2/oauth2/token',
    scopes: ['tweet.read', 'users.read'],
    clientId: process.env.TWITTER_CLIENT_ID,
    clientSecret: process.env.TWITTER_CLIENT_SECRET,
    redirectUri: `${BASE_URL}/oauth/callback`,
  },
  instagram: {
    authUrl: 'https://www.facebook.com/v21.0/dialog/oauth',
    tokenUrl: 'https://graph.facebook.com/v21.0/oauth/access_token',
    scopes: ['instagram_basic', 'pages_read_engagement'],
    clientId: process.env.META_APP_ID,
    clientSecret: process.env.META_APP_SECRET,
    redirectUri: `${BASE_URL}/oauth/callback`,
  },
  facebook: {
    authUrl: 'https://www.facebook.com/v21.0/dialog/oauth',
    tokenUrl: 'https://graph.facebook.com/v21.0/oauth/access_token',
    scopes: ['pages_read_engagement', 'pages_read_user_content'],
    clientId: process.env.META_APP_ID,
    clientSecret: process.env.META_APP_SECRET,
    redirectUri: `${BASE_URL}/oauth/callback`,
  },
  messenger: {
    authUrl: 'https://www.facebook.com/v21.0/dialog/oauth',
    tokenUrl: 'https://graph.facebook.com/v21.0/oauth/access_token',
    scopes: ['pages_read_engagement', 'pages_read_user_content'],
    clientId: process.env.META_APP_ID,
    clientSecret: process.env.META_APP_SECRET,
    redirectUri: `${BASE_URL}/oauth/callback`,
  },
  threads: {
    authUrl: 'https://www.threads.net/oauth/authorize',       // ✅ Threads OAuth
    tokenUrl: 'https://graph.threads.net/oauth/access_token',
    scopes: ['threads_basic'],                                // start with basic
    clientId: process.env.THREADS_CLIENT_ID,                  // ✅ Threads app id
    clientSecret: process.env.THREADS_CLIENT_SECRET,          // ✅ Threads app secret
    redirectUri: `${BASE_URL}/auth/threads/callback`,         // ✅ /auth/threads/callback
  },
  
  whatsapp: {
    authUrl: 'https://www.facebook.com/v21.0/dialog/oauth',
    tokenUrl: 'https://graph.facebook.com/v21.0/oauth/access_token',
    scopes: ['whatsapp_business_management', 'whatsapp_business_messaging'],
    clientId: process.env.META_APP_ID,
    clientSecret: process.env.META_APP_SECRET,
    redirectUri: `${BASE_URL}/oauth/callback`,
  },
  linkedin: {
    authUrl: 'https://www.linkedin.com/oauth/v2/authorization',
    tokenUrl: 'https://www.linkedin.com/oauth/v2/accessToken',
    scopes: ['r_liteprofile', 'r_emailaddress', 'w_member_social'],
    clientId: process.env.LINKEDIN_CLIENT_ID,
    clientSecret: process.env.LINKEDIN_CLIENT_SECRET,
    redirectUri: `${BASE_URL}/oauth/callback`,
  },
  tiktok: {
    authUrl: 'https://www.tiktok.com/v2/auth/authorize/',
    tokenUrl: 'https://open.tiktokapis.com/v2/oauth/token/',
    scopes: ['user.info.basic', 'video.list'],
    clientId: process.env.TIKTOK_CLIENT_KEY,
    clientSecret: process.env.TIKTOK_CLIENT_SECRET,
    redirectUri: `${BASE_URL}/oauth/callback`,
  },
  reddit: {
    authUrl: 'https://www.reddit.com/api/v1/authorize',
    tokenUrl: 'https://www.reddit.com/api/v1/access_token',
    scopes: ['read', 'history', 'identity'],
    clientId: process.env.REDDIT_CLIENT_ID,
    clientSecret: process.env.REDDIT_CLIENT_SECRET,
    redirectUri: `${BASE_URL}/oauth/callback`,
  },
  discord: {
    authUrl: 'https://discord.com/api/oauth2/authorize',
    tokenUrl: 'https://discord.com/api/oauth2/token',
    scopes: ['identify', 'guilds'],
    clientId: process.env.DISCORD_CLIENT_ID,
    clientSecret: process.env.DISCORD_CLIENT_SECRET,
    redirectUri: `${BASE_URL}/oauth/callback`,
  },
  slack: {
    authUrl: 'https://slack.com/oauth/v2/authorize',
    tokenUrl: 'https://slack.com/api/oauth.v2.access',
    scopes: ['channels:history', 'groups:history', 'im:history', 'mpim:history'],
    clientId: process.env.SLACK_CLIENT_ID,
    clientSecret: process.env.SLACK_CLIENT_SECRET,
    redirectUri: `${BASE_URL}/oauth/callback`,
  },
};

const sendJson = (res, status, payload) => {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Authorization, Content-Type',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  });
  res.end(JSON.stringify(payload));
};

const requireAuth = (req, res) => {
  if (!API_KEY) return true;
  const authHeader = req.headers.authorization || '';
  if (authHeader === `Bearer ${API_KEY}`) return true;
  sendJson(res, 401, { error: 'Unauthorized' });
  return false;
};

const readBody = (req) =>
  new Promise((resolve) => {
    let body = '';
    req.on('data', (chunk) => (body += chunk));
    req.on('end', () => resolve(body));
  });

const buildAuthUrl = (platform, state, codeChallenge) => {
  const cfg = PLATFORM_CONFIG[platform];
  if (!cfg || !cfg.clientId) return null;
  const url = new URL(cfg.authUrl);
  url.searchParams.set('client_id', cfg.clientId);
  url.searchParams.set('redirect_uri', cfg.redirectUri);
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('state', state);
  url.searchParams.set('scope', cfg.scopes.join(' '));
  if (codeChallenge) {
    url.searchParams.set('code_challenge', codeChallenge);
    url.searchParams.set('code_challenge_method', 'S256');
  }
  return url.toString();
};

const exchangeToken = async (platform, code, codeVerifier) => {
  const cfg = PLATFORM_CONFIG[platform];
  if (!cfg || !cfg.clientId || !cfg.clientSecret) {
    throw new Error('Missing OAuth config for platform.');
  }
  const payload = new URLSearchParams();
  payload.set('client_id', cfg.clientId);
  payload.set('client_secret', cfg.clientSecret);
  payload.set('grant_type', 'authorization_code');
  payload.set('code', code);
  payload.set('redirect_uri', cfg.redirectUri);
  if (platform === 'twitter' && codeVerifier) {
    payload.set('code_verifier', codeVerifier);
  }

  const headers = { 'Content-Type': 'application/x-www-form-urlencoded' };
  if (platform === 'twitter') {
    const auth = Buffer.from(`${cfg.clientId}:${cfg.clientSecret}`).toString('base64');
    headers.Authorization = `Basic ${auth}`;
  }
  const response = await fetch(cfg.tokenUrl, {
    method: 'POST',
    headers,
    body: payload,
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Token exchange failed: ${response.status} ${text}`);
  }
  return response.json();
};

const getAccessToken = (platform) => {
  const tokenRecord = TOKEN_STORE.get(platform);
  return tokenRecord?.token?.access_token || tokenRecord?.token?.accessToken;
};

const fetchJsonWithToken = async (url, token, extraHeaders = {}) => {
  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
      ...extraHeaders,
    },
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Provider request failed: ${response.status} ${text}`);
  }
  return response.json();
};

const mapPosts = (items, platform, mapper) =>
  (items || []).map((item, index) => ({
    id: item.id || `${platform}-${index}`,
    author: item.author || item.username || item.from || 'Unknown',
    content: item.content || item.text || item.message || item.body || '',
    timestamp: item.timestamp || item.created_time || item.created_at || new Date().toISOString(),
    platform,
    isMe: Boolean(item.isMe) || false,
  })).map(mapper);

const fetchTwitterPosts = async () => {
  const token = getAccessToken('twitter');
  const me = await fetchJsonWithToken('https://api.twitter.com/2/users/me', token);
  const userId = me.data?.id;
  if (!userId) return [];
  const tweets = await fetchJsonWithToken(
    `https://api.twitter.com/2/users/${userId}/tweets?max_results=20&tweet.fields=created_at`,
    token
  );
  return mapPosts(tweets.data, 'twitter', (item) => ({
    ...item,
    author: me.data?.username || 'me',
    content: item.text || '',
    timestamp: item.created_at,
    isMe: true,
  }));
};

const fetchInstagramPosts = async () => {
  const token = getAccessToken('instagram');
  const accounts = await fetchJsonWithToken(
    'https://graph.facebook.com/v21.0/me/accounts?fields=instagram_business_account',
    token
  );
  const igId = accounts.data?.[0]?.instagram_business_account?.id;
  if (!igId) return [];
  const media = await fetchJsonWithToken(
    `https://graph.facebook.com/v21.0/${igId}/media?fields=caption,timestamp,username`,
    token
  );
  return mapPosts(media.data, 'instagram', (item) => ({
    ...item,
    author: item.username || 'me',
    content: item.caption || '',
    timestamp: item.timestamp,
    isMe: true,
  }));
};

const fetchFacebookPosts = async () => {
  const token = getAccessToken('facebook');
  const posts = await fetchJsonWithToken(
    'https://graph.facebook.com/v21.0/me/posts?fields=message,created_time,from',
    token
  );
  return mapPosts(posts.data, 'facebook', (item) => ({
    ...item,
    author: item.from?.name || 'me',
    content: item.message || '',
    timestamp: item.created_time,
    isMe: true,
  }));
};

const fetchMessengerThreads = async () => {
  const token = getAccessToken('messenger');
  const conversations = await fetchJsonWithToken(
    'https://graph.facebook.com/v21.0/me/conversations?fields=messages.limit(20){message,created_time,from}',
    token
  );
  const messages = conversations.data?.flatMap((thread) => thread.messages?.data || []) || [];
  return mapPosts(messages, 'messenger', (item) => ({
    ...item,
    author: item.from?.name || 'Unknown',
    content: item.message || '',
    timestamp: item.created_time,
    isMe: false,
  }));
};

const fetchThreadsPosts = async () => {
  const token = getAccessToken('threads');
  const url = new URL('https://graph.threads.net/v1.0/me/threads');
  url.searchParams.set('fields', 'id,text,timestamp,username,permalink');
  url.searchParams.set('limit', '20');
  url.searchParams.set('access_token', token);
  const response = await fetch(url.toString(), {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Threads API failed: ${response.status} ${text}`);
  }
  const data = await response.json();
  return mapPosts(data.data, 'threads', (item) => ({
    ...item,
    author: item.username || 'me',
    content: item.text || '',
    timestamp: item.timestamp,
    isMe: true,
  }));
};

const fetchWhatsAppMessages = async () => {
  throw new Error('WhatsApp Business API does not allow historical message pull.');
};

const fetchLinkedInPosts = async () => {
  const token = getAccessToken('linkedin');
  const me = await fetchJsonWithToken('https://api.linkedin.com/v2/me', token);
  const urn = me.id ? `urn:li:person:${me.id}` : null;
  if (!urn) return [];
  const posts = await fetchJsonWithToken(
    `https://api.linkedin.com/v2/ugcPosts?q=authors&authors=List(${encodeURIComponent(urn)})&count=20`,
    token
  );
  return mapPosts(posts.elements, 'linkedin', (item) => ({
    ...item,
    author: 'me',
    content: item.specificContent?.['com.linkedin.ugc.ShareContent']?.shareCommentary?.text || '',
    timestamp: new Date(Number(item.created?.time || Date.now())).toISOString(),
    isMe: true,
  }));
};

const fetchTikTokVideos = async () => {
  const token = getAccessToken('tiktok');
  const videos = await fetchJsonWithToken(
    'https://open.tiktokapis.com/v2/video/list/?fields=id,create_time,description',
    token
  );
  return mapPosts(videos.data?.videos, 'tiktok', (item) => ({
    ...item,
    author: 'me',
    content: item.description || '',
    timestamp: new Date((item.create_time || 0) * 1000).toISOString(),
    isMe: true,
  }));
};

const fetchRedditMessages = async () => {
  const token = getAccessToken('reddit');
  const inbox = await fetchJsonWithToken(
    'https://oauth.reddit.com/message/inbox?limit=25',
    token,
    { 'User-Agent': 'trueintent-connector/0.1' }
  );
  const children = inbox.data?.children || [];
  return mapPosts(children.map((child) => child.data), 'reddit', (item) => ({
    ...item,
    author: item.author || 'unknown',
    content: item.body || '',
    timestamp: new Date((item.created_utc || 0) * 1000).toISOString(),
    isMe: false,
  }));
};

const fetchDiscordMessages = async () => {
  throw new Error('Discord API requires a bot to read messages. User DMs are not supported.');
};

const fetchSlackMessages = async () => {
  const token = getAccessToken('slack');
  const channels = await fetchJsonWithToken(
    'https://slack.com/api/conversations.list?limit=5',
    token
  );
  const channelId = channels.channels?.[0]?.id;
  if (!channelId) return [];
  const history = await fetchJsonWithToken(
    `https://slack.com/api/conversations.history?channel=${channelId}&limit=20`,
    token
  );
  return mapPosts(history.messages, 'slack', (item) => ({
    ...item,
    author: item.user || 'unknown',
    content: item.text || '',
    timestamp: new Date(Number(item.ts?.split('.')[0] || 0) * 1000).toISOString(),
    isMe: false,
  }));
};

const FETCHERS = {
  twitter: fetchTwitterPosts,
  instagram: fetchInstagramPosts,
  facebook: fetchFacebookPosts,
  messenger: fetchMessengerThreads,
  threads: fetchThreadsPosts,
  whatsapp: fetchWhatsAppMessages,
  linkedin: fetchLinkedInPosts,
  tiktok: fetchTikTokVideos,
  reddit: fetchRedditMessages,
  discord: fetchDiscordMessages,
  slack: fetchSlackMessages,
};
app.get("/health", (req, res) => res.json({ ok: true }));

app.listen(PORT, HOST, () => {
  console.log(`✅ Connector backend running at http://localhost:${PORT}`);
});

 