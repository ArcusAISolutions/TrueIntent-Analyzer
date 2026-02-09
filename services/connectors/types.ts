export type Platform = 'twitter' | 'whatsapp' | 'instagram' | 'facebook' | 'messenger' | 'threads' | 'linkedin' | 'tiktok' | 'reddit' | 'discord' | 'slack' | 'imessage' | 'telegram' | 'snapchat' | 'pinterest' | 'youtube' | 'twitch' | 'wechat' | 'line' | 'signal' | 'tumblr' | 'mastodon';

export interface SocialPost {
    id: string;
    author: string;
    content: string;
    timestamp: Date;
    platform: Platform;
    isMe: boolean;
}

export interface ConnectionStatus {
    isConnected: boolean;
    lastSynced?: Date;
    username?: string;
    avatarUrl?: string;
}

export interface SocialConnector {
    id: string;
    name: string;
    platform: Platform;
    icon: React.ReactNode;

    connect: () => Promise<boolean>;
    disconnect: () => Promise<void>;
    getStatus: () => Promise<ConnectionStatus>;
    fetchRecentConversations: (limit?: number) => Promise<SocialPost[]>;
}
