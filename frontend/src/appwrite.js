import { Client, Account, Databases, Query } from 'appwrite';

const client = new Client();

client
    .setEndpoint(import.meta.env.VITE_APPWRITE_ENDPOINT)
    .setProject(import.meta.env.VITE_APPWRITE_PROJECT_ID);

export const account = new Account(client);
export const databases = new Databases(client);

// Database and Collection IDs - using environment variables
export const DATABASE_ID = import.meta.env.VITE_APPWRITE_DATABASE_ID || 'clientportal';
export const COLLECTIONS = {
    SUBSCRIPTIONS: import.meta.env.VITE_APPWRITE_COLLECTION_ID || 'subscriptions',
    WATCHLIST: 'watchlist'
};

export { client, Query };
