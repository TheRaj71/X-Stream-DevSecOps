/**
 * Player URL Generation Utility
 * Generates appropriate URLs for different devices and players
 */

import { getDeviceInfoCached, isLaptopDevice } from './deviceDetection';

/**
 * Player URL generators for different platforms
 */
const urlGenerators = {
  /**
   * Generate VLC URL for iOS devices
   * @param {string} streamUrl - The direct stream URL
   * @returns {string} VLC-compatible URL for iOS
   */
  vlcIOS: (streamUrl) => {
    const encodedUrl = encodeURIComponent(streamUrl);
    return `vlc-x-callback://x-callback-url/stream?url=${encodedUrl}`;
  },

  /**
   * Generate Android intent URL for external players
   * @param {string} streamUrl - The direct stream URL
   * @returns {string} Android intent URL
   */
  androidIntent: (streamUrl) => {
    return `intent:${streamUrl}#Intent;type=video/x-matroska;action=android.intent.action.VIEW;end;`;
  },

  /**
   * Generate direct download URL
   * @param {string} streamUrl - The direct stream URL
   * @returns {string} Direct stream URL
   */
  directDownload: (streamUrl) => {
    return streamUrl;
  },

  /**
   * Generate MX Player intent URL for Android
   * @param {string} streamUrl - The direct stream URL
   * @returns {string} MX Player specific intent URL
   */
  mxPlayerAndroid: (streamUrl) => {
    return `intent:${streamUrl}#Intent;package=com.mxtech.videoplayer.ad;end;`;
  },

  /**
   * Generate VLC intent URL for Android
   * @param {string} streamUrl - The direct stream URL
   * @returns {string} VLC specific intent URL for Android
   */
  vlcAndroid: (streamUrl) => {
    return `intent:${streamUrl}#Intent;package=org.videolan.vlc;end;`;
  },

  /**
   * Copy URL to clipboard for laptop devices
   * @param {string} streamUrl - The direct stream URL
   * @returns {string} Direct stream URL (will be copied to clipboard)
   */
  clipboardCopy: (streamUrl) => {
    return streamUrl;
  }
};

/**
 * Player configurations for different button types and devices
 */
const playerConfigs = {
  download: {
    ios: 'directDownload',
    android: 'directDownload',
    desktop: 'directDownload',
    default: 'directDownload'
  },
  player: {
    iphone: 'vlcIOS',
    ipad: 'vlcIOS',
    android: 'androidIntent',
    laptop: 'clipboardCopy',
    desktop: 'directDownload',
    default: 'directDownload'
  }
};

/**
 * Generate appropriate URL based on device type and button type
 * @param {string} baseUrl - The base stream URL
 * @param {string} btnType - Type of button ('Download' or 'Player')
 * @param {string} selectedPlayer - Selected player (optional)
 * @returns {Object} Generated URL and additional info
 */
export const generatePlayerUrl = (baseUrl, btnType = 'Player', selectedPlayer = null) => {
  const deviceInfo = getDeviceInfoCached();
  const buttonType = btnType.toLowerCase();
  
  // Determine the appropriate URL generator
  let generatorKey;
  
  if (buttonType === 'download') {
    generatorKey = playerConfigs.download.default;
  } else {
    // Player button logic
    if (deviceInfo.isIPhone) {
      generatorKey = playerConfigs.player.iphone;
    } else if (deviceInfo.isIPad) {
      generatorKey = playerConfigs.player.ipad;
    } else if (deviceInfo.isAndroid) {
      // Handle specific player selection for Android
      if (selectedPlayer === 'VLC Player') {
        generatorKey = 'vlcAndroid';
      } else if (selectedPlayer?.includes('MX Player')) {
        generatorKey = 'mxPlayerAndroid';
      } else {
        generatorKey = playerConfigs.player.android;
      }
    } else if (isLaptopDevice()) {
      // Use clipboard copying for laptop devices
      generatorKey = playerConfigs.player.laptop;
    } else {
      generatorKey = playerConfigs.player.desktop;
    }
  }

  // Generate the URL
  const generator = urlGenerators[generatorKey];
  const generatedUrl = generator ? generator(baseUrl) : baseUrl;

  return {
    url: generatedUrl,
    playerType: generatorKey,
    deviceType: deviceInfo.deviceType,
    isIOS: deviceInfo.isIOS,
    requiresApp: generatorKey === 'vlcIOS' || generatorKey.includes('Android'),
    appName: getAppName(generatorKey)
  };
};

/**
 * Get user-friendly app name for the generated URL
 * @param {string} generatorKey - The generator key used
 * @returns {string} User-friendly app name
 */
const getAppName = (generatorKey) => {
  const appNames = {
    vlcIOS: 'VLC for iOS',
    vlcAndroid: 'VLC for Android',
    mxPlayerAndroid: 'MX Player',
    androidIntent: 'External Player',
    directDownload: 'Browser',
    clipboardCopy: 'Clipboard'
  };
  
  return appNames[generatorKey] || 'Default Player';
};

/**
 * Check if a specific player app is likely installed
 * @param {string} playerType - Type of player to check
 * @returns {boolean} Whether the app is likely available
 */
export const isPlayerLikelyAvailable = (playerType) => {
  const deviceInfo = getDeviceInfoCached();
  
  // Basic heuristics - in a real app, you might want more sophisticated detection
  if (playerType === 'vlcIOS' && deviceInfo.isIOS) {
    return true; // VLC is commonly available on iOS
  }
  
  if (/android/i.test(playerType) && deviceInfo.isAndroid) {
    return true; // Android apps are generally available
  }
  
  return true; // Default to available
};

/**
 * Get fallback URL if primary player is not available
 * @param {string} baseUrl - The base stream URL
 * @returns {string} Fallback URL
 */
export const getFallbackUrl = (baseUrl) => {
  return urlGenerators.directDownload(baseUrl);
};

/**
 * Generate user-friendly message for the selected player
 * @param {Object} urlInfo - URL info from generatePlayerUrl
 * @returns {string} User-friendly message
 */
export const getPlayerMessage = (urlInfo) => {
  if (urlInfo.playerType === 'clipboardCopy') {
    return 'Stream URL copied to clipboard! Paste it in your online media player.';
  }
  
  if (urlInfo.isIOS && urlInfo.requiresApp) {
    return `Opening in ${urlInfo.appName}. Make sure VLC is installed.`;
  }
  
  if (urlInfo.requiresApp) {
    return `Opening in ${urlInfo.appName}`;
  }
  
  return 'Starting download...';
};

/**
 * Copy text to clipboard with fallback support
 * @param {string} text - Text to copy to clipboard
 * @returns {Promise<boolean>} Whether the copy operation was successful
 */
export const copyToClipboard = async (text) => {
  try {
    // Modern Clipboard API
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    
    // Fallback for older browsers
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    textArea.style.top = '-999999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    
    const success = document.execCommand('copy');
    document.body.removeChild(textArea);
    return success;
  } catch (error) {
    console.error('Failed to copy to clipboard:', error);
    return false;
  }
};
