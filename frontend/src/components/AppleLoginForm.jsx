import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { IoMail, IoLockClosed } from "react-icons/io5";
import { HiEye, HiEyeOff } from "react-icons/hi";


import GlassSurface from "./GlassSurface";
import "./KoiFish.css";

export default function AppleLoginForm({ onLogin, isLoading, error, isDesktop = false, onLoginSuccess, onLoginFailure }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isVisible, setIsVisible] = useState(false);
  const [isFormFilled, setIsFormFilled] = useState(false);

  const [showBottomNotification, setShowBottomNotification] = useState(false);
  const [notificationType, setNotificationType] = useState(""); // success, error

  const toggleVisibility = () => setIsVisible(!isVisible);

  // Track if form is filled
  useEffect(() => {
    setIsFormFilled(email.trim() !== "" && password.trim() !== "");
  }, [email, password]);

  // Handle auth state animations
  useEffect(() => {
    if (error) {
      setNotificationType("error");
      setShowBottomNotification(true);
      
      // Hide bottom notification after 2 seconds
      const notifTimer = setTimeout(() => {
        setShowBottomNotification(false);
      }, 2000);
      
      // Reset auth state after notification is gone
      const stateTimer = setTimeout(() => {
        setNotificationType("");
      }, 2500);
      
      onLoginFailure?.();
      
      return () => {
        clearTimeout(notifTimer);
        clearTimeout(stateTimer);
      };
    }
  }, [error, onLoginFailure]);

  // Track loading state to detect successful login
  const prevLoadingRef = useRef(isLoading);
  useEffect(() => {
    if (prevLoadingRef.current && !isLoading && !error) {
      // Login succeeded - trigger success animation
      setNotificationType("success");
      setShowBottomNotification(true);
      
      // Hide bottom notification after 1.5 seconds
      const notifTimer = setTimeout(() => {
        setShowBottomNotification(false);
      }, 1500);
      
      // Call onLoginSuccess after notification is gone
      const successTimer = setTimeout(() => {
        onLoginSuccess?.();
        setNotificationType("");
      }, 2000);
      
      return () => {
        clearTimeout(notifTimer);
        clearTimeout(successTimer);
      };
    }
    prevLoadingRef.current = isLoading;
  }, [isLoading, error, onLoginSuccess]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onLogin(email, password);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
        delayChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 100,
        damping: 15,
      },
    },
  };

  return (
    <motion.div
      className={`flex flex-col h-full w-full bg-transparent overflow-y-auto relative ${!isDesktop ? 'bg-gradient-to-br from-gray-900 via-black to-gray-900' : ''}`}
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      {/* Animated Koi Fish Background */}
      <div className="koi-container">
        <div className="fish">
          <div className="koiCoil"></div>
          <div className="koiCoil"></div>
          <div className="koiCoil"></div>
          <div className="koiCoil"></div>
          <div className="koiCoil"></div>
          <div className="koiCoil"></div>
          <div className="koiCoil"></div>
          <div className="koiCoil"></div>
          <div className="koiCoil"></div>
          <div className="koiCoil"></div>
          <div className="koiCoil"></div>
          <div className="koiCoil"></div>
          <div className="koiCoil"></div>
          <div className="koiCoil"></div>
          <div className="koiCoil"></div>
        </div>
        <div className="fish">
          <div className="koiCoil"></div>
          <div className="koiCoil"></div>
          <div className="koiCoil"></div>
          <div className="koiCoil"></div>
          <div className="koiCoil"></div>
          <div className="koiCoil"></div>
          <div className="koiCoil"></div>
          <div className="koiCoil"></div>
          <div className="koiCoil"></div>
          <div className="koiCoil"></div>
          <div className="koiCoil"></div>
          <div className="koiCoil"></div>
          <div className="koiCoil"></div>
          <div className="koiCoil"></div>
          <div className="koiCoil"></div>
        </div>
        <div className="seaLevel"></div>
      </div>

      {/* Content */}
      <div className="relative z-10 flex flex-col h-full">
        {/* Header - Only show logo on desktop */}
        {isDesktop ? (
          <motion.div 
            className="flex flex-col items-center pt-8 pb-6 px-6"
            variants={itemVariants}
          >
            <h1 className="text-4xl font-bold text-white mb-2 drop-shadow-sm">
              Welcome Back
            </h1>
            <p className="text-sm text-white/70 text-center">
              Sign in to access your exclusive content
            </p>
          </motion.div>
        ) : (
          <motion.div 
            className="flex flex-col items-center justify-center flex-1 px-6 pb-8"
            variants={itemVariants}
          >
            <h1 className="text-4xl font-bold text-white mb-3 drop-shadow-md">
              Welcome Back
            </h1>
            <p className="text-sm text-white/70 text-center font-medium">
              Sign in to access your exclusive content
            </p>
          </motion.div>
        )}

        {/* Error Message */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              className="mx-6 mb-4"
            >
              <div className="bg-red-500/10 backdrop-blur-xl border border-red-500/30 rounded-2xl px-4 py-3 shadow-lg">
                <p className="text-sm text-red-400 text-center font-medium">{error}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Form */}
        <form 
          className={`flex flex-col px-6 space-y-5 pb-8 ${!isDesktop ? 'flex-1' : ''}`}
          onSubmit={handleSubmit}
        >
          {/* Email Input */}
          <motion.div variants={itemVariants}>
            <label className={`block text-xs sm:text-sm font-semibold mb-2 ml-1 ${isDesktop ? 'text-white/70' : 'text-white/80'}`}>
              Email Address
            </label>
            <GlassSurface
              width="100%"
              height={54}
              borderRadius={27}
              brightness={isDesktop ? 20 : 45}
              opacity={isDesktop ? 0.98 : 0.95}
              blur={isDesktop ? 25 : 16}
              backgroundOpacity={isDesktop ? 0.02 : 0}
              saturation={1.5}
              displace={isDesktop ? 0.1 : 0.4}
              distortionScale={-200}
              className="group hover:scale-[1.01] transition-transform duration-200"
            >
              <div className="relative w-full h-full flex items-center">
                <div className="absolute left-4 text-cyan-400/70 group-hover:text-cyan-400 transition-colors">
                  <IoMail className="text-lg sm:text-xl" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="you@example.com"
                  autoComplete="email"
                  spellCheck={false}
                  className="w-full h-full bg-transparent border-none outline-none pl-12 pr-4 text-white placeholder-gray-400 text-sm sm:text-base"
                  style={{ 
                    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', sans-serif",
                    WebkitTextFillColor: 'white',
                    WebkitBoxShadow: '0 0 0 1000px transparent inset',
                    transition: 'background-color 5000s ease-in-out 0s'
                  }}
                />
              </div>
            </GlassSurface>
          </motion.div>

          {/* Password Input */}
          <motion.div variants={itemVariants}>
            <label className={`block text-xs sm:text-sm font-semibold mb-2 ml-1 ${isDesktop ? 'text-white/70' : 'text-white/80'}`}>
              Password
            </label>
            <GlassSurface
              width="100%"
              height={54}
              borderRadius={27}
              brightness={isDesktop ? 20 : 45}
              opacity={isDesktop ? 0.98 : 0.95}
              blur={isDesktop ? 25 : 16}
              backgroundOpacity={isDesktop ? 0.02 : 0}
              saturation={1.5}
              displace={isDesktop ? 0.1 : 0.4}
              distortionScale={-200}
              className="group hover:scale-[1.01] transition-transform duration-200"
            >
              <div className="relative w-full h-full flex items-center">
                <div className="absolute left-4 text-cyan-400/70 group-hover:text-cyan-400 transition-colors">
                  <IoLockClosed className="text-lg sm:text-xl" />
                </div>
                <input
                  type={isVisible ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  spellCheck={false}
                  className="w-full h-full bg-transparent border-none outline-none pl-12 pr-12 text-white placeholder-gray-400 text-sm sm:text-base"
                  style={{ 
                    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', sans-serif",
                    WebkitTextFillColor: 'white',
                    WebkitBoxShadow: '0 0 0 1000px transparent inset',
                    transition: 'background-color 5000s ease-in-out 0s'
                  }}
                />
                <button
                  type="button"
                  onClick={toggleVisibility}
                  className="absolute right-4 text-gray-500 hover:text-cyan-400 transition-colors"
                >
                  {isVisible ? (
                    <HiEye className="text-xl sm:text-2xl" />
                  ) : (
                    <HiEyeOff className="text-xl sm:text-2xl" />
                  )}
                </button>
              </div>
            </GlassSurface>
          </motion.div>

          {/* Sign In Button */}
          <motion.div variants={itemVariants} className="pt-2">
            <GlassSurface
              width="100%"
              height={54}
              borderRadius={27}
              brightness={isFormFilled ? (isDesktop ? 100 : 100) : 75}
              opacity={0.98}
              blur={24}
              backgroundOpacity={isFormFilled ? (isDesktop ? 0.90 : 0.90) : 0.25}
              saturation={1.4}
              displace={0.6}
              distortionScale={-180}
              className={`cursor-pointer transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] ${isFormFilled ? 'shadow-[0_0_30px_rgba(255,255,255,0.3)]' : ''}`}
              style={isFormFilled ? { background: 'rgba(255,255,255,0.96)', colorScheme: 'light' } : undefined}
            >
              <button
                type="submit"
                disabled={isLoading || !isFormFilled}
                className={`w-full h-full bg-transparent border-none flex items-center justify-center font-semibold text-base sm:text-lg disabled:opacity-50 disabled:cursor-not-allowed relative overflow-hidden transition-all duration-300 ${isFormFilled ? 'text-black' : (isDesktop ? 'text-gray-500' : 'text-white/60')}`}
              >
                {isLoading ? (
                  <div className="flex items-center space-x-2 relative z-10">
                    <svg
                      className="animate-spin h-5 w-5"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                    <span>Signing In...</span>
                  </div>
                ) : (
                  <span>Sign In</span>
                )}
              </button>
            </GlassSurface>
          </motion.div>

          {/* Info Text */}
          <motion.div variants={itemVariants} className="pt-2">
            <p className={`text-xs text-center leading-relaxed px-4 ${isDesktop ? 'text-gray-500' : 'text-white/50'}`}>
              Invitation-only access. Login credentials are provided to invited members.
            </p>
          </motion.div>
        </form>
      </div>

      {/* Full-screen Apple-style authentication transition */}
      {typeof document !== "undefined" && createPortal(
        <AnimatePresence>
          {showBottomNotification && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/55 px-6 backdrop-blur-xl"
            >
              <motion.div
              initial={{ scale: 0.72, y: 24, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.85, y: 12, opacity: 0 }}
              transition={{ type: "spring", stiffness: 380, damping: 24 }}
              className="w-full max-w-sm rounded-[32px] border border-white/15 bg-white/[0.08] p-8 text-center shadow-[0_24px_90px_rgba(0,0,0,0.45)] backdrop-blur-2xl"
            >
              <motion.div
                initial={{ scale: 0, rotate: -18 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 420, damping: 20, delay: 0.08 }}
                className={`mx-auto flex h-28 w-28 items-center justify-center rounded-full shadow-2xl ${
                  notificationType === "success"
                    ? "bg-green-500 shadow-green-500/40"
                    : "bg-red-500 shadow-red-500/40"
                }`}
              >
                <svg className="h-16 w-16 text-white" viewBox="0 0 24 24" fill="none">
                  {notificationType === "success" ? (
                    <motion.path
                      d="M5 13l4 4L19 7"
                      stroke="currentColor"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.45, delay: 0.22, ease: "easeOut" }}
                    />
                  ) : (
                    <motion.path
                      d="M6 6l12 12M18 6L6 18"
                      stroke="currentColor"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.35, delay: 0.22, ease: "easeOut" }}
                    />
                  )}
                </svg>
              </motion.div>

              <motion.h3
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.28 }}
                className="mt-6 text-2xl font-semibold text-white"
              >
                {notificationType === "success" ? "Welcome back" : "Sign in failed"}
              </motion.h3>
              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.36 }}
                className="mt-2 text-sm leading-relaxed text-white/65"
              >
                {notificationType === "success"
                  ? "You are signed in successfully"
                  : (error || "Please check your email and password")}
              </motion.p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>,
      document.body
    )}

  </motion.div>
  );
}
