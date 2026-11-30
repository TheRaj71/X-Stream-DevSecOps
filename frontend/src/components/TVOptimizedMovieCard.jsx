import { useState } from "react";
import { Link } from "react-router-dom";
import { LazyLoadImage } from "react-lazy-load-image-component";
import "react-lazy-load-image-component/src/effects/black-and-white.css";
import { PiStarFill } from "react-icons/pi";
import { BsPlayFill } from "react-icons/bs";
import PropTypes from 'prop-types';
import posterPlaceholder from "../assets/images/poster-placeholder.png";

const TVOptimizedMovieCard = ({ movie }) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div 
      className="relative group cursor-pointer tv-optimized-card"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Subtle glow effect for TV - no animation */}
      <div 
        className={`absolute inset-0 bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10 rounded-2xl blur-sm transition-opacity duration-300 ${
          isHovered ? 'opacity-100' : 'opacity-0'
        }`}
        style={{ zIndex: -1 }}
      />
      
      <Link
        to={
          movie.media_type === "movie"
            ? `/mov/${movie.tmdb_id}`
            : `/ser/${movie.tmdb_id}`
        }
        className="block rounded-2xl overflow-hidden relative tv-card-link"
      >
        {/* Image container - simple hover effect */}
        <div className="relative aspect-[9/13.5] w-full overflow-hidden rounded-2xl bg-gray-900 tv-image-container">
          <LazyLoadImage
            src={movie.poster ? movie.poster : posterPlaceholder}
            width="100%"
            effect="black-and-white"
            alt={movie.title}
            className={`aspect-[9/13.5] w-full object-cover transition-all duration-300 ${
              isHovered ? 'brightness-110 contrast-110' : ''
            }`}
          />
          
          {/* Simple overlay for TV */}
          <div 
            className={`absolute inset-0 transition-all duration-300 ${
              isHovered 
                ? 'bg-gradient-to-t from-black/40 via-transparent to-transparent' 
                : 'bg-transparent'
            }`}
          />
          
          {/* Elegant border highlight on hover */}
          <div 
            className={`absolute inset-0 rounded-2xl border-2 transition-all duration-300 ${
              isHovered 
                ? 'border-primaryBtn/60 shadow-lg shadow-primaryBtn/20' 
                : 'border-transparent'
            }`}
          />
        </div>
      </Link>

      {/* Title and info section - enhanced for TV viewing */}
      <div className="text-primaryTextColor mt-4 px-1">
        <p 
          className={`line-clamp-1 text-md md:text-lg font-medium transition-colors duration-300 ${
            isHovered ? 'text-primaryBtn' : ''
          }`}
        >
          {movie.title}
        </p>
        <div className="flex items-center justify-between text-secondaryTextColor mt-3 uppercase text-xs md:text-sm">
          {movie.release_year && (
            <p className={`transition-colors duration-300 ${
              isHovered ? 'text-primaryBtn' : ''
            }`}>
              {movie.release_year}
            </p>
          )}
          <div 
            className={`uppercase bg-bgColorSecondary text-primaryTextColor py-1.5 px-4 rounded-full text-xs transition-all duration-300 ${
              isHovered ? 'bg-primaryBtn text-black scale-105' : ''
            }`}
          >
            <p>{movie.media_type}</p>
          </div>
        </div>
      </div>

      {/* Rating badge - enhanced for TV */}
      {movie.rating ? (
        <div 
          className={`flex items-center gap-1.5 absolute top-3 left-3 bg-bgColorSecondary/95 backdrop-blur-sm text-yellow-300 py-2.5 px-3.5 rounded-full font-extrabold text-xs border transition-all duration-300 ${
            isHovered 
              ? 'border-yellow-300/60 bg-yellow-300/20 scale-105' 
              : 'border-yellow-300/20'
          }`}
        >
          <PiStarFill className={`transition-transform duration-300 ${
            isHovered ? 'scale-110' : ''
          }`} />
          <p>{movie.rating.toFixed(1)}</p>
        </div>
      ) : (
        <div className="flex items-center gap-1.5 absolute top-3 left-3 bg-primaryBtn/95 backdrop-blur-sm text-bgColor py-2.5 px-3.5 rounded-full text-xs font-extrabold border border-blue-500/20">
          <PiStarFill />
          <p>0.0</p>
        </div>
      )}

      {/* Language badge - enhanced for TV */}
      {movie.languages ? (
        <div 
          className={`flex items-center gap-1 absolute top-3 right-3 bg-primaryBtn/95 backdrop-blur-sm text-bgColor py-2.5 px-3.5 rounded-full font-extrabold text-xs border transition-all duration-300 ${
            isHovered 
              ? 'border-blue-400/60 bg-blue-400 scale-105' 
              : 'border-blue-500/20'
          }`}
        >
          <p>
            {movie.languages
              .map((lang) => lang.charAt(0).toUpperCase() + lang.slice(1))
              .join("-")}
          </p>
        </div>
      ) : (
        <div className="flex items-center gap-1 absolute top-3 right-3 bg-primaryBtn/95 backdrop-blur-sm text-bgColor py-2.5 px-3.5 rounded-full text-xs font-extrabold border border-blue-500/20">
          <p>Hi</p>
        </div>
      )}

      {/* Quality badge - enhanced for TV */}
      {movie.rip ? (
        <div 
          className={`flex bg-bgColorSecondary/95 backdrop-blur-sm rounded-full items-center gap-1 absolute bottom-20 left-3 text-primaryTextColor py-2.5 px-3.5 font-medium text-xs border transition-all duration-300 ${
            isHovered 
              ? 'border-amber-600/60 bg-amber-600/20 scale-105' 
              : 'border-gray-500/20'
          }`}
        >
          <p>{movie.rip}</p>
        </div>
      ) : (
        <div className="flex bg-bgColorSecondary/95 backdrop-blur-sm rounded-full items-center gap-1 absolute bottom-20 left-3 text-primaryTextColor py-2.5 px-3.5 font-medium text-xs border border-gray-500/20">
          <p>Blu-Ray</p>
        </div>
      )}

      {/* Play Button - Elegant TV-optimized version */}
      {isHovered && (
        <Link
          to={
            movie.media_type === "movie"
              ? `/mov/${movie.tmdb_id}`
              : `/ser/${movie.tmdb_id}`
          }
          className="hidden absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-primaryBtn sm:block z-10"
        >
          <div className="text-4xl p-4 rounded-full border-3 border-primaryBtn bg-black/80 backdrop-blur-sm shadow-2xl transition-all duration-300 hover:bg-primaryBtn hover:text-black hover:scale-110">
            <BsPlayFill className="translate-x-0.5" />
          </div>
        </Link>
      )}

      {/* TV-optimized focus ring for remote navigation */}
      <div className="absolute inset-0 rounded-2xl focus-within:ring-2 focus-within:ring-primaryBtn focus-within:ring-offset-2 focus-within:ring-offset-bgColor pointer-events-none" />
    </div>
  );
};

TVOptimizedMovieCard.propTypes = {
  movie: PropTypes.shape({
    tmdb_id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    title: PropTypes.string.isRequired,
    media_type: PropTypes.string.isRequired,
    poster: PropTypes.string,
    rating: PropTypes.number,
    release_year: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    languages: PropTypes.arrayOf(PropTypes.string),
    rip: PropTypes.string,
  }).isRequired,
};

export default TVOptimizedMovieCard;
