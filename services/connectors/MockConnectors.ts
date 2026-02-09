import { SocialConnector, ConnectionStatus, SocialPost } from './types';

// Mock Data Generators
const generateTwitterDMs = (): SocialPost[] => [
    { id: 't1', author: 'Elon', content: "Actually, I think we should rewrite the entire stack in Rust.", timestamp: new Date(Date.now() - 1000 * 60 * 5), platform: 'twitter', isMe: false },
    { id: 't2', author: 'Me', content: "That sounds expensive. What about the timeline?", timestamp: new Date(Date.now() - 1000 * 60 * 4), platform: 'twitter', isMe: true },
    { id: 't3', author: 'Elon', content: "Time is irrelevant. Build it by Friday.", timestamp: new Date(Date.now() - 1000 * 60 * 2), platform: 'twitter', isMe: false },
];

const generateWhatsAppChat = (): SocialPost[] => [
    { id: 'w1', author: 'Samantha', content: "I don't believe every single case of allergies and diabetes is from vaccines though", timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2), platform: 'whatsapp', isMe: false },
    { id: 'w2', author: 'Me', content: "It's just a theory I read about. Correlation isn't causation.", timestamp: new Date(Date.now() - 1000 * 60 * 60 * 1.9), platform: 'whatsapp', isMe: true },
    { id: 'w3', author: 'Samantha', content: "Shiloh for example has never been vaccinated and has allergies", timestamp: new Date(Date.now() - 1000 * 60 * 60 * 1.8), platform: 'whatsapp', isMe: false },
];

class MockConnector implements SocialConnector {
    id: string;
    name: string;
    platform: 'twitter' | 'whatsapp' | 'instagram' | 'imessage';
    icon: any; // We'll handle icons in the UI component

    private connected: boolean = false;
    private mockData: SocialPost[];

    constructor(id: string, name: string, platform: 'twitter' | 'whatsapp' | 'instagram' | 'imessage', mockData: SocialPost[]) {
        this.id = id;
        this.name = name;
        this.platform = platform;
        this.mockData = mockData;
    }

    async connect(): Promise<boolean> {
        return new Promise(resolve => {
            setTimeout(() => {
                this.connected = true;
                resolve(true);
            }, 1500); // Simulate network delay
        });
    }

    async disconnect(): Promise<void> {
        this.connected = false;
    }

    async getStatus(): Promise<ConnectionStatus> {
        return {
            isConnected: this.connected,
            username: this.connected ? 'Justin_M' : undefined,
            lastSynced: this.connected ? new Date() : undefined
        };
    }

    async fetchRecentConversations(): Promise<SocialPost[]> {
        if (!this.connected) throw new Error("Not connected");
        return new Promise(resolve => {
            setTimeout(() => resolve(this.mockData), 1000);
        });
    }
}

export const twitterConnector = new MockConnector('twitter-1', 'X (Twitter)', 'twitter', generateTwitterDMs());
export const whatsappConnector = new MockConnector('wa-1', 'WhatsApp', 'whatsapp', generateWhatsAppChat());
export const instagramConnector = new MockConnector('ig-1', 'Instagram', 'instagram', []); // Empty for now
