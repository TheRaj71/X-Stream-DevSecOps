import { databases, DATABASE_ID, COLLECTIONS, Query } from '../appwrite.js';

/**
 * Watchlist Management Utility
 * Handles all watchlist-related database operations for premium users
 */

export class WatchlistManager {
    /**
     * Add a movie/show to user's watchlist
     */
    static async addToWatchlist(userId, movieData) {
        try {
            // Create unique document ID based on userId and movieId
            const documentId = `${userId}_${movieData.movieId}`;
            
            const document = await databases.createDocument(
                DATABASE_ID,
                COLLECTIONS.WATCHLIST,
                documentId,
                {
                    userId: userId,
                    movieId: String(movieData.movieId),
                    title: movieData.title,
                    poster: movieData.poster || null,
                    mediaType: movieData.mediaType,
                    addedAt: new Date().toISOString()
                }
            );
            return { success: true, data: document };
        } catch (error) {
            if (error.code === 409) {
                return { success: true, data: null, alreadyExists: true };
            }
            console.error('Error adding to watchlist:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Remove a movie/show from user's watchlist
     */
    static async removeFromWatchlist(userId, movieId) {
        try {
            const documentId = `${userId}_${movieId}`;
            
            await databases.deleteDocument(
                DATABASE_ID,
                COLLECTIONS.WATCHLIST,
                documentId
            );
            return { success: true };
        } catch (error) {
            console.error('Error removing from watchlist:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Check if a movie/show is in user's watchlist
     */
    static async isInWatchlist(userId, movieId) {
        try {
            const documentId = `${userId}_${movieId}`;
            
            const document = await databases.getDocument(
                DATABASE_ID,
                COLLECTIONS.WATCHLIST,
                documentId
            );
            return { success: true, data: document, inWatchlist: true };
        } catch (error) {
            if (String(error.code) === '404') {
                return { success: true, data: null, inWatchlist: false };
            }
            console.error('Error checking watchlist:', error);
            return { success: false, error: error.message, inWatchlist: false };
        }
    }

    /**
     * Get user's complete watchlist
     */
    static async getUserWatchlist(userId, filters = {}) {
        try {
            const queries = [Query.equal('userId', userId)];
            
            if (filters.mediaType) {
                queries.push(Query.equal('mediaType', filters.mediaType));
            }
            
            // Sort by most recently added
            queries.push(Query.orderDesc('addedAt'));
            
            // Limit results if specified
            if (filters.limit) {
                queries.push(Query.limit(filters.limit));
            }

            const documents = await databases.listDocuments(
                DATABASE_ID,
                COLLECTIONS.WATCHLIST,
                queries
            );
            
            return { success: true, data: documents.documents, total: documents.total };
        } catch (error) {
            console.error('Error getting user watchlist:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Get watchlist statistics for a user
     */
    static async getWatchlistStats(userId) {
        try {
            // Get total count
            const totalResult = await databases.listDocuments(
                DATABASE_ID,
                COLLECTIONS.WATCHLIST,
                [Query.equal('userId', userId), Query.limit(1)]
            );
            
            // Get movies count
            const moviesResult = await databases.listDocuments(
                DATABASE_ID,
                COLLECTIONS.WATCHLIST,
                [
                    Query.equal('userId', userId),
                    Query.equal('mediaType', 'movie'),
                    Query.limit(1)
                ]
            );
            
            // Get TV shows count
            const tvResult = await databases.listDocuments(
                DATABASE_ID,
                COLLECTIONS.WATCHLIST,
                [
                    Query.equal('userId', userId),
                    Query.equal('mediaType', 'tv'),
                    Query.limit(1)
                ]
            );

            return {
                success: true,
                data: {
                    total: totalResult.total,
                    movies: moviesResult.total,
                    tvShows: tvResult.total
                }
            };
        } catch (error) {
            console.error('Error getting watchlist stats:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Search within user's watchlist
     */
    static async searchWatchlist(userId, searchTerm) {
        try {
            const documents = await databases.listDocuments(
                DATABASE_ID,
                COLLECTIONS.WATCHLIST,
                [
                    Query.equal('userId', userId),
                    Query.search('title', searchTerm),
                    Query.orderDesc('addedAt')
                ]
            );
            
            return { success: true, data: documents.documents, total: documents.total };
        } catch (error) {
            console.error('Error searching watchlist:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Get recently added items to watchlist
     */
    static async getRecentlyAdded(userId, limit = 10) {
        try {
            const documents = await databases.listDocuments(
                DATABASE_ID,
                COLLECTIONS.WATCHLIST,
                [
                    Query.equal('userId', userId),
                    Query.orderDesc('addedAt'),
                    Query.limit(limit)
                ]
            );
            
            return { success: true, data: documents.documents };
        } catch (error) {
            console.error('Error getting recently added:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Get watchlist items by media type with pagination
     */
    static async getWatchlistByType(userId, mediaType, options = {}) {
        try {
            const { offset = 0, limit = 20 } = options;
            
            const queries = [
                Query.equal('userId', userId),
                Query.equal('mediaType', mediaType),
                Query.orderDesc('addedAt'),
                Query.offset(offset),
                Query.limit(limit)
            ];

            const documents = await databases.listDocuments(
                DATABASE_ID,
                COLLECTIONS.WATCHLIST,
                queries
            );
            
            return { 
                success: true, 
                data: documents.documents, 
                total: documents.total,
                hasMore: (offset + limit) < documents.total
            };
        } catch (error) {
            console.error('Error getting watchlist by type:', error);
            return { success: false, error: error.message };
        }
    }
}

export default WatchlistManager;
