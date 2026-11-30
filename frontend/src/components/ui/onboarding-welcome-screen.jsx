import * as React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import GlassSurface from '../GlassSurface';

export const WelcomeScreen = ({
  imageUrl,
  title,
  description,
  buttonText,
  onButtonClick,
  secondaryActionText,
  onSecondaryActionClick,
  className,
}) => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 30, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: 'spring',
        stiffness: 80,
        damping: 20,
      },
    },
  };

  const imageVariants = {
    hidden: { scale: 1.05, opacity: 0 },
    visible: {
      scale: 1,
      opacity: 1,
      transition: {
        duration: 0.8,
        ease: [0.43, 0.13, 0.23, 0.96],
      },
    },
  };

  return (
    <div
      className={cn(
        'flex h-full w-full flex-col items-center bg-black overflow-y-auto overflow-x-hidden relative',
        className
      )}
    >
      {/* Full Width Top Image Section */}
      <motion.div 
        className="relative w-full flex-shrink-0"
        initial="hidden"
        animate="visible"
        variants={imageVariants}
        style={{ height: '55vh', minHeight: '300px' }}
      >
        <img
          src={imageUrl}
          alt="Welcome"
          className="w-full h-full object-cover"
        />
        {/* Bottom fade to black */}
        <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-black via-black/90 to-transparent" />
      </motion.div>

      {/* Content Section */}
      <motion.div
        className="flex flex-col items-center justify-between flex-1 w-full px-6 sm:px-8 pb-8 pt-6"
        initial="hidden"
        animate="visible"
        variants={containerVariants}
      >
        <div className="flex-1 flex flex-col justify-center items-center space-y-5 text-center">
          {/* Title with gradient on X-Stream */}
          <motion.div
            className="space-y-2"
            variants={itemVariants}
          >
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white leading-tight drop-shadow-lg">
              Welcome To
            </h1>
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight leading-tight gradient-text drop-shadow-lg"
                style={{ fontFamily: "'Dancing Script', 'Brush Script MT', cursive" }}>
              X-Stream
            </h1>
          </motion.div>

          {/* Description */}
          <motion.p
            className="text-sm sm:text-base text-gray-300 leading-relaxed max-w-md px-2 drop-shadow-md"
            variants={itemVariants}
          >
            {description}
          </motion.p>
        </div>

        {/* Actions Section */}
        <div className="w-full space-y-4 mt-auto pt-4">
          {/* Primary Button with Liquid Glass - Visible with more opacity */}
          <motion.div variants={itemVariants} className="w-full">
            <GlassSurface
              width="100%"
              height={56}
              borderRadius={28}
              brightness={60}
              opacity={0.98}
              blur={20}
              backgroundOpacity={0.15}
              saturation={1.3}
              displace={0.5}
              distortionScale={-180}
              className="cursor-pointer transition-all duration-200 active:scale-[0.98] hover:scale-[1.02]"
              onClick={onButtonClick}
            >
              <div className="w-full h-full flex items-center justify-center">
                <span className="text-base sm:text-lg font-semibold text-white drop-shadow-lg">
                  {buttonText}
                </span>
              </div>
            </GlassSurface>
          </motion.div>

          {/* Secondary Action Text */}
          {secondaryActionText && onSecondaryActionClick && (
            <motion.div variants={itemVariants} className="text-center pb-2">
              <p className="text-xs sm:text-sm text-gray-400">
                {secondaryActionText}
                <button
                  onClick={onSecondaryActionClick}
                  className="text-white font-semibold hover:underline transition-colors duration-200 ml-1"
                >
                  Login Now
                </button>
              </p>
            </motion.div>
          )}
        </div>
      </motion.div>
    </div>
  );
};
