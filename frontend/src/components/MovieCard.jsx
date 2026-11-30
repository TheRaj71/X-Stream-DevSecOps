import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { LazyLoadImage } from "react-lazy-load-image-component";
import "react-lazy-load-image-component/src/effects/black-and-white.css";
import { PiStarFill } from "react-icons/pi";
import { BsPlayFill } from "react-icons/bs";
import PropTypes from "prop-types";
import posterPlaceholder from "../assets/images/poster-placeholder.png";
import { isTVDeviceCached } from "../utils/deviceDetection";
import TVOptimizedMovieCard from "./TVOptimizedMovieCard";

const MovieCard = ({ movie }) => {
  // React hooks must be called before any conditional returns
  const [, setIsHovered] = useState(false);
  const [showPlayBtn, setShowPlayBtn] = useState(false);
  const [openId, setOpenId] = useState();

  // Check if this is a TV device and use optimized version
  if (isTVDeviceCached()) {
    return <TVOptimizedMovieCard movie={movie} />;
  }

  const showPlay = () => {
    setOpenId(movie.tmdb_id);
    setShowPlayBtn(true);
    setIsHovered(true);
  };

  const hidePlay = () => {
    setOpenId(movie.tmdb_id);
    setShowPlayBtn(false);
    setIsHovered(false);
  };

  const cardVariants = {
    initial: {
      scale: 1,
      y: 0,
    },
    hover: {
      scale: 1.03,
      y: -5,
      transition: {
        type: "spring",
        stiffness: 400,
        damping: 28,
      },
    },
  };

  const playButtonVariants = {
    initial: { opacity: 0, scale: 0.5 },
    animate: {
      opacity: 1,
      scale: 1,
      transition: { type: "spring", stiffness: 350, damping: 18 },
    },
    exit: { opacity: 0, scale: 0.5, transition: { duration: 0.15 } },
    whileHover: { scale: 1.12 },
  };

  return (
    <motion.div
      className="relative group cursor-pointer card-glow-hover"
      variants={cardVariants}
      initial="initial"
      whileHover="hover"
      onHoverStart={showPlay}
      onHoverEnd={hidePlay}
    >
      {/* Ambient glow behind the card */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-400 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at 50% 100%, rgba(0,212,255,0.12) 0%, transparent 70%)",
          borderRadius: "inherit",
          zIndex: -1,
        }}
      />

      <Link
        to={
          movie.media_type === "movie"
            ? `/mov/${movie.tmdb_id}`
            : `/ser/${movie.tmdb_id}`
        }
        className="block rounded-2xl overflow-hidden relative"
      >
        {/* Poster */}
        <div className="relative aspect-[9/13.5] w-full overflow-hidden rounded-2xl bg-gray-900">
          <LazyLoadImage
            src={movie.poster ? movie.poster : posterPlaceholder}
            width="100%"
            effect="black-and-white"
            alt={movie.title}
            className="aspect-[9/13.5] w-full object-cover"
          />

          {/* Bottom gradient overlay */}
          <div className="absolute bottom-0 left-0 right-0 h-1/3 bg-gradient-to-t from-black/70 to-transparent pointer-events-none" />
        </div>
      </Link>

      {/* Rating badge — top-left */}
      <div className="glass-badge absolute top-2.5 left-2.5 flex items-center gap-1 py-1 px-2.5 rounded-full text-[0.6rem] font-bold text-yellow-400">
        <PiStarFill />
        <span>{movie.rating ? movie.rating.toFixed(1) : "0.0"}</span>
      </div>

      {/* Language badge — top-right */}
      <div className="glass-badge absolute top-2.5 right-2.5 py-1 px-2.5 rounded-full text-[0.6rem] font-bold text-primaryBtn">
        {movie.languages
          ? movie.languages
              .map((lang) => lang.charAt(0).toUpperCase() + lang.slice(1))
              .join("-")
          : "Hi"}
      </div>

      {/* Quality badge — bottom of image, above title */}
      <div className="glass-badge absolute bottom-[4.5rem] left-2.5 py-1 px-2.5 rounded-full text-[0.55rem] text-white/70">
        {movie.rip ? movie.rip : "Blu-Ray"}
      </div>

      {/* Play button — desktop only */}
      <AnimatePresence>
        {openId === movie.tmdb_id && showPlayBtn && (
          <Link
            to={
              movie.media_type === "movie"
                ? `/mov/${movie.tmdb_id}`
                : `/ser/${movie.tmdb_id}`
            }
            className="hidden sm:block absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10"
          >
            <motion.div
              variants={playButtonVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              whileHover="whileHover"
              className="p-3 rounded-full border border-primaryBtn/50 bg-black/60 backdrop-blur-sm text-primaryBtn text-3xl shadow-[0_0_20px_rgba(0,212,255,0.3)]"
            >
              <BsPlayFill className="translate-x-0.5" />
            </motion.div>
          </Link>
        )}
      </AnimatePresence>

      {/* Title section */}
      <div className="mt-2.5 px-0.5">
        <p className="line-clamp-1 text-sm font-semibold text-white/90 group-hover:text-primaryBtn transition-colors duration-200">
          {movie.title}
        </p>
        <div className="flex items-center justify-between mt-1">
          {movie.release_year && (
            <span className="text-xs text-secondaryTextColor">
              {movie.release_year}
            </span>
          )}
          <span className="text-[0.55rem] uppercase font-bold px-2 py-0.5 rounded-full bg-white/[0.07] border border-white/[0.08] text-secondaryTextColor">
            {movie.media_type}
          </span>
        </div>
      </div>
    </motion.div>
  );
};

MovieCard.propTypes = {
  movie: PropTypes.shape({
    tmdb_id: PropTypes.oneOfType([PropTypes.string, PropTypes.number])
      .isRequired,
    title: PropTypes.string.isRequired,
    media_type: PropTypes.string.isRequired,
    poster: PropTypes.string,
    rating: PropTypes.number,
    release_year: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    languages: PropTypes.arrayOf(PropTypes.string),
    rip: PropTypes.string,
  }).isRequired,
};

export default MovieCard;
