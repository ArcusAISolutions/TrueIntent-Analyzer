import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { AnalysisSession } from '../types';

interface VectorVaultDB extends DBSchema {
    sessions: {
        key: string;
        value: AnalysisSession;
    };
    vectors: {
        key: string;
        value: {
            id: string; // matches session id
            embedding: number[];
            text: string;
            timestamp: Date;
            relationshipType: string;
        };
        indexes: { 'by-date': Date };
    };
}

let dbPromise: Promise<IDBPDatabase<VectorVaultDB>> | null = null;

export const getDB = async () => {
    if (!dbPromise) {
        dbPromise = openDB<VectorVaultDB>('vector_vault', 1, {
            upgrade(db) {
                // Store for full analysis sessions
                if (!db.objectStoreNames.contains('sessions')) {
                    db.createObjectStore('sessions', { keyPath: 'id' });
                }
                // Store for vector embeddings
                if (!db.objectStoreNames.contains('vectors')) {
                    const vectorStore = db.createObjectStore('vectors', { keyPath: 'id' });
                    vectorStore.createIndex('by-date', 'timestamp');
                }
            },
        });
    }
    return dbPromise;
};
