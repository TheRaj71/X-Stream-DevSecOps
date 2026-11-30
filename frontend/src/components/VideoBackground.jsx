import { useRef, useEffect, useState } from "react";

export default function VideoBackground() {
  const desktopVideoRef = useRef(null);
  const mobileVideoRef = useRef(null);
  const [isMobile, setIsMobile] = useState(false);

  // Check if device is mobile on mount and resize
  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth <= 768); // Mobile breakpoint at 768px
    };

    // Check on mount
    checkIsMobile();

    // Add resize listener
    window.addEventListener('resize', checkIsMobile);
    
    return () => {
      window.removeEventListener('resize', checkIsMobile);
    };
  }, []);

  // Enable sound on user interaction
  useEffect(() => {
    const enableSound = () => {
      const activeVideo = isMobile ? mobileVideoRef.current : desktopVideoRef.current;
      if (activeVideo) {
        activeVideo.muted = false;
        activeVideo.volume = 1.0; // Set volume to maximum (100%)
      }
    };

    // Enable sound on first click anywhere
    document.addEventListener('click', enableSound, { once: true });
    
    return () => {
      document.removeEventListener('click', enableSound);
    };
  }, [isMobile]);

  const handleVideoError = (e) => {
    // Fallback to animated gradient background if video fails
    e.target.style.display = 'none';
    // Show the fallback gradient
    const fallback = e.target.parentNode.querySelector('.fallback-bg');
    if (fallback) {
      fallback.style.display = 'block';
    }
  };

  return (
    <div className="absolute inset-0 w-full h-full">
      {/* Desktop Video - Hidden on mobile */}
      <video
        ref={desktopVideoRef}
        autoPlay
        muted
        loop
        playsInline
        className={`w-full h-full object-cover transition-opacity duration-300 ${
          isMobile ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
        onError={handleVideoError}
        style={{ display: isMobile ? 'none' : 'block' }}
      >
        <source src="/login-bg-video.webm" type="video/webm" />
        <source src="/login-bg-video.mp4" type="video/mp4" />
      </video>

      {/* Mobile Video - Hidden on desktop */}
      <video
        ref={mobileVideoRef}
        autoPlay
        muted
        loop
        playsInline
        className={`w-full h-full object-cover transition-opacity duration-300 ${
          isMobile ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onError={handleVideoError}
        style={{ display: isMobile ? 'block' : 'none' }}
      >
        <source src="/mobile-login.mp4" type="video/mp4" />
      </video>
      
      {/* Fallback animated gradient background - only shows if video fails */}
      <div className="fallback-bg absolute inset-0 w-full h-full bg-gradient-to-br from-gray-900 via-slate-800 to-black animate-gradient-xy" style={{ display: 'none' }}></div>
    </div>
  );
}
