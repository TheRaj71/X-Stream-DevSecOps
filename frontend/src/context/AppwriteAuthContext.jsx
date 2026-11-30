import { createContext, useState, useEffect, useContext } from 'react';
import PropTypes from 'prop-types';
import { account } from '../appwrite';
import { toast } from 'react-toastify';
import SubscriptionManager from '../utils/subscriptionManager';

export const AppwriteAuthContext = createContext();

export const AppwriteAuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [subscription, setSubscription] = useState(null);

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    try {
      const userData = await account.get();
      setUser(userData);
      await checkSubscription(userData.$id);
    } catch {
      setUser(null);
      setSubscription(null);
    } finally {
      setLoading(false);
    }
  };

  const checkSubscription = async (userId) => {
    try {
      const dbResult = await SubscriptionManager.checkSubscriptionStatus(userId);
      
      if (dbResult.data) {
        setSubscription({
          isActive: dbResult.isActive,
          expiryDate: dbResult.data.expiryDate,
          type: dbResult.data.subscriptionType || 'none',
          status: dbResult.data.subscriptionStatus,
          source: 'database'
        });
      } else {
        setSubscription({
          isActive: false,
          expiryDate: null,
          type: 'none',
          status: 'no_subscription',
          source: 'database'
        });
      }
      
    } catch {
      setSubscription({
        isActive: false,
        expiryDate: null,
        type: 'none',
        status: 'error',
        source: 'database'
      });
    }
  };

  const login = async (email, password) => {
    try {
      // Clear any existing sessions first
      try {
        await account.deleteSession('current');
      } catch {
        // Ignore error if no session exists
      }
      
      await account.createEmailPasswordSession(email, password);
      const userData = await account.get();
      
      // Don't set user yet - return success so animation can play
      // Store user data for later
      window._loginUserData = userData;
      window._loginUserId = userData.$id;
      
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const finishLogin = async () => {
    // Called after animation - check subscription and set user
    if (window._loginUserData && window._loginUserId) {
      const userData = window._loginUserData;
      const userId = window._loginUserId;
      delete window._loginUserData;
      delete window._loginUserId;
      
      await checkSubscription(userId);
      setUser(userData);
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await account.deleteSession('current');
      setUser(null);
      setSubscription(null);
      toast.success('Logged out successfully');
    } catch {
      toast.error('Logout failed');
    }
  };

  const isSubscribed = () => {
    return subscription?.isActive === true;
  };

  const getSubscriptionStatus = () => {
    if (!subscription) return 'loading';
    if (subscription.isActive) return 'active';
    if (subscription.type === 'expired') return 'expired';
    return 'none';
  };

  const value = {
    user,
    subscription,
    loading,
    login,
    logout,
    finishLogin,
    isSubscribed,
    getSubscriptionStatus,
    checkSubscription: () => checkSubscription(user?.$id)
  };

  return (
    <AppwriteAuthContext.Provider value={value}>
      {children}
    </AppwriteAuthContext.Provider>
  );
};

AppwriteAuthProvider.propTypes = {
  children: PropTypes.node.isRequired
};

// Custom hook to use the AppwriteAuth context
export const useAppwriteAuth = () => {
  const context = useContext(AppwriteAuthContext);
  if (!context) {
    throw new Error('useAppwriteAuth must be used within an AppwriteAuthProvider');
  }
  return context;
};
