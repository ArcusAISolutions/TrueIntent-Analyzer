import { ConnectionStatus, SocialConnector, SocialPost } from './types';

const CONNECTOR_BASE_URL = import.meta.env.VITE_CONNECTOR_BASE_URL || '';
const CONNECTOR_API_KEY = import.meta.env.VITE_CONNECTOR_API_KEY || '';

const requireBackend = () => {
  if (!CONNECTOR_BASE_URL) {
    throw new Error('Connector backend not configured. Set VITE_CONNECTOR_BASE_URL.');
  }
};

const headers = () => {
  if (!CONNECTOR_API_KEY) return undefined;
  return { Authorization: `Bearer ${CONNECTOR_API_KEY}` };
};

const fetchJson = async <T,>(url: string): Promise<T> => {
  const response = await fetch(url, { headers: headers() });
  if (!response.ok) {
    let payload: any = null;
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }
    if (payload?.retryAfterSeconds) {
      throw new Error(`Rate limited. Retry after ${payload.retryAfterSeconds}s.`);
    }
    if (payload?.error) {
      throw new Error(payload.error);
    }
    throw new Error(`Connector request failed: ${response.status}`);
  }
  return response.json();
};

class ApiConnector implements SocialConnector {
  id: string;
  name: string;
  platform: SocialConnector['platform'];
  icon: React.ReactNode;

  constructor(id: string, name: string, platform: SocialConnector['platform']) {
    this.id = id;
    this.name = name;
    this.platform = platform;
    this.icon = null;
  }

  async connect(): Promise<boolean> {
    requireBackend();
    const url = `${CONNECTOR_BASE_URL}/oauth/start?platform=${this.platform}`;
    window.open(url, '_blank', 'noopener,noreferrer,width=520,height=720');
    return true;
  }

  async disconnect(): Promise<void> {
    if (!CONNECTOR_BASE_URL) return;
    await fetchJson(`${CONNECTOR_BASE_URL}/oauth/disconnect?platform=${this.platform}`);
  }

  async getStatus(): Promise<ConnectionStatus> {
    if (!CONNECTOR_BASE_URL) {
      return { isConnected: false };
    }
    return fetchJson(`${CONNECTOR_BASE_URL}/oauth/status?platform=${this.platform}`);
  }

  async fetchRecentConversations(limit: number = 50): Promise<SocialPost[]> {
    requireBackend();
    const data = await fetchJson<{ posts: SocialPost[] }>(
      `${CONNECTOR_BASE_URL}/conversations?platform=${this.platform}&limit=${limit}`
    );
    return (data.posts || []).map((post) => ({
      ...post,
      timestamp: new Date(post.timestamp),
      platform: this.platform,
    }));
  }
}

export const CONNECTORS: SocialConnector[] = [
  new ApiConnector('x', 'X (Twitter)', 'twitter'),
  new ApiConnector('instagram', 'Instagram', 'instagram'),
  new ApiConnector('facebook', 'Facebook', 'facebook'),
  new ApiConnector('messenger', 'Facebook Messenger', 'messenger'),
  new ApiConnector('threads', 'Threads', 'threads'),
  new ApiConnector('whatsapp', 'WhatsApp Business', 'whatsapp'),
  new ApiConnector('linkedin', 'LinkedIn', 'linkedin'),
  new ApiConnector('tiktok', 'TikTok', 'tiktok'),
  new ApiConnector('reddit', 'Reddit', 'reddit'),
  new ApiConnector('discord', 'Discord', 'discord'),
  new ApiConnector('slack', 'Slack', 'slack'),
  new ApiConnector('telegram', 'Telegram', 'telegram'),
  new ApiConnector('snapchat', 'Snapchat', 'snapchat'),
  new ApiConnector('pinterest', 'Pinterest', 'pinterest'),
  new ApiConnector('youtube', 'YouTube', 'youtube'),
  new ApiConnector('twitch', 'Twitch', 'twitch'),
  new ApiConnector('wechat', 'WeChat', 'wechat'),
  new ApiConnector('line', 'LINE', 'line'),
  new ApiConnector('signal', 'Signal', 'signal'),
  new ApiConnector('tumblr', 'Tumblr', 'tumblr'),
  new ApiConnector('mastodon', 'Mastodon', 'mastodon'),
];
