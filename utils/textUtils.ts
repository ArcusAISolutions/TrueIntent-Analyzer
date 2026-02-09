export const DataSanitizer = {
    /**
     * Cleans messy copy-pasted text from social media, iOS, WhatsApp, etc.
     * Strips timestamps, "You sent", forwarded messages, and excessive newlines.
     */
    cleanConversationText: (text: string): string => {
        if (!text) return "";

        let cleaned = text;

        // 1. Remove generic "You sent" / "Samantha sent" markers
        cleaned = cleaned.replace(/^[A-Za-z]+ sent$/gm, "");
        cleaned = cleaned.replace(/You sent/g, "");

        // 2. Remove standard timestamps (e.g., "3/5/24, 5:50 AM")
        // Matches patterns like "3/5/24, 5:50 AM" or "12:11 PM"
        const timestampRegex = /\d{1,2}\/\d{1,2}\/\d{2,4},?\s+\d{1,2}:\d{2}\s+(AM|PM)/gi;
        cleaned = cleaned.replace(timestampRegex, "");

        const shortTimeRegex = /^\d{1,2}:\d{2}\s+(AM|PM)/gm;
        cleaned = cleaned.replace(shortTimeRegex, "");

        // 3. Remove "Forwarded a message" labels
        cleaned = cleaned.replace(/Forwarded a message/gi, "");

        // 4. Remove URL metadata junk often found in copy-pastes
        // e.g., "https://x.com/... t=1sEEvnl..."
        // We want to keep the base URL if possible, or just strip the query params to reduce noise
        cleaned = cleaned.replace(/(https?:\/\/[^\s]+)\?t=[a-zA-Z0-9_=&-]+/g, "$1");

        // 5. Remove "x / y chars" counters often found in text boxes
        cleaned = cleaned.replace(/\d+\s*\/\s*\d+\s*chars/gi, "");
        cleaned = cleaned.replace(/\d+\s*\/\s*\d+\s*min/gi, "");

        // 6. Normalize whitespace: reduce multiple newlines to double newlines (paragraphs)
        cleaned = cleaned.replace(/\n{3,}/g, "\n\n");

        // 7. Trim lines
        cleaned = cleaned.split('\n').map(line => line.trim()).filter(line => line.length > 0).join('\n');

        return cleaned.trim();
    },

    /**
     * validates if the text has enough substantive content to analyze.
     */
    isValidForAnalysis: (text: string): boolean => {
        const cleaned = DataSanitizer.cleanConversationText(text);
        return cleaned.length > 20; // Lower threshold to allow shorter but meaningful messages
    }
};
