import { useRef, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { motion, useInView, useAnimation } from "framer-motion";
import { DotLottieReact } from "@lottiefiles/dotlottie-react";

export default function Footer() {
  const location = useLocation();
  const TG_URL = import.meta.env.VITE_TG_URL;
  const SITENAME = import.meta.env.VITE_SITENAME;

  // ── Letter wave animation ──
  const titleRef = useRef(null);
  const isTitleInView = useInView(titleRef, { once: false, amount: 0.4 });
  const waveControls = useAnimation();

  useEffect(() => {
    if (isTitleInView) {
      waveControls.start("wave");
    }
  }, [isTitleInView, waveControls]);

  // ── Description reveal animation ──
  const descRef = useRef(null);
  const isDescInView = useInView(descRef, { once: false, amount: 0.3 });

  const letters = SITENAME.toUpperCase().split("");

  const waveContainerVariants = {
    wave: {
      transition: {
        staggerChildren: 0.07,
        delayChildren: 0.05,
      },
    },
  };

  const letterVariants = {
    initial: { y: 0, scaleY: 1, scaleX: 1 },
    wave: {
      y: [0, -32, 7, -14, 0],
      scaleY: [1, 1.18, 0.93, 1.06, 1],
      scaleX: [1, 0.94, 1.03, 0.98, 1],
      transition: {
        duration: 0.8,
        ease: [0.215, 0.61, 0.355, 1],
      },
    },
  };

  // Description words for staggered reveal
  const descLine1 = "This site does not store any files on the server.";
  const descLine2 = "It only links to media already available on Telegram.";
  const descLine3 = "Public media archive run by volunteers.";
  const allWords = [
    ...descLine1.split(" "),
    ...descLine2.split(" "),
    ...descLine3.split(" "),
  ];

  // Route guard — only show on home page (after all hooks)
  if (location.pathname !== "/") return null;

  return (
    <footer className="relative mt-24 overflow-hidden">
      {/* Top glow line */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primaryBtn/30 to-transparent" />

      {/* Ambient bg glow behind the title */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[60%] pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at 50% 0%, rgba(0,212,255,0.055) 0%, transparent 65%)",
        }}
      />

      <div className="relative max-w-7xl mx-auto px-4 md:px-10 pt-20 pb-10">
        {/* ── MASSIVE animated site name ── */}
        <div className="flex justify-center overflow-hidden pb-2">
          <motion.div
            ref={titleRef}
            className="flex flex-wrap justify-center"
            variants={waveContainerVariants}
            initial="initial"
            animate={waveControls}
          >
            {letters.map((letter, i) => (
              <motion.span
                key={i}
                variants={letterVariants}
                className="gradient-text font-black select-none inline-block"
                style={{
                  fontSize: "clamp(4rem, 17.5vw, 16rem)",
                  lineHeight: 0.9,
                  letterSpacing: "-0.03em",
                }}
              >
                {letter}
              </motion.span>
            ))}
          </motion.div>
        </div>

        {/* Thin divider */}
        <div className="w-full h-px bg-white/[0.06] mt-6 mb-12" />

        {/* ── Big description text — word-by-word reveal ── */}
        <div ref={descRef} className="text-center max-w-3xl mx-auto mb-14">
          <p
            className="font-light leading-relaxed"
            style={{
              fontSize: "clamp(1.1rem, 2.4vw, 1.75rem)",
              color: "rgba(255,255,255,0.45)",
            }}
          >
            {allWords.map((word, i) => (
              <motion.span
                key={i}
                className="inline-block"
                style={{ marginRight: "0.28em" }}
                initial={{ opacity: 0, y: 14 }}
                animate={
                  isDescInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }
                }
                transition={{
                  delay: i * 0.035,
                  duration: 0.45,
                  ease: "easeOut",
                }}
              >
                {word}
              </motion.span>
            ))}
          </p>
        </div>

        {/* ── Telegram CTA ── */}
        <div className="flex justify-center mb-16">
          <a
            href={TG_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-3 glass-badge px-6 py-3 rounded-full text-sm md:text-base text-white/55 hover:text-white hover:border-primaryBtn/35 transition-all duration-250 group"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M12,24c6.629,0 12,-5.371 12,-12c0,-6.629 -5.371,-12 -12,-12c-6.629,0 -12,5.371 -12,12c0,6.629 5.371,12 12,12zM5.491,11.74l11.57,-4.461c0.537,-0.194 1.006,0.131 0.832,0.943l0.001,-0.001l-1.97,9.281c-0.146,0.658 -0.537,0.818 -1.084,0.508l-3,-2.211l-1.447,1.394c-0.16,0.16 -0.295,0.295 -0.605,0.295l0.213,-3.053l5.56,-5.023c0.242,-0.213 -0.054,-0.333 -0.373,-0.121l-6.871,4.326l-2.962,-0.924c-0.643,-0.204 -0.657,-0.643 0.136,-0.953z"
                fill="#3B82F6"
              />
            </svg>
            <span>Join on Telegram</span>
          </a>
        </div>

        {/* ── Bottom bar ── */}
        <div className="border-t border-white/[0.05] pt-8">
          {/* Big Lottie centered */}
          <div className="flex justify-center mb-4">
            <div className="w-24 h-24 md:w-32 md:h-32 opacity-70">
              <DotLottieReact
                src="https://lottie.host/c967ed48-dc5e-4193-9e08-5b6a48a6e8e4/Sc4kDR0Z9S.lottie"
                loop
                autoplay
              />
            </div>
          </div>
          {/* Copyright row */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pb-6">
            <p className="text-xs text-white/25 uppercase tracking-widest">
              © {SITENAME}. All Rights Reserved.
            </p>
            <p className="text-xs" style={{ color: "rgba(255,255,255,0.18)" }}>
              For entertainment purposes only
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
