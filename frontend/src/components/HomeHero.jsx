import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import { LazyLoadImage } from "react-lazy-load-image-component";
import { Autoplay, Navigation, A11y } from "swiper/modules";
import "swiper/css";
import "swiper/css/effect-creative";
import "react-lazy-load-image-component/src/effects/black-and-white.css";
import { FaPlay } from "react-icons/fa";
import { PiStarFill } from "react-icons/pi";
import { BsChevronLeft, BsChevronRight } from "react-icons/bs";
import posterPlaceholder from "../assets/images/poster-placeholder.png";
import { dedupeMediaItems, getMediaItemKey } from "../utils/mediaItems";
import { getTrailerPreviewUrl } from "../utils/trailerPreview";

const getHigherQualityImage = (url = "", size = "original") => {
  if (!url) return "";
  return url.replace(/\/t\/p\/(w\d+|h\d+|original)\//, `/t/p/${size}/`);
};

export default function HeroSlider({ movieData, isMovieDataLoading }) {
  const items = dedupeMediaItems(movieData);
  const hoverTimerRef = useRef(null);
  const previewLoadTimerRef = useRef(null);
  const swiperRef = useRef(null);
  const [activeTrailerKey, setActiveTrailerKey] = useState("");
  const [readyTrailerKey, setReadyTrailerKey] = useState("");
  const [isDesktopPreview, setIsDesktopPreview] = useState(false);

  const clearHoverTimer = () => {
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  };

  const clearPreviewLoadTimer = () => {
    if (previewLoadTimerRef.current) {
      clearTimeout(previewLoadTimerRef.current);
      previewLoadTimerRef.current = null;
    }
  };

  const stopTrailerPreview = () => {
    clearHoverTimer();
    clearPreviewLoadTimer();
    setActiveTrailerKey("");
    setReadyTrailerKey("");
    swiperRef.current?.autoplay?.start();
  };

  const scheduleTrailerPreview = (movie, itemKey) => {
    clearHoverTimer();
    if (!isDesktopPreview || !movie?.trailer_url) return;

    hoverTimerRef.current = setTimeout(() => {
      setActiveTrailerKey(itemKey);
      setReadyTrailerKey("");
      swiperRef.current?.autoplay?.stop();
      clearPreviewLoadTimer();
      previewLoadTimerRef.current = setTimeout(() => {
        setActiveTrailerKey((currentKey) => (currentKey === itemKey ? "" : currentKey));
        setReadyTrailerKey((currentKey) => (currentKey === itemKey ? "" : currentKey));
        swiperRef.current?.autoplay?.start();
      }, 6000);
    }, 3000);
  };

  useEffect(() => {
    const desktopQuery = window.matchMedia("(min-width: 1024px)");
    const updateDesktopPreview = () => {
      setIsDesktopPreview(desktopQuery.matches);
      if (!desktopQuery.matches) {
        stopTrailerPreview();
      }
    };

    updateDesktopPreview();
    desktopQuery.addEventListener("change", updateDesktopPreview);

    return () => {
      clearHoverTimer();
      clearPreviewLoadTimer();
      desktopQuery.removeEventListener("change", updateDesktopPreview);
    };
  }, []);

  return (
    <div className="">
      {!isMovieDataLoading ? (
        <div className="relative group">
          <Swiper
            modules={[Autoplay, Navigation, A11y]}
            onSwiper={(swiper) => {
              swiperRef.current = swiper;
            }}
            onSlideChange={stopTrailerPreview}
            grabCursor={true}
            loop={true}
            navigation={{ prevEl: ".heroSlidePrev", nextEl: ".heroSlideNext" }}
            autoplay={{
              delay: 5500,
              disableOnInteraction: false,
              pauseOnMouseEnter: true,
            }}
            spaceBetween={0}
          >
            {items.map((movie) => {
              const itemKey = getMediaItemKey(movie);
              const isPreviewing = activeTrailerKey === itemKey;
              const isTrailerReady = readyTrailerKey === itemKey;
              const isTrailerVisible = isPreviewing && isTrailerReady;
              const desktopImage = getHigherQualityImage(
                movie.backdrop || movie.poster || posterPlaceholder,
              );
              const mobileImage = getHigherQualityImage(
                movie.poster || movie.backdrop || posterPlaceholder,
              );

              return (
                <SwiperSlide key={itemKey}>
                  {/* Full hero slide */}
                  <div
                    className="hero-slide-shell relative w-full"
                    onMouseEnter={() => scheduleTrailerPreview(movie, itemKey)}
                    onMouseLeave={stopTrailerPreview}
                    onFocus={() => scheduleTrailerPreview(movie, itemKey)}
                    onBlur={stopTrailerPreview}
                  >
                    {/* Desktop backdrop */}
                    <div className="absolute inset-0 hidden overflow-hidden bg-bgColor lg:block">
                      <LazyLoadImage
                        src={desktopImage}
                        effect="black-and-white"
                        alt={movie.title}
                        className="h-full w-full object-cover object-center"
                        wrapperClassName="w-full h-full"
                        style={{ imageRendering: "auto" }}
                      />
                    </div>

                    {/* Mobile and tablet poster/backdrop */}
                    <div className="absolute inset-0 overflow-hidden bg-bgColor lg:hidden">
                      <LazyLoadImage
                        src={mobileImage}
                        effect="black-and-white"
                        alt=""
                        className="h-full w-full object-cover object-center"
                        wrapperClassName="w-full h-full"
                        style={{ imageRendering: "auto" }}
                      />
                    </div>

                    {isDesktopPreview && movie.trailer_url && (
                      <div
                        className={`absolute inset-0 overflow-hidden transition-opacity duration-700 ${
                          isTrailerVisible ? "opacity-100" : "opacity-0"
                        }`}
                      >
                        {isPreviewing && (
                          <iframe
                            src={getTrailerPreviewUrl(movie.trailer_url)}
                            title="Trailer preview"
                            className="trailer-preview-frame"
                            onLoad={() => {
                              clearPreviewLoadTimer();
                              setReadyTrailerKey(itemKey);
                            }}
                            onError={stopTrailerPreview}
                            allow="autoplay; encrypted-media; picture-in-picture"
                            allowFullScreen
                            referrerPolicy="strict-origin-when-cross-origin"
                            style={{ pointerEvents: "none" }}
                          />
                        )}
                        <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/35 to-transparent pointer-events-none" />
                      </div>
                    )}

                    {/* Gradient overlays — 3 layers for cinematic look */}
                    {/* Bottom fade */}
                    <div
                      className="absolute inset-0 transition-opacity duration-700"
                      style={{
                        background:
                          isTrailerVisible
                            ? "linear-gradient(to top, rgba(7,11,20,0.9) 0%, rgba(7,11,20,0.42) 24%, rgba(7,11,20,0.08) 48%, transparent 72%)"
                            : "linear-gradient(to top, #070B14 0%, rgba(7,11,20,0.7) 35%, rgba(7,11,20,0.15) 65%, transparent 100%)",
                      }}
                    />
                    {/* Left fade for text readability */}
                    <div
                      className="absolute inset-0 transition-opacity duration-700"
                      style={{
                        background:
                          isTrailerVisible
                            ? "linear-gradient(to right, rgba(7,11,20,0.78) 0%, rgba(7,11,20,0.32) 34%, transparent 64%)"
                            : "linear-gradient(to right, rgba(7,11,20,0.85) 0%, rgba(7,11,20,0.5) 40%, transparent 75%)",
                      }}
                    />
                    {/* Top vignette for nav */}
                    <div
                      className="absolute inset-0 transition-opacity duration-700"
                      style={{
                        background:
                          isTrailerVisible
                            ? "linear-gradient(to bottom, rgba(7,11,20,0.16) 0%, transparent 18%)"
                            : "linear-gradient(to bottom, rgba(7,11,20,0.3) 0%, transparent 20%)",
                      }}
                    />

                    {/* Content — bottom left */}
                    <div className="absolute bottom-6 left-4 right-4 z-10 max-w-[min(100%,34rem)] sm:left-10 sm:bottom-12 sm:max-w-3xl md:left-16 md:bottom-16">
                      {/* Genres */}
                      {movie.genres && movie.genres.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mb-2 sm:mb-3">
                          {movie.genres.slice(0, 3).map((genre, i) => (
                            <span
                              key={i}
                              className="glass-badge text-[0.58rem] sm:text-xs py-0.5 px-2 sm:px-2.5 rounded-full text-white/70 capitalize"
                            >
                              {genre}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Title */}
                      {movie.title && (
                        <h1
                          className="hero-bold-title text-[2.15rem] min-[380px]:text-[2.55rem] min-[480px]:text-[3.25rem] sm:text-6xl md:text-7xl lg:text-8xl font-black text-white leading-[0.98] sm:leading-[0.9] line-clamp-3 sm:line-clamp-2 mb-4 sm:mb-5 break-words"
                        >
                          {movie.title}
                        </h1>
                      )}

                      {/* Meta row */}
                      <div className="hidden sm:flex items-center gap-2 text-xs text-white/55 mb-3 flex-wrap">
                        {movie.release_year && <span>{movie.release_year}</span>}
                        {movie.release_year && (
                          <span className="w-1 h-1 rounded-full bg-white/30" />
                        )}
                        {movie.languages && (
                          <span className="uppercase">
                            {movie.languages
                              .map((l) => l.charAt(0).toUpperCase() + l.slice(1))
                              .join(" · ")}
                          </span>
                        )}
                        {movie.rip && (
                          <>
                            <span className="w-1 h-1 rounded-full bg-white/30" />
                            <span className="glass-badge text-[0.6rem] px-2 py-0.5 rounded-full text-white/60">
                              {movie.rip}
                            </span>
                          </>
                        )}
                      </div>

                      {/* CTA row */}
                      <div className="flex items-center gap-2.5 sm:gap-3 flex-wrap">
                        <Link
                          to={
                            movie.media_type === "movie"
                              ? `/mov/${movie.tmdb_id}`
                              : `/ser/${movie.tmdb_id}`
                          }
                          className="flex min-h-11 items-center gap-2 bg-primaryBtn hover:bg-primaryBtnHower text-black text-sm sm:text-base font-bold py-2.5 px-5 sm:px-6 rounded-full transition-all duration-250 hover:scale-105 active:scale-95 shadow-[0_0_20px_rgba(0,212,255,0.35)]"
                          style={{ willChange: "transform" }}
                        >
                          <FaPlay className="text-xs" />
                          Watch Now
                        </Link>

                        {movie.rating && (
                          <div className="glass-badge flex min-h-11 items-center gap-1.5 py-2.5 px-3.5 sm:px-4 rounded-full text-yellow-400 font-bold text-sm">
                            <PiStarFill className="text-xs" />
                            <span>{movie.rating.toFixed(1)}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </SwiperSlide>
              );
            })}
          </Swiper>

          {/* Navigation arrows — shown on hover */}
          <button
            type="button"
            className="heroSlidePrev hidden md:flex absolute left-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 glass-badge rounded-full items-center justify-center text-white/70 hover:text-primaryBtn hover:border-primaryBtn/40 transition-all duration-200 opacity-0 group-hover:opacity-100"
            style={{ backdropFilter: "blur(12px)" }}
          >
            <BsChevronLeft className="text-base" />
          </button>
          <button
            type="button"
            className="heroSlideNext hidden md:flex absolute right-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 glass-badge rounded-full items-center justify-center text-white/70 hover:text-primaryBtn hover:border-primaryBtn/40 transition-all duration-200 opacity-0 group-hover:opacity-100"
            style={{ backdropFilter: "blur(12px)" }}
          >
            <BsChevronRight className="text-base" />
          </button>
        </div>
      ) : (
        /* Skeleton */
        <div
          className="hero-slide-shell skeleton rounded-none mx-0"
        />
      )}
    </div>
  );
}
