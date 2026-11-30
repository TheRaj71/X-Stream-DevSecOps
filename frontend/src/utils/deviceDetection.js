import React from 'react';

/**
 * Device Detection Utility for Smart TV Optimization
 * Detects various smart TV platforms and large screens
 */

export const detectDevice = () => {
  const userAgent = navigator.userAgent.toLowerCase();
  const screen = window.screen;
  
  // Smart TV User Agents
  const tvUserAgents = [
    'smart-tv',
    'smarttv',
    'googletv',
    'appletv',
    'hbbtv',
    'webkit/537.36 tv',
    'tv safari',
    'crkey',
    'roku',
    'webos',
    'tizen',
    'netcast',
    'linux armv7l', // Some smart TVs
    'opera tv',
    'viera',
    'aquos-tv',
    'dlnadoc',
    'ce-html'
  ];

  // Check for smart TV user agents
  const isTVUserAgent = tvUserAgents.some(tv => userAgent.includes(tv));
  
  // Large screen detection (typically TV screens)
  const isLargeScreen = screen.width >= 1920 && screen.height >= 1080;
  
  // Check for TV-specific APIs
  const hasTVAPIs = !!(
    window.tizen ||
    window.webOS ||
    window.MSApp ||
    navigator.userAgentData?.brands?.some(brand => 
      ['android tv', 'google tv', 'chromecast'].includes(brand.brand.toLowerCase())
    )
  );

  // Additional heuristics
  const isLikelyTV = 
    isLargeScreen && 
    (screen.width / screen.height > 1.5) && // Typical TV aspect ratio
    !('ontouchstart' in window); // TVs typically don't have touch

  const isTVDevice = isTVUserAgent || hasTVAPIs || isLikelyTV;

  // Enhanced mobile device detection
  const isIPhone = /iphone/i.test(userAgent);
  const isIPad = /ipad/i.test(userAgent);
  const isAndroid = /android/i.test(userAgent);
  const isGenericMobile = /webos|blackberry|iemobile|opera mini/i.test(userAgent);
  const isMobile = isIPhone || isIPad || isAndroid || isGenericMobile;
  const isTablet = /ipad|android(?!.*mobile)|tablet/i.test(userAgent);

  return {
    isTVDevice,
    isLargeScreen,
    isMobile,
    isTablet,
    isIPhone,
    isIPad,
    isAndroid,
    isIOS: isIPhone || isIPad,
    screenWidth: screen.width,
    screenHeight: screen.height,
    deviceType: isTVDevice ? 'tv' : isLargeScreen ? 'desktop' : 'mobile'
  };
};

// Hook for React components
export const useDeviceDetection = () => {
  const [deviceInfo, setDeviceInfo] = React.useState(() => detectDevice());

  React.useEffect(() => {
    const handleResize = () => {
      setDeviceInfo(detectDevice());
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return deviceInfo;
};

// Simple function for quick TV detection
export const isTVDevice = () => detectDevice().isTVDevice;

// Performance optimized version that caches result
let cachedTVDetection = null;
export const isTVDeviceCached = () => {
  if (cachedTVDetection === null) {
    cachedTVDetection = detectDevice().isTVDevice;
  }
  return cachedTVDetection;
};

// Convenience functions for quick device checks
export const isIPhoneDevice  = () => getDeviceInfoCached().isIPhone;
export const isIOSDevice     = () => getDeviceInfoCached().isIOS;
export const isAndroidDevice = () => getDeviceInfoCached().isAndroid;
export const isMobileDevice  = () => getDeviceInfoCached().isMobile;

// New function to detect laptop/desktop devices specifically
export const isLaptopDevice = () => {
  const deviceInfo = getDeviceInfoCached();
  // A laptop is a desktop device that's not a TV and not mobile
  return !deviceInfo.isMobile && !deviceInfo.isTablet && !deviceInfo.isTVDevice;
};

// Cached device detection for performance
let cachedDeviceInfo = null;
export const getDeviceInfoCached = () => {
  if (cachedDeviceInfo === null) {
    cachedDeviceInfo = detectDevice();
  }
  return cachedDeviceInfo;
};
