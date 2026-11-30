import { useState, useEffect, useCallback, useRef } from "react";
import {
  motion,
  useMotionValue,
  useTransform,
  useAnimation,
  useMotionValueEvent,
  AnimatePresence,
} from "framer-motion";
import { LazyLoadImage } from "react-lazy-load-image-component";
import { PiStarFill } from "react-icons/pi";
import posterPlaceholder from "../assets/images/poster-placeholder.png";
import ShinyText from "./ShinyText";
import { dedupeMediaItems, getMediaItemKey } from "../utils/mediaItems";
import "react-lazy-load-image-component/src/effects/black-and-white.css";

// ─── Constants ───────────────────────────────────────────────────────
const VISIBLE_CARDS = 3;
const SWIPE_THRESHOLD = 70;
const VELOCITY_THRESHOLD = 250;
const EXIT_DISTANCE = 1400;
const STACK_OFFSET_Y = 24;
const STACK_SCALE_STEP = 0.06;

// ─── Main Component ─────────────────────────────────────────────────
export default function TinderSwipeCards({
  movieData,
  sectionTitle,
  sectionSubtitle,
}) {
  const [cards, setCards] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [history, setHistory] = useState([]);
  const [lastDirection, setLastDirection] = useState(null);
  const [isHovered, setIsHovered] = useState(false);

  // Shared motion value — top card's x drag, passed to behind cards
  const topCardX = useMotionValue(0);

  useEffect(() => {
    setCards(dedupeMediaItems(movieData).slice(0, 10));
    setCurrentIndex(0);
    setHistory([]);
    setLastDirection(null);
  }, [movieData]);

  const handleSwipeForward = useCallback(() => {
    if (isAnimating) return;
    setIsAnimating(true);
    setLastDirection("left");
    setHistory((prev) => [...prev, currentIndex]);
    setCurrentIndex((prev) => prev + 1);
    // Reset the shared x so behind cards snap to rest
    topCardX.set(0);
    setTimeout(() => setIsAnimating(false), 380);
  }, [isAnimating, currentIndex, topCardX]);

  const handleSwipeBackward = useCallback(() => {
    if (isAnimating || history.length === 0) return;
    setIsAnimating(true);
    setLastDirection("right");
    const prevIndex = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setCurrentIndex(prevIndex);
    topCardX.set(0);
    setTimeout(() => setIsAnimating(false), 380);
  }, [isAnimating, history, topCardX]);

  // Auto-play timer
  useEffect(() => {
    if (isHovered || isAnimating || cards.length === 0) return;
    const timer = setInterval(() => {
      handleSwipeForward();
    }, 5000);
    return () => clearInterval(timer);
  }, [handleSwipeForward, isHovered, isAnimating, cards.length]);

  if (!cards || cards.length === 0) return null;

  // Build visible card list
  const visibleCards = [];
  for (let i = VISIBLE_CARDS - 1; i >= 0; i--) {
    const logicalIndex = currentIndex + i;
    const actualIndex = logicalIndex % cards.length;
    visibleCards.push({ 
      movie: cards[actualIndex], 
      offset: i, 
      originalIndex: logicalIndex,
      itemKey: getMediaItemKey(cards[actualIndex]),
      rankNumber: actualIndex + 1  // Display actual rank 1-10
    });
  }
  // Reverse so top card (offset 0) renders last → highest paint order
  visibleCards.sort((a, b) => b.offset - a.offset);

  return (
    <section className="relative mt-10 md:mt-16" style={{ zIndex: 1 }}>
      {/* Section header */}
      <div className="flex items-center gap-4 mb-6 md:mb-8 px-3 md:px-0">
        <div className="w-1.5 h-12 rounded-full flex-shrink-0 bg-gradient-to-b from-red-500 via-red-600 to-red-700" />
        <div>
          <ShinyText
            text={sectionTitle || "ON HIGH DEMAND"}
            className="text-2xl md:text-4xl font-black uppercase tracking-tight block"
            style={{ fontFamily: "'Anton', sans-serif" }}
            color="#ffffff"
            shineColor="#ef4444"
            speed={3.5}
            spread={120}
            direction="left"
          />
          <div className="w-32 md:w-48 h-[2px] bg-gradient-to-r from-red-500 via-red-600 to-transparent mt-3 mb-1" />
          <p className="text-xs md:text-sm text-red-200/70">
            {sectionSubtitle || "Swipe through the hottest picks"}
          </p>
        </div>
      </div>

      {/* Card deck */}
      <div
        className="relative w-full mx-auto"
        style={{
          height: "clamp(500px, 75vh, 820px)",
          overflow: "visible",
        }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onTouchStart={() => setIsHovered(true)}
        onTouchEnd={() => setIsHovered(false)}
      >
        <div className="absolute inset-0 flex items-center justify-center">
          <div
            className="relative w-full h-full"
            style={{
              /* Full width on mobile, constrained on desktop */
              maxWidth: "min(100%, 1100px)",
              overflow: "visible",
            }}
          >
            <AnimatePresence>
              {visibleCards.map(({ movie, offset, originalIndex, itemKey, rankNumber }) => (
                <DeckCard
                  key={`deck-${itemKey}-${originalIndex}`}
                movie={movie}
                offset={offset}
                rankNumber={rankNumber}
                onSwipeForward={handleSwipeForward}
                onSwipeBackward={handleSwipeBackward}
                canSwipeBackward={history.length > 0}
                isAnimating={isAnimating}
                topCardX={topCardX}
                lastDirection={lastDirection}
              />
            ))}
            </AnimatePresence>
          </div>
        </div>

        {/* Pagination dots */}
        <div className="absolute bottom-5 left-0 right-0 hidden md:flex items-center justify-center gap-1.5 z-10">
          <div className="flex items-center justify-center gap-1.5">{cards.map((_, index) => {
            const activeIndex = currentIndex % cards.length;
            return (
              <div
                key={index}
                className={`rounded-full transition-all duration-500 ease-out ${
                  index === activeIndex
                    ? "w-8 h-1.5 bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)]"
                    : "w-1.5 h-1.5 bg-white/25"
                }`}
              />
            );
          })}</div>
        </div>
      </div>
    </section>
  );
}

// ─── Deck Card ───────────────────────────────────────────────────────
function DeckCard({
  movie,
  offset,
  rankNumber,
  onSwipeForward,
  onSwipeBackward,
  canSwipeBackward,
  isAnimating,
  topCardX,
  lastDirection,
}) {
  const isTopCard = offset === 0;
  const controls = useAnimation();
  const localX = useMotionValue(0);
  const hasExited = useRef(false);

  // Top card: rotation follows drag
  const rotate = useTransform(localX, [-400, 0, 400], [-15, 0, 15]);

  // ─── Behind card reactive animation ───
  // As the top card drags, behind cards should scale up and move up
  const behindScale = useTransform(
    topCardX,
    [-300, 0, 300],
    [
      1 - (offset - 1) * STACK_SCALE_STEP, // target scale when top card is away
      1 - offset * STACK_SCALE_STEP,        // resting scale
      1 - (offset - 1) * STACK_SCALE_STEP, // target scale when top card is away
    ]
  );
  const behindY = useTransform(
    topCardX,
    [-300, 0, 300],
    [
      (offset - 1) * STACK_OFFSET_Y,
      offset * STACK_OFFSET_Y,
      (offset - 1) * STACK_OFFSET_Y,
    ]
  );

  const stackScale = 1 - offset * STACK_SCALE_STEP;
  const stackY = offset * STACK_OFFSET_Y;
  const zIndex = 10 - offset;

  // Sync top card drag to shared motion value
  useMotionValueEvent(localX, "change", (latest) => {
    if (isTopCard) {
      topCardX.set(latest);
    }
  });

  // ─── Entrance animation when offset changes ───
  useEffect(() => {
    hasExited.current = false;

    if (isTopCard && lastDirection) {
      localX.set(0);
      // Card is becoming the top card — animate entrance
      if (lastDirection === "left") {
        // Forward: card was behind, animate it scaling up from stack
        controls.set({
          x: 0,
          y: STACK_OFFSET_Y,
          scale: 1 - STACK_SCALE_STEP,
          opacity: 1,
          rotate: 0,
        });
        controls.start({
          x: 0,
          y: 0,
          scale: 1,
          opacity: 1,
          rotate: 0,
          transition: {
            type: "spring",
            stiffness: 250,
            damping: 30,
            mass: 1,
          },
        });
      } else if (lastDirection === "right") {
        // Backward: card was swiped off, coming back from left
        controls.set({
          x: -EXIT_DISTANCE * 0.6,
          y: 0,
          scale: 0.92,
          opacity: 0,
          rotate: -20,
        });
        controls.start({
          x: 0,
          y: 0,
          scale: 1,
          opacity: 1,
          rotate: 0,
          transition: {
            type: "spring",
            stiffness: 250,
            damping: 30,
            mass: 1,
          },
        });
      }
    } else if (!isTopCard) {
      // Behind card: spring to its stack position
      controls.start({
        x: 0,
        y: stackY,
        scale: stackScale,
        opacity: 1,
        rotate: 0,
        transition: {
          type: "spring",
          stiffness: 250,
          damping: 30,
          mass: 1,
        },
      });
    } else {
      // Initial mount, no direction yet
      controls.set({
        x: 0,
        y: 0,
        scale: 1,
        opacity: 1,
        rotate: 0,
      });
    }
  }, [offset, lastDirection]);

  // ─── Drag end handler ───
  const handleDragEnd = useCallback(
    (event, info) => {
      if (!isTopCard || isAnimating || hasExited.current) return;

      const vx = info.velocity.x;
      const ox = info.offset.x;
      const swipedLeft = vx < -VELOCITY_THRESHOLD || ox < -SWIPE_THRESHOLD;
      const swipedRight = vx > VELOCITY_THRESHOLD || ox > SWIPE_THRESHOLD;

      if (swipedLeft) {
        // 3D Carousel effect: trigger swipe instantly so AnimatePresence takes over
        // and slides the card behind the stack.
        onSwipeForward();
      } else if (swipedRight) {
        if (canSwipeBackward) {
          // Do NOT fly away. Instantly trigger state change so this card
          // slips smoothly back into the deck as offset 1.
          onSwipeBackward();
        } else {
          // Cannot swipe back (at start of deck), so snap back.
          controls.start({
            x: 0,
            rotate: 0,
            transition: {
              type: "spring",
              stiffness: 700,
              damping: 30,
              mass: 0.5,
            },
          });
        }
      } else {
        // Snap back
        controls.start({
          x: 0,
          rotate: 0,
          transition: {
            type: "spring",
            stiffness: 700,
            damping: 30,
            mass: 0.5,
          },
        });
      }
    },
    [isTopCard, isAnimating, controls, localX, onSwipeForward, onSwipeBackward, canSwipeBackward]
  );

  return (
    <motion.div
      className="absolute inset-0 w-full h-full"
      style={{
        zIndex,
        x: isTopCard ? localX : undefined,
        y: !isTopCard ? behindY : undefined,
        scale: !isTopCard ? behindScale : undefined,
        rotate: isTopCard ? rotate : 0,
        touchAction: isTopCard ? "none" : "auto",
        willChange: "transform",
        overflow: "visible",
      }}
      drag={isTopCard && !isAnimating ? "x" : false}
      dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
      dragElastic={0.9}
      onDragEnd={isTopCard ? handleDragEnd : undefined}
      animate={controls}
      initial={
        lastDirection === "right" && isTopCard
          ? {
              x: -EXIT_DISTANCE * 0.6,
              opacity: 0,
              rotate: -20,
              scale: 0.95,
            }
          : {
              x: 0,
              opacity: 0,
              scale: 1 - offset * STACK_SCALE_STEP - 0.05,
              y: offset * STACK_OFFSET_Y + 10,
            }
      }
      exit={
        lastDirection === "left"
          ? {
              // Card swiped left -> goes to the back of the deck (Carousel effect)
              zIndex: 0, // Instantly drop behind the deck
              x: 0,
              y: STACK_OFFSET_Y * 2,
              scale: 1 - STACK_SCALE_STEP * 2,
              opacity: 0,
              rotate: 0,
              transition: { 
                duration: 0.4, 
                ease: "easeOut",
                zIndex: { duration: 0 } // Snap z-index instantly
              },
            }
          : {
              // Card falls off the back of the deck when swiping right
              opacity: 0,
              scale: 1 - STACK_SCALE_STEP * 3,
              y: STACK_OFFSET_Y * 3,
              transition: { duration: 0.3 },
            }
      }
    >
      {/* ── Netflix-Style Bold Yellow Hashtag ── */}
      {isTopCard && (
        <div
          className="absolute pointer-events-none"
          style={{
            top: "-12px",
            left: "-6px",
            zIndex: 10,
          }}
        >
          <span
            className="block select-none"
            style={{
              fontSize: "clamp(50px, 10vw, 140px)",
              lineHeight: 0.8,
              color: "#FFD700", // Pure Netflix-style gold
              fontFamily: "Impact, 'Arial Black', sans-serif",
              fontWeight: 900,
              letterSpacing: "0.05em", // Small space between # and number
              textShadow: "0 2px 6px rgba(0, 0, 0, 0.5)", // Subtle depth
            }}
          >
            #{rankNumber}
          </span>
        </div>
      )}

      {/* ── Card Body ── */}
      <div
        className={`w-full h-full relative rounded-xl md:rounded-2xl lg:rounded-3xl ${
          isTopCard ? "" : "pointer-events-none"
        }`}
        style={{
          overflow: "hidden",
          backgroundColor: "#0a0a0a",
          boxShadow: isTopCard
            ? "0 25px 60px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.04)"
            : "0 8px 20px rgba(0,0,0,0.5)",
        }}
        onClick={(e) => {
          if (isTopCard && e.target.closest(".view-button")) {
            window.location.href =
              movie.media_type === "movie"
                ? `/mov/${movie.tmdb_id}`
                : `/ser/${movie.tmdb_id}`;
          }
        }}
      >
        {/* ── Background Image ── full cover, no crop ── */}
        <div className="absolute inset-0 w-full h-full">
          <LazyLoadImage
            src={movie.backdrop || movie.poster || posterPlaceholder}
            effect="black-and-white"
            alt={movie.title}
            className="w-full h-full"
            wrapperClassName="w-full h-full"
            style={{ objectFit: "cover", objectPosition: "center top" }}
          />
          {/* Cinematic gradient — heavy at bottom for text readability */}
          <div
            className="absolute inset-0"
            style={{
              background: `
                linear-gradient(to top,
                  rgba(0,0,0,0.98) 0%,
                  rgba(0,0,0,0.85) 25%,
                  rgba(0,0,0,0.35) 55%,
                  rgba(0,0,0,0.08) 80%,
                  rgba(0,0,0,0.15) 100%
                )
              `,
            }}
          />
        </div>

        {/* Dark overlay for behind cards */}
        {!isTopCard && (
          <div
            className="absolute inset-0 z-30"
            style={{
              backgroundColor: `rgba(0,0,0,${0.5 + offset * 0.15})`,
            }}
          />
        )}

        {/* ── Content — Apple TV inspired layout ── */}
        <div 
          className="absolute inset-0 flex flex-col justify-end p-5 md:p-8 lg:p-10 z-10"
          style={{
            pointerEvents: isTopCard ? "auto" : "none"
          }}
        >
          {/* Rating — top right, positioned absolutely */}
          {movie.rating && (
            <div className="absolute top-4 right-4 md:top-6 md:right-6">
              <span className="glass-badge flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-full text-yellow-400 font-bold">
                <PiStarFill className="w-4 h-4" />
                {movie.rating.toFixed(1)}
              </span>
            </div>
          )}

          {/* Bottom content block */}
          <div className="space-y-3 md:space-y-4">
            {/* Meta line — pure text, highly legible */}
            <div className="flex items-center gap-3 text-[12px] md:text-[14px] font-medium tracking-wide">
              <span className="text-white/90 font-semibold tracking-wider uppercase">
                {movie.media_type === "movie" ? "Movie" : "Series"}
              </span>
              {movie.genres && movie.genres[0] && (
                <>
                  <span className="text-white/30">•</span>
                  <span className="text-white/80">
                    {movie.genres[0]}
                  </span>
                </>
              )}
              {movie.release_year && (
                <>
                  <span className="text-white/30">•</span>
                  <span className="text-white/80">
                    {movie.release_year}
                  </span>
                </>
              )}
              {movie.duration && (
                <>
                  <span className="text-white/30">•</span>
                  <span className="text-white/60">
                    {movie.duration}
                  </span>
                </>
              )}
            </div>

            {/* Title — Ultra bold, tight leading */}
            <h3
              className="text-4xl md:text-5xl lg:text-7xl font-black text-white tracking-tighter leading-[0.95]"
              style={{ textShadow: "0 4px 20px rgba(0,0,0,0.5)" }}
            >
              {movie.title}
            </h3>

            {/* Overview */}
            {movie.overview && (
              <p
                className="text-sm md:text-base text-white/60 line-clamp-2 md:line-clamp-3 leading-relaxed max-w-2xl font-light"
                style={{ textShadow: "0 2px 8px rgba(0,0,0,0.5)" }}
              >
                {movie.overview}
              </p>
            )}

            {/* Apple-Inspired Watch Now Button */}
            <div className="pt-2 md:pt-4">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  window.location.href =
                    movie.media_type === "movie"
                      ? `/mov/${movie.tmdb_id}`
                      : `/ser/${movie.tmdb_id}`;
                }}
                className="view-button group relative inline-flex items-center justify-center gap-2.5 px-10 py-3.5 overflow-hidden rounded-full transition-all duration-300 text-sm md:text-base font-semibold"
                style={{
                  background: "rgba(255, 255, 255, 0.95)",
                  backdropFilter: "blur(20px)",
                  WebkitBackdropFilter: "blur(20px)",
                  color: "#000",
                  boxShadow: "0 8px 32px rgba(255, 255, 255, 0.15), 0 2px 8px rgba(0, 0, 0, 0.1)",
                  border: "1px solid rgba(255, 255, 255, 0.18)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-2px)";
                  e.currentTarget.style.boxShadow = "0 12px 40px rgba(255, 255, 255, 0.25), 0 4px 12px rgba(0, 0, 0, 0.15)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "0 8px 32px rgba(255, 255, 255, 0.15), 0 2px 8px rgba(0, 0, 0, 0.1)";
                }}
              >
                {/* Hover gradient overlay */}
                <div 
                  className="absolute inset-0 bg-gradient-to-r from-blue-50 to-purple-50 opacity-0 group-hover:opacity-30 transition-opacity duration-300"
                  style={{ borderRadius: "inherit" }}
                />
                
                {/* Play icon */}
                <svg className="w-5 h-5 relative z-10 transition-transform duration-300 group-hover:scale-110" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M8 5.14v14.72a1 1 0 0 0 1.53.84l11.38-7.36a1 1 0 0 0 0-1.68L9.53 4.3A1 1 0 0 0 8 5.14z" />
                </svg>
                
                {/* Button text */}
                <span className="relative z-10" style={{ 
                  fontFamily: "'Bungee', sans-serif",
                  fontSize: "0.95em",
                  fontWeight: 400,
                  letterSpacing: "0.02em"
                }}>
                  Watch Now
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
