import React, { createContext, useContext, useState, useCallback } from 'react';
import AppleTVNotification from '../components/AppleTVNotification';

const NotificationContext = createContext();

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
};

export const NotificationProvider = ({ children }) => {
  const [notification, setNotification] = useState({
    isVisible: false,
    type: 'success',
    title: '',
    message: '',
    action: 'added'
  });

  const showNotification = useCallback(({
    type = 'success',
    title,
    message = '',
    action = 'added',
    duration = 3000
  }) => {
    setNotification({
      isVisible: true,
      type,
      title,
      message,
      action,
      duration
    });
  }, []);

  const hideNotification = useCallback(() => {
    setNotification(prev => ({
      ...prev,
      isVisible: false
    }));
  }, []);

  // Convenience methods for common notifications
  const showWatchlistAdded = useCallback((title) => {
    showNotification({
      type: 'success',
      title: 'Added to Watchlist',
      message: `${title} has been saved to your watchlist`,
      action: 'added'
    });
  }, [showNotification]);

  const showWatchlistRemoved = useCallback((title) => {
    showNotification({
      type: 'success',
      title: 'Removed from Watchlist',
      message: `${title} has been removed from your watchlist`,
      action: 'removed'
    });
  }, [showNotification]);

  const showError = useCallback((title, message = '') => {
    showNotification({
      type: 'error',
      title,
      message
    });
  }, [showNotification]);

  const showSuccess = useCallback((title, message = '') => {
    showNotification({
      type: 'success',
      title,
      message
    });
  }, [showNotification]);

  const value = {
    showNotification,
    showWatchlistAdded,
    showWatchlistRemoved,
    showError,
    showSuccess,
    hideNotification
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
      <AppleTVNotification
        isVisible={notification.isVisible}
        type={notification.type}
        title={notification.title}
        message={notification.message}
        action={notification.action}
        duration={notification.duration}
        onClose={hideNotification}
      />
    </NotificationContext.Provider>
  );
};

export default NotificationProvider;