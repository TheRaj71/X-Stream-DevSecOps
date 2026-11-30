import { useState } from "react";
import { Input } from "@nextui-org/input";
import { Button } from "@nextui-org/button";
import { Card, CardBody } from "@nextui-org/card";
import { IoEye, IoEyeOff } from "react-icons/io5";

export default function LoginCard({ onLogin, isLoading, error }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isVisible, setIsVisible] = useState(false);
  const [isFormFocused, setIsFormFocused] = useState(false);

  const toggleVisibility = () => setIsVisible(!isVisible);

  const handleSubmit = (e) => {
    e.preventDefault();
    onLogin(email, password);
  };

  return (
    <div 
      className={`animate-fade-in-up-delay transition-all duration-500 ${
        isFormFocused ? 'transform scale-105' : ''
      }`}
      onFocusCapture={() => setIsFormFocused(true)}
      onBlurCapture={() => setIsFormFocused(false)}
    >
      <Card className={`max-w-full w-[380px] backdrop-blur-xl border border-white/20 shadow-2xl transition-all duration-500 ${
        isFormFocused 
          ? 'bg-white/30 border-white/40 shadow-3xl' 
          : 'bg-white/5 border-white/10'
      }`}>
        <CardBody className="overflow-hidden p-8">
          <h1 className="text-3xl font-bold text-center mb-8 text-white drop-shadow-lg animate-text-shimmer bg-gradient-to-r from-white via-cyan-200 to-white bg-clip-text text-transparent bg-[length:200%_100%]">
            Login to X-Stream
          </h1>
          
          {error && (
            <div className="mb-6 p-3 bg-red-500/20 border border-red-500/40 rounded-lg backdrop-blur-md animate-shake">
              <p className="text-red-200 text-sm text-center font-medium">{error}</p>
            </div>
          )}
          
          <form className="flex flex-col gap-6" onSubmit={handleSubmit}>
            <div className="animate-fade-in-left">
              <Input
                isRequired
                label="Email"
                placeholder="Enter your email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                classNames={{
                  base: "max-w-full",
                  input: "text-white placeholder:text-white/60",
                  inputWrapper: "bg-white/5 backdrop-blur-md border border-white/10 hover:border-white/30 focus-within:bg-white/25 focus-within:border-cyan-400/60 transition-all duration-300",
                  label: "text-white/80"
                }}
              />
            </div>
            
            <div className="animate-fade-in-right">
              <Input
                isRequired
                label="Password"
                placeholder="Enter your password"
                value={password}
                endContent={
                  <button
                    className="focus:outline-none transition-all duration-200 hover:scale-110"
                    type="button"
                    onClick={toggleVisibility}
                    aria-label="toggle password visibility"
                  >
                    {isVisible ? (
                      <IoEye className="text-2xl text-white/60 hover:text-white/80 transition-colors" />
                    ) : (
                      <IoEyeOff className="text-2xl text-white/60 hover:text-white/80 transition-colors" />
                    )}
                  </button>
                }
                type={isVisible ? "text" : "password"}
                onChange={(e) => setPassword(e.target.value)}
                classNames={{
                  base: "max-w-full",
                  input: "text-white placeholder:text-white/60",
                  inputWrapper: "bg-white/5 backdrop-blur-md border border-white/10 hover:border-white/30 focus-within:bg-white/25 focus-within:border-cyan-400/60 transition-all duration-300",
                  label: "text-white/80"
                }}
              />
            </div>
            
            <div className="animate-fade-in-up mt-2">
              <Button
                fullWidth
                type="submit"
                isLoading={isLoading}
                className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-semibold py-3 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
                spinner={
                  <svg
                    className="animate-spin h-5 w-5 text-current"
                    fill="none"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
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
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      fill="currentColor"
                    />
                  </svg>
                }
              >
                {isLoading ? 'Signing In...' : 'Sign In'}
              </Button>
            </div>
          </form>
          
          <p className="text-center text-small mt-6 text-white/70 animate-fade-in">
            Contact admin for subscription access
          </p>
        </CardBody>
      </Card>
    </div>
  );
}
