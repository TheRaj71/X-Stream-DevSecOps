import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { LazyLoadImage } from "react-lazy-load-image-component";
import "react-lazy-load-image-component/src/effects/black-and-white.css";

import { FiSearch, FiX, FiLoader, FiMic } from "react-icons/fi";
import { BiStar } from "react-icons/bi";
import { isTVDeviceCached } from "../utils/deviceDetection";
import posterPlaceholder from "../assets/images/poster-placeholder.png";
import { SiriWave, VoiceOrb } from "./ui/siri-wave";
import { dedupeMediaItems, getMediaItemKey } from "../utils/mediaItems";

export default function SpotlightSearch({ isOpen, onClose }) {
  const isTV = isTVDeviceCached();
  const BASE = import.meta.env.VITE_BASE_URL;
  const navigate = useNavigate();

  const [query, setQuery] = useState("");
  const [debouncedVal, setDebouncedVal] = useState("");
  const [searchResult, setSearchResult] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [isVoiceSupported, setIsVoiceSupported] = useState(false);
  const [isVoiceOpen, setIsVoiceOpen] = useState(false);
  const [voiceVisual, setVoiceVisual] = useState("siri");

  const [voiceTranscript, setVoiceTranscript] = useState("");
  const [voiceError, setVoiceError] = useState("");

  const searchInputRef = useRef(null);
  const resultsRef = useRef([]);
  const recognitionRef = useRef(null);
  const voiceCloseTimerRef = useRef(null);
  const voiceOutcomeRef = useRef({ transcript: "", error: "" });

  useEffect(() => {
    if (typeof window === "undefined") return;
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    setIsVoiceSupported(Boolean(SpeechRecognition));
  }, []);

  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      const id = setTimeout(() => {
        searchInputRef.current.focus();
      }, 0); // Instant focus
      return () => clearTimeout(id);
    }
  }, [isOpen]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedVal(query);
    }, 150); // Keep debounce for API calls
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    if (debouncedVal.trim()) {
      setIsLoading(true);
      setSelectedIndex(-1);

      const controller = new AbortController();
      fetch(
        `${BASE}/api/search/?query=${encodeURIComponent(debouncedVal)}&page=1`,
        { signal: controller.signal },
      )
        .then((response) => response.json())
        .then((data) => {
          setSearchResult(dedupeMediaItems(data.results));
          setIsLoading(false);
        })
        .catch((error) => {
          if (error.name !== "AbortError") {
            console.error("Search error:", error);
            setSearchResult([]);
            setIsLoading(false);
          }
        });

      return () => controller.abort();
    } else {
      setSearchResult([]);
      setIsLoading(false);
    }
  }, [debouncedVal, BASE]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!isOpen) return;

      if (isVoiceOpen && e.key === "Escape") {
        e.preventDefault();
        closeVoiceSearch();
        return;
      }
      
      // Cmd+K (Mac) or Ctrl+K (Windows/Linux) to close
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        handleClose();
        return;
      }
      
      switch (e.key) {
        case "Escape":
          handleClose();
          break;
        case "ArrowDown":
          e.preventDefault();
          setSelectedIndex((prev) =>
            prev < searchResult.length - 1 ? prev + 1 : prev,
          );
          break;
        case "ArrowUp":
          e.preventDefault();
          setSelectedIndex((prev) => (prev > -1 ? prev - 1 : -1));
          break;
        case "Enter":
          e.preventDefault();
          if (selectedIndex >= 0 && searchResult[selectedIndex]) {
            const result = searchResult[selectedIndex];
            const path =
              result.media_type === "movie"
                ? `/mov/${result.tmdb_id}`
                : `/ser/${result.tmdb_id}`;
            handleClose();
            navigate(path);
          }
          break;
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isVoiceOpen, selectedIndex, searchResult]);

  useEffect(() => {
    if (selectedIndex >= 0 && resultsRef.current[selectedIndex]) {
      resultsRef.current[selectedIndex].scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }
  }, [selectedIndex]);

  useEffect(() => {
    if (!isOpen) {
      closeVoiceSearch();
    }

    return () => {
      closeVoiceSearch();
    };
  }, [isOpen]);

  const closeVoiceSearch = () => {
    if (voiceCloseTimerRef.current) {
      clearTimeout(voiceCloseTimerRef.current);
      voiceCloseTimerRef.current = null;
    }

    if (recognitionRef.current) {
      recognitionRef.current.onresult = null;
      recognitionRef.current.onerror = null;
      recognitionRef.current.onend = null;
      try {
        recognitionRef.current.stop();
      } catch {
        // Recognition may already be stopped by the browser.
      }
      recognitionRef.current = null;
    }

    setIsVoiceOpen(false);
    setVoiceTranscript("");
    setVoiceError("");
    voiceOutcomeRef.current = { transcript: "", error: "" };
    if (searchInputRef.current && isOpen) searchInputRef.current.focus();
  };

  const startVoiceSearch = async () => {
    if (!isVoiceSupported || typeof window === "undefined") return;

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    closeVoiceSearch();

    // Pick independently for every voice session. Do not derive this from
    // the previous visual, so the result is not an alternating toggle.
    const randomSeed = new Uint32Array(1);
    if (window.crypto?.getRandomValues) {
      window.crypto.getRandomValues(randomSeed);
    } else {
      randomSeed[0] = Math.floor(Math.random() * 0xffffffff);
    }
    setVoiceVisual(randomSeed[0] / 0x100000000 < 0.5 ? "siri" : "orb");
    setVoiceTranscript("");
    setVoiceError("");
    voiceOutcomeRef.current = { transcript: "", error: "" };
    setIsVoiceOpen(true);

    // SpeechRecognition does not consistently trigger Android Chrome's
    // microphone prompt by itself. Request the mic explicitly while this
    // function is still running from the user's tap.
    if (!window.isSecureContext) {
      const message =
        "Microphone needs HTTPS. Open this site using an https:// URL, then try again.";
      setVoiceError(message);
      voiceOutcomeRef.current.error = message;
      return;
    }

    if (window.top !== window.self) {
      const message =
        "Microphone is blocked in this embedded page. Open the site directly in Chrome.";
      setVoiceError(message);
      voiceOutcomeRef.current.error = message;
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      const message = "This browser cannot access the microphone";
      setVoiceError(message);
      voiceOutcomeRef.current.error = message;
      return;
    }

    let microphoneStream;
    try {
      microphoneStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      microphoneStream.getTracks().forEach((track) => {
        track.stop();
      });
    } catch (error) {
      const messages = {
        NotAllowedError:
          "Chrome has blocked this site's microphone. Tap ⋮ → Settings → Site settings → Microphone, allow this site, then reload.",
        PermissionDeniedError:
          "Chrome has blocked this site's microphone. Tap ⋮ → Settings → Site settings → Microphone, allow this site, then reload.",
        NotFoundError: "No microphone found on this device",
        NotReadableError: "The microphone is already in use",
        SecurityError: "Microphone needs HTTPS. Open this site using an https:// URL.",
      };
      const message = messages[error.name] || "Could not access the microphone";
      setVoiceError(message);
      voiceOutcomeRef.current.error = message;
      return;
    }

    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;
    recognition.lang = navigator.language || "en-US";
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      let interimTranscript = "";
      let finalTranscript = "";

      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const transcript = event.results[index][0]?.transcript || "";
        if (event.results[index].isFinal) {
          finalTranscript += transcript;
        } else {
          interimTranscript += transcript;
        }
      }

      const spokenText = (finalTranscript || interimTranscript).trim();
      setVoiceTranscript(spokenText);
      voiceOutcomeRef.current.transcript = spokenText;

      if (finalTranscript.trim()) {
        const finalText = finalTranscript.trim();
        setQuery(finalText);
        setSelectedIndex(-1);
        voiceCloseTimerRef.current = setTimeout(() => {
          closeVoiceSearch();
        }, 650);
      }
    };

    recognition.onerror = (event) => {
      console.warn("[VoiceSearch] SpeechRecognition error:", event.error);

      const messages = {
        "not-allowed": "Microphone permission is blocked",
        "service-not-allowed": "Microphone permission is blocked",
        "no-speech": "Didn't catch that — tap the mic to try again",
        "audio-capture": "No microphone found on this device",
        network: "Network error — check your connection",
      };
      const message = messages[event.error] || "Could not hear that clearly";
      setVoiceError(message);
      voiceOutcomeRef.current.error = message;
      // Do not close the voice screen here. Android Chrome frequently emits
      // an error while starting its speech service; closing immediately made
      // the wave turn into dots and disappear before the user could retry.
    };

    recognition.onend = () => {
      // Keep the screen open. `onend` also fires for Android's transient
      // recognition failures, and the user needs to see the actual message.
    };

    try {
      recognition.start();
    } catch {
      const message = "Voice search is already active — tap retry";
      setVoiceError(message);
      voiceOutcomeRef.current.error = message;
    }
  };

  const handleClose = () => {
    closeVoiceSearch();
    setQuery("");
    setDebouncedVal("");
    setSearchResult([]);
    setSelectedIndex(-1);
    onClose();
  };

  const handleClear = () => {
    setQuery("");
    setDebouncedVal("");
    setSearchResult([]);
    setSelectedIndex(-1);
    if (searchInputRef.current) searchInputRef.current.focus();
  };

  return (
    <AnimatePresence mode="wait">
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ 
            duration: 0,  // Instant!
            ease: [0.32, 0.72, 0, 1]
          }}
          className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[10vh]"
          style={{
            background: "rgba(7,11,20,0.45)",
            backdropFilter: "blur(28px) saturate(180%)",
            WebkitBackdropFilter: "blur(28px) saturate(180%)",
          }}
          onClick={handleClose}
        >
          <motion.div
            initial={{ opacity: 0, y: -30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -15, scale: 0.97 }}
            transition={
              isTV
                ? { duration: 0 }
                : { 
                    duration: 0,  // Instant!
                    ease: [0.32, 0.72, 0, 1],
                  }
            }
            className={`w-full max-w-[640px] ${isTV ? "tv-optimized" : ""}`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Main panel — frosted liquid glass */}
            <div
              className="rounded-[22px] overflow-hidden"
              style={{
                background: "rgba(255,255,255,0.08)",
                backdropFilter: "blur(40px) saturate(180%)",
                WebkitBackdropFilter: "blur(40px) saturate(180%)",
                border: "1px solid rgba(255,255,255,0.14)",
                boxShadow:
                  "0 24px 80px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.25), inset 0 0 0 1px rgba(255,255,255,0.05)",
              }}
            >
              {/* Input row */}
              <div
                className="flex items-center gap-3.5 px-5 py-4 md:px-7 md:py-5"
                style={{ borderBottom: "1px solid rgba(255,255,255,0.08)" }}
              >
                <FiSearch
                  className="text-[18px] md:text-[19px] flex-shrink-0"
                  style={{ color: "rgba(255,255,255,0.7)" }}
                />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search movies, shows..."
                  className="flex-1 bg-transparent outline-none text-[17px] md:text-[19px] text-white placeholder:text-white/35 font-normal min-w-0 tracking-[-0.01em]"
                />
                {isVoiceSupported && (
                  <motion.button
                    type="button"
                    onClick={() => startVoiceSearch()}
                    whileTap={{ scale: 0.92 }}
                    aria-label="Voice search"
                    className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full text-white/60 transition-all duration-150 hover:text-white"
                    style={{
                      background: "rgba(255,255,255,0.07)",
                      boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.08)",
                    }}
                  >
                    <FiMic className="text-[16px]" />
                  </motion.button>
                )}
                {query && (
                  <motion.button
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0, opacity: 0 }}
                    transition={{ duration: 0, ease: [0.32, 0.72, 0, 1] }}
                    type="button"
                    onClick={handleClear}
                    aria-label="Clear search"
                    className="flex-shrink-0 transition-all duration-100 hover:scale-110 active:scale-95"
                    style={{ color: "rgba(255,255,255,0.45)" }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.color = "rgba(255,255,255,0.9)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.color = "rgba(255,255,255,0.45)";
                    }}
                  >
                    <FiX className="text-[16px]" />
                  </motion.button>
                )}
              </div>

              {/* Results */}
              {(debouncedVal || isLoading) && (
                <div className="max-h-[58vh] overflow-y-auto px-2 py-2">
                  {isLoading && (
                    <motion.div 
                      className="px-5 py-10 md:px-7 text-center"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0 }}
                    >
                      <motion.div
                        animate={{ 
                          rotate: 360
                        }}
                        transition={{ 
                          duration: 1, 
                          repeat: Infinity,
                          ease: "linear"
                        }}
                      >
                        <FiLoader className="text-[28px] text-primaryBtn mx-auto mb-2" />
                      </motion.div>
                      <p className="text-[13px] text-white/40 font-medium tracking-wide">
                        Searching...
                      </p>
                    </motion.div>
                  )}

                  {!isLoading && debouncedVal && searchResult.length === 0 && (
                    <motion.div 
                      className="px-5 py-12 md:px-7 text-center"
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0, ease: [0.32, 0.72, 0, 1] }}
                    >
                      <p className="text-[15px] text-white/55 font-medium">
                        No results for{" "}
                        <span className="text-white/85">
                          &quot;{debouncedVal}&quot;
                        </span>
                      </p>
                      <p className="text-[12px] text-white/30 mt-1.5">
                        Try a different keyword
                      </p>
                    </motion.div>
                  )}

                  {!isLoading && searchResult.length > 0 && (
                    <motion.div 
                      className="flex flex-col gap-0.5"
                      initial="hidden"
                      animate="visible"
                      variants={{
                        hidden: { opacity: 0 },
                        visible: {
                          opacity: 1,
                          transition: {
                            staggerChildren: 0, // Instant stagger
                          }
                        }
                      }}
                    >
                      {searchResult.slice(0, 8).map((result, index) => {
                        const isSelected = selectedIndex === index;
                        return (
                          <motion.div
                            key={getMediaItemKey(result)}
                            variants={{
                              hidden: { opacity: 0, y: -8 },
                              visible: { 
                                opacity: 1, 
                                y: 0,
                                transition: {
                                  duration: 0, // Instant
                                  ease: [0.32, 0.72, 0, 1]
                                }
                              }
                            }}
                          >
                            <Link
                              ref={(el) => (resultsRef.current[index] = el)}
                              to={
                                result.media_type === "movie"
                                  ? `/mov/${result.tmdb_id}`
                                  : `/ser/${result.tmdb_id}`
                              }
                              onClick={handleClose}
                              className="flex items-center gap-3.5 px-3 py-2.5 rounded-[14px] transition-all duration-100"
                              style={{
                                background: isSelected
                                  ? "rgba(255,255,255,0.14)"
                                  : "transparent",
                                boxShadow: isSelected
                                  ? "inset 0 0 0 1px rgba(255,255,255,0.14)"
                                  : "none",
                              }}
                              onMouseEnter={(e) => {
                                if (!isSelected)
                                  e.currentTarget.style.background =
                                    "rgba(255,255,255,0.06)";
                              }}
                              onMouseLeave={(e) => {
                                if (!isSelected)
                                  e.currentTarget.style.background = "transparent";
                              }}
                            >
                              <div className="flex-shrink-0 w-[44px] h-[64px] rounded-[8px] overflow-hidden bg-white/[0.04]">
                                <LazyLoadImage
                                  alt={result.title}
                                  src={result.poster || posterPlaceholder}
                                  effect="black-and-white"
                                  className="w-full h-full object-cover"
                                  wrapperClassName="w-full h-full"
                                />
                              </div>

                              <div className="flex-1 min-w-0">
                                <h3 className="text-[14.5px] font-semibold text-white line-clamp-1 tracking-[-0.005em]">
                                  {result.title}
                                </h3>
                                <div className="flex items-center gap-1.5 mt-0.5 text-[11.5px] text-white/45">
                                  {result.release_year && (
                                    <span>{result.release_year}</span>
                                  )}
                                  {result.release_year && (
                                    <span className="text-white/20">·</span>
                                  )}
                                  <span>
                                    {result.media_type === "tv"
                                      ? "TV Series"
                                      : "Movie"}
                                  </span>
                                </div>
                              </div>

                              {result.rating && (
                                <div className="flex items-center gap-1 text-[12px] text-white/55 font-medium flex-shrink-0 pr-1">
                                  <BiStar
                                    className="text-[14px]"
                                    style={{ color: "#fbbf24" }}
                                  />
                                  {result.rating.toFixed(1)}
                                </div>
                              )}
                            </Link>
                          </motion.div>
                        );
                      })}

                      {searchResult.length > 8 && (
                        <motion.div
                          variants={{
                            hidden: { opacity: 0, y: -8 },
                            visible: { 
                              opacity: 1, 
                              y: 0,
                              transition: {
                                duration: 0, // Instant
                                ease: [0.32, 0.72, 0, 1]
                              }
                            }
                          }}
                        >
                          <Link
                            to={`/search/${debouncedVal}`}
                            onClick={handleClose}
                            className="mt-2 mx-1 flex items-center justify-center gap-1.5 py-2.5 rounded-[12px] text-[13px] text-white/60 hover:text-white transition-all duration-100"
                            style={{
                              background: "rgba(255,255,255,0.04)",
                              boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.06)",
                            }}
                          >
                            View all {searchResult.length} results
                            <span className="text-white/40">→</span>
                          </Link>
                        </motion.div>
                      )}
                    </motion.div>
                  )}
                </div>
              )}
            </div>

            {/* Hint bar */}
            <motion.div 
              className="flex items-center justify-center gap-4 mt-3.5 text-[11px] text-white/30 tracking-wide"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0, delay: 0, ease: [0.32, 0.72, 0, 1] }}
            >
              <span className="flex items-center gap-1.5">
                <kbd
                  className="px-1.5 py-0.5 rounded-md text-[10px] font-medium transition-all duration-100 hover:bg-white/[0.08]"
                  style={{
                    background: "rgba(255,255,255,0.06)",
                    boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.08)",
                  }}
                >
                  {navigator.platform.toLowerCase().includes('mac') ? '⌘K' : 'Ctrl+K'}
                </kbd>
                or
                <kbd
                  className="px-1.5 py-0.5 rounded-md text-[10px] font-medium transition-all duration-100 hover:bg-white/[0.08]"
                  style={{
                    background: "rgba(255,255,255,0.06)",
                    boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.08)",
                  }}
                >
                  ESC
                </kbd>
                close
              </span>
              <span className="flex items-center gap-1.5">
                <kbd
                  className="px-1.5 py-0.5 rounded-md text-[10px] font-medium transition-all duration-100 hover:bg-white/[0.08]"
                  style={{
                    background: "rgba(255,255,255,0.06)",
                    boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.08)",
                  }}
                >
                  ↑↓
                </kbd>
                navigate
              </span>
              <span className="flex items-center gap-1.5">
                <kbd
                  className="px-1.5 py-0.5 rounded-md text-[10px] font-medium transition-all duration-100 hover:bg-white/[0.08]"
                  style={{
                    background: "rgba(255,255,255,0.06)",
                    boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.08)",
                  }}
                >
                  ↵
                </kbd>
                open
              </span>
            </motion.div>
          </motion.div>

          <AnimatePresence>
            {isVoiceOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="fixed inset-0 z-[70] flex items-center justify-center overflow-hidden bg-black"
                onClick={closeVoiceSearch}
              >
                <motion.button
                  type="button"
                  aria-label="Close voice search"
                  onClick={(event) => {
                    event.stopPropagation();
                    closeVoiceSearch();
                  }}
                  className="absolute right-5 top-5 z-10 flex h-11 w-11 items-center justify-center rounded-full text-white/70 transition-colors hover:text-white md:right-8 md:top-8"
                  style={{
                    background: "rgba(255,255,255,0.08)",
                    boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.1)",
                  }}
                >
                  <FiX className="text-[19px]" />
                </motion.button>

                <motion.div
                  initial={{ y: 18, scale: 0.96 }}
                  animate={{ y: 0, scale: 1 }}
                  exit={{ y: 12, scale: 0.98 }}
                  transition={{ duration: 0.22, ease: [0.32, 0.72, 0, 1] }}
                  className="relative z-10 flex w-full max-w-4xl flex-col items-center px-6 text-center"
                  onClick={(event) => event.stopPropagation()}
                >
                  <div className="relative mb-9 flex h-[min(42vw,340px)] min-h-[190px] w-[min(86vw,760px)] items-center justify-center">
                    {voiceVisual === "orb" ? (
                      <VoiceOrb />
                    ) : (
                      <SiriWave
                        variant={isVoiceOpen ? "wave" : "fluid-dots"}
                        size={760}
                        renderScale={0.62}
                        className="relative h-full w-full drop-shadow-[0_0_46px_rgba(255,255,255,0.2)]"
                        style={{ width: "100%", height: "100%" }}
                      />
                    )}
                  </div>

                  <h2 className="min-h-[2rem] max-w-2xl text-xl font-semibold tracking-[-0.02em] text-white md:text-3xl">
                    {voiceError || voiceTranscript || "Say a movie or series name"}
                  </h2>
                  {voiceError && (
                    <button
                      type="button"
                      onClick={() => startVoiceSearch()}
                      className="mt-5 rounded-full px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/20"
                      style={{
                        background: "rgba(255,255,255,0.1)",
                        boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.12)",
                      }}
                    >
                      Try again
                    </button>
                  )}
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
