import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useAppwriteAuth } from "../context/AppwriteAuthContext";
import { WelcomeScreen } from "../components/ui/onboarding-welcome-screen";
import AppleLoginForm from "../components/AppleLoginForm";
import GlassSurface from "../components/GlassSurface";
import Droplets from "../components/canvasui/Droplets";

export default function AppwriteLogin() {
  const SITEKEY = import.meta.env.VITE_SITEKEY;

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [showLoginForm, setShowLoginForm] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [captchaToken, setCaptchaToken] = useState("");
  
  const navigate = useNavigate();
  const { login, loading, finishLogin } = useAppwriteAuth();

  // Detect mobile vs desktop
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    if ((showLoginForm || !isMobile) && SITEKEY) {
      const initTurnstile = () => {
        const container = document.getElementById("turnstile");
        if (window.turnstile && container) {
          window.turnstile.render(container, {
            sitekey: SITEKEY,
            callback: (token) => setCaptchaToken(token),
          });
        }
      };

      const timer = setTimeout(initTurnstile, 1000);
      return () => clearTimeout(timer);
    }
  }, [showLoginForm, isMobile, SITEKEY]);

  const handleGetStarted = () => {
    setShowLoginForm(true);
  };

  const handleLogin = async (email, password) => {
    setIsLoading(true);
    setError("");

    const result = await login(email, password);
    
    setIsLoading(false);
    
    if (result.success) {
      // Success - animation will play, then handleLoginSuccess will be called
    } else {
      // Set error to trigger error animation
      setError(result.error || "Invalid email or password. Please try again.");
      // Clear error after animation finishes
      setTimeout(() => setError(""), 3500);
    }
  };

  const handleLoginSuccess = async () => {
    // Called after success animation completes
    // Now finish login and set user state
    await finishLogin();
    // ProtectedRoute will automatically redirect to home
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-black">
        <div className="animate-spin h-12 w-12 border-4 border-white border-t-transparent rounded-full" />
      </div>
    );
  }

  // Desktop Layout - Video Left (70%) + Form Right (30%)
  if (!isMobile) {
    return (
      <div className="relative h-screen w-full overflow-hidden bg-black flex">
        <ToastContainer 
          position="top-center"
          autoClose={3000}
          hideProgressBar={false}
          closeOnClick
          pauseOnHover
          draggable
          theme="dark"
          style={{ fontSize: "0.875rem" }}
        />
        
        {/* Left Side - Video Background (65%) */}
        <Droplets
          className="relative w-[65%] h-full bg-black"
          intensity={0.275}
          speed={1}
          scale={0.9}
          dropWidth={0.6}
          dropLength={0.7}
          refraction={0.35}
          blur={0.4}
          vignette={0.15}
          fallSpeed={1}
          wiggle={1}
          staticDrops={0.125}
          interactionRadius={0.3}
          interactionStrength={0.6}
          interactionDistortion={3}
          tintStrength={0}
        >
          <video
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            className="absolute inset-0 w-full h-full object-cover"
          >
            <source src="https://videos.pexels.com/video-files/4787381/4787381-uhd_2560_1440_30fps.mp4" type="video/mp4" />
            Your browser does not support the video tag.
          </video>
          <div className="absolute inset-y-0 right-0 w-80 bg-gradient-to-l from-black via-black/80 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-br from-black/40 via-transparent to-black/30" />
        </Droplets>

        {/* Right Side - Login Form (35%) - Pure Black Apple TV Aesthetic */}
        <div className="w-[35%] h-full flex items-center justify-center p-8 bg-black">
          <div className="w-full max-w-lg">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-cyan-500/5 via-transparent to-blue-500/3 rounded-3xl blur-3xl" />
            
            <GlassSurface
              width="100%"
              height="auto"
              borderRadius={32}
              brightness={5}
              opacity={0.98}
              blur={40}
              backgroundOpacity={0.02}
              saturation={1.5}
              displace={0.1}
              distortionScale={-240}
              className="relative z-10 border border-white/3 shadow-[0_0_40px_rgba(6,182,212,0.03),0_40px_80px_-16px_rgba(0,0,0,0.8)]"
            >
              <div className="p-10">
                <AppleLoginForm 
                  onLogin={handleLogin}
                  isLoading={isLoading}
                  error={error}
                  isDesktop={true}
                  onLoginSuccess={handleLoginSuccess}
                  onLoginFailure={() => {}}
                />
              </div>
            </GlassSurface>
            <div id="turnstile" className="hidden mt-4" />
          </div>
        </div>
      </div>
    );
  }

  // Mobile Layout - Same as before
  return (
    <div className="relative h-screen w-full overflow-hidden bg-black">
      <ToastContainer 
        position="top-center"
        autoClose={3000}
        hideProgressBar={false}
        closeOnClick
        pauseOnHover
        draggable
        theme="dark"
        style={{ fontSize: "0.875rem" }}
      />
      
      <div className="h-full w-full max-w-md mx-auto relative">
        {!showLoginForm ? (
          <WelcomeScreen
            imageUrl="https://images.pexels.com/photos/3225528/pexels-photo-3225528.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2"
            description="Your premium streaming experience awaits. Access exclusive content curated just for you."
            buttonText="Let's get started"
            onButtonClick={handleGetStarted}
            className="animate-fade-in"
          />
        ) : (
          <div className="h-full animate-slide-in">
            <AppleLoginForm 
              onLogin={handleLogin}
              isLoading={isLoading}
              error={error}
              isDesktop={false}
              onLoginSuccess={handleLoginSuccess}
              onLoginFailure={() => {}}
            />
            <div id="turnstile" className="hidden" />
          </div>
        )}
      </div>
    </div>
  );
}
