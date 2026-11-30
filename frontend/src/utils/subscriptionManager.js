import { databases, DATABASE_ID, COLLECTIONS, Query } from '../appwrite.js';

/**
 * Subscription Management Utility
 * Handles all subscription-related database operations
 */

export class SubscriptionManager {
    /**
     * Create a new subscription record
     */
    static async createSubscription(subscriptionData) {
        try {
            const document = await databases.createDocument(
                DATABASE_ID,
                COLLECTIONS.SUBSCRIPTIONS,
                subscriptionData.userId, // Use userId as document ID
                {
                    userId: subscriptionData.userId,
                    email: subscriptionData.email,
                    subscriptionType: subscriptionData.subscriptionType || 'none',
                    subscriptionStatus: subscriptionData.subscriptionStatus || 'inactive',
                    startDate: subscriptionData.startDate,
                    expiryDate: subscriptionData.expiryDate,
                    isActive: subscriptionData.isActive || false,
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                }
            );
            return { success: true, data: document };
        } catch (error) {
            console.error('Error creating subscription:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Get subscription by user ID
     */
    static async getSubscriptionByUserId(userId) {
        try {
            // Query by userId field instead of using userId as document ID
            const documents = await databases.listDocuments(
                DATABASE_ID,
                COLLECTIONS.SUBSCRIPTIONS,
                [Query.equal('userId', userId)]
            );
            
            if (documents.documents.length > 0) {
                return { success: true, data: documents.documents[0] };
            } else {
                return { success: false, error: 'No subscription found for user' };
            }
        } catch (error) {
            console.error('Error getting subscription:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Update subscription
     */
    static async updateSubscription(userId, updateData) {
        try {
            // First get the subscription to find its document ID
            const subscriptionResult = await this.getSubscriptionByUserId(userId);
            if (!subscriptionResult.success) {
                return { success: false, error: 'Subscription not found for user' };
            }

            const document = await databases.updateDocument(
                DATABASE_ID,
                COLLECTIONS.SUBSCRIPTIONS,
                subscriptionResult.data.$id, // Use actual document ID
                {
                    ...updateData,
                    updatedAt: new Date().toISOString()
                }
            );
            return { success: true, data: document };
        } catch (error) {
            console.error('Error updating subscription:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Check if subscription is active and valid
     */
    static async checkSubscriptionStatus(userId) {
        try {
            const result = await this.getSubscriptionByUserId(userId);
            
            if (!result.success) {
                return { isActive: false, expired: true, data: null };
            }

            const subscription = result.data;
            const now = new Date();
            const expiryDate = subscription.expiryDate ? new Date(subscription.expiryDate) : null;

            // Check if subscription is active
            const statusActive = subscription.subscriptionStatus === 'active';
            const flagActive = subscription.isActive === true;
            
            // Check if not expired (null expiryDate means no expiration)
            const notExpired = !expiryDate || expiryDate > now;

            const isActive = statusActive && flagActive && notExpired;

            return {
                isActive,
                expired: expiryDate ? expiryDate <= now : false,
                data: subscription
            };
        } catch (error) {
            console.error('Error checking subscription status:', error);
            return { isActive: false, expired: true, data: null };
        }
    }

    /**
     * Activate subscription
     */
    static async activateSubscription(userId, subscriptionType, expiryDate) {
        try {
            const updateData = {
                subscriptionType,
                subscriptionStatus: 'active',
                expiryDate,
                isActive: true,
                startDate: new Date().toISOString()
            };

            return await this.updateSubscription(userId, updateData);
        } catch (error) {
            console.error('Error activating subscription:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Deactivate/Cancel subscription
     */
    static async deactivateSubscription(userId) {
        try {
            const updateData = {
                subscriptionStatus: 'cancelled',
                isActive: false
            };

            return await this.updateSubscription(userId, updateData);
        } catch (error) {
            console.error('Error deactivating subscription:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Get all active subscriptions
     */
    static async getActiveSubscriptions() {
        try {
            const documents = await databases.listDocuments(
                DATABASE_ID,
                COLLECTIONS.SUBSCRIPTIONS,
                [
                    Query.equal('subscriptionStatus', 'active'),
                    Query.equal('isActive', true),
                    Query.greaterThan('expiryDate', new Date().toISOString())
                ]
            );
            return { success: true, data: documents.documents };
        } catch (error) {
            console.error('Error getting active subscriptions:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Get expiring subscriptions (within next 7 days)
     */
    static async getExpiringSubscriptions(days = 7) {
        try {
            const futureDate = new Date();
            futureDate.setDate(futureDate.getDate() + days);

            const documents = await databases.listDocuments(
                DATABASE_ID,
                COLLECTIONS.SUBSCRIPTIONS,
                [
                    Query.equal('subscriptionStatus', 'active'),
                    Query.greaterThan('expiryDate', new Date().toISOString()),
                    Query.lessThan('expiryDate', futureDate.toISOString())
                ]
            );
            return { success: true, data: documents.documents };
        } catch (error) {
            console.error('Error getting expiring subscriptions:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Delete subscription
     */
    static async deleteSubscription(userId) {
        try {
            // First get the subscription to find its document ID
            const subscriptionResult = await this.getSubscriptionByUserId(userId);
            if (!subscriptionResult.success) {
                return { success: false, error: 'Subscription not found for user' };
            }

            await databases.deleteDocument(
                DATABASE_ID,
                COLLECTIONS.SUBSCRIPTIONS,
                subscriptionResult.data.$id // Use actual document ID
            );
            return { success: true };
        } catch (error) {
            console.error('Error deleting subscription:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Migrate from user preferences to database
     * Helper function for migration
     */
    static async migrateFromPreferences(userId, email, preferences) {
        try {
            // Check if subscription already exists
            const existing = await this.getSubscriptionByUserId(userId);
            if (existing.success) {
                return { success: true, message: 'Subscription already exists' };
            }

            // Create from preferences
            const subscriptionData = {
                userId,
                email,
                subscriptionType: preferences.subscription?.type || 'none',
                subscriptionStatus: 'active',
                expiryDate: preferences.subscription?.expiryDate,
                isActive: true,
                startDate: new Date().toISOString()
            };

            return await this.createSubscription(subscriptionData);
        } catch (error) {
            console.error('Error migrating subscription:', error);
            return { success: false, error: error.message };
        }
    }
}

export default SubscriptionManager;
