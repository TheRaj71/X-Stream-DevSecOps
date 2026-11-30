import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiTrash2 } from 'react-icons/fi';
import { CheckCheckIcon } from '@animateicons/react/lucide';
import GlassSurface from './GlassSurface';

const AppleTVNotification = ({ 
  isVisible, 
  onClose, 
  type = 'success', // 'success', 'error', 'info'
  title, 
  message,
  duration = 600,
  action = 'added' // 'added', 'removed'
}) => {
  const [shouldRender, setShouldRender] = useState(false);

  useEffect(() => {
    if (isVisible) {
      setShouldRender(true);
      const timer = setTimeout(() => {
        onClose();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [isVisible, onClose, duration]);

  const handleAnimationComplete = () => {
    if (!isVisible) {
      setShouldRender(false);
    }
  };

  const getIcon = () => {
    if (type === 'success') {
      return action === 'added' ? (
        <CheckCheckIcon 
          size={20} 
          color="#41c1e1" 
          duration={1.2}
        />
      ) : (
        <FiTrash2 className="text-xl" />
      );
    }
    return <CheckCheckIcon size={20} color="#41c1e1" duration={1.2} />;
  };

  const getIconColor = () => {
    if (type === 'success') {
      return action === 'added' ? '' : 'text-red-400'; // CheckCheck has its own color
    }
    return 'text-red-400';
  };

  if (!shouldRender) return null;

  return (
    <AnimatePresence mode="wait" onExitComplete={handleAnimationComplete}>
      {isVisible && (
        <motion.div
          initial={{ 
            y: 100, 
            opacity: 0,
            scale: 0.9
          }}
          animate={{ 
            y: 0, 
            opacity: 1,
            scale: 1
          }}
          exit={{ 
            y: 100, 
            opacity: 0,
            scale: 0.9
          }}
          transition={{
            type: "spring",
            damping: 25,
            stiffness: 300,
            duration: 0.4
          }}
          className="fixed bottom-8 left-0 right-0 z-50 flex justify-center px-4"
        >
          <div className="w-full max-w-sm">
            <GlassSurface
              width="100%"
              height="auto"
              borderRadius={16}
              brightness={68}
              opacity={0.85}
              blur={32}
              backgroundOpacity={0.1}
              saturation={1.8}
              className="relative overflow-hidden min-h-[80px]"
            >
              <div className="flex items-start space-x-4 p-4 w-full">
                {/* Icon */}
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ 
                    delay: 0.1,
                    type: "spring",
                    damping: 20,
                    stiffness: 300
                  }}
                  className={`flex items-center justify-center mt-1 flex-shrink-0 ${getIconColor()}`}
                >
                  {getIcon()}
                </motion.div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <motion.p
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.15 }}
                    className="text-white font-semibold text-base leading-tight"
                  >
                    {title}
                  </motion.p>
                  
                  {message && (
                    <motion.p
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.2 }}
                      className="text-white/70 text-sm mt-1 leading-tight"
                    >
                      {message}
                    </motion.p>
                  )}
                </div>
              </div>

              {/* Progress Bar */}
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: duration / 1000, ease: "linear" }}
                className="absolute bottom-0 left-0 h-0.5 bg-white/20 origin-left"
                style={{ width: '100%' }}
              />
            </GlassSurface>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default AppleTVNotification;