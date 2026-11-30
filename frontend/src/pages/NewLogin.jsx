import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase";
import { useAuth } from "../context/AuthContext";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { WelcomeScreen } from "../components/ui/onboarding-welcome-screen";
import AppleLoginForm from "../components/AppleLoginForm";

export default function NewLogin() {
  const SITEKEY = import.meta.env.VITE_SITEKEY;
  const WORKERURL = import.meta.env.VITE_WORKERURL;

  const [showLoginForm, setShowLoginForm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [captchaToken, setCaptchaToken] = useState("");
  const navigate = useNavigate();
  const { setIsAuthenticated, loading } = useAuth();

  useEffect(() => {
    if (showLoginForm) {
      const initTurnstile = () => {
        if (window.turnstile) {
          window.turnstile.render(document.getElementById("turnstile"), {
            sitekey: SITEKEY,
            callback: (token) => setCaptchaToken(token),
          });
        }
      };

      setTimeout(initTurnstile, 1000);
    }
  }, [showLoginForm, SITEKEY]);

  const handleGetStarted = () => {
    setShowLoginForm(true);
  };

  const handleLogin = async (email, password) => {
    setError("");
    setIsLoading(true);

    if (!captchaToken) {
      toast.error("Please complete the CAPTCHA.");
      setIsLoading(false);
      return;
    }

    try {
      const response = await axios.post(
        WORKERURL,
        {
          email,
          password,
          captchaToken,
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.data.message.includes("successful")) {
        toast.error(response.data.message);
        setError(response.data.message);
        setIsLoading(false);
        return;
      }

      await signInWithEmailAndPassword(auth, email, password);
      setIsAuthenticated(true);
      navigate("/", { replace: true });
      toast.success("User logged in successfully");
    } catch (error) {
      setError(error.message);
      toast.error(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-white">
        <div className="animate-spin h-12 w-12 border-4 border-black border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="relative h-screen w-full overflow-hidden bg-white">
      <ToastContainer 
        position="top-center"
        autoClose={3000}
        hideProgressBar={false}
        closeOnClick
        pauseOnHover
        draggable
        style={{ fontSize: "0.875rem" }}
      />
      
      {/* Mobile optimized container */}
      <div className="h-full w-full max-w-md mx-auto relative">
        {!showLoginForm ? (
          <WelcomeScreen
            imageUrl="https://images.unsplash.com/photo-1574375927938-d5a98e8ffe85?q=80&w=1469&auto=format&fit=crop"
            title={
              <>
                Welcome to <span className="text-blue-600">X-Stream</span>
              </>
            }
            description="Your premium streaming experience awaits. Access exclusive content curated just for you."
            buttonText="Get Started"
            onButtonClick={handleGetStarted}
            secondaryActionText={
              <>
                Access by invitation only
              </>
            }
            className="animate-fade-in"
          />
        ) : (
          <div className="h-full animate-slide-in">
            <AppleLoginForm 
              onLogin={handleLogin}
              isLoading={isLoading}
              error={error}
            />
            {/* Hidden Turnstile CAPTCHA */}
            <div id="turnstile" className="hidden" />
          </div>
        )}
      </div>
    </div>
  );
}
