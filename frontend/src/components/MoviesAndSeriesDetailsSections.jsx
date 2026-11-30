import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import axios from "axios";
import Watch from "./Watch";
import "react-lazy-load-image-component/src/effects/black-and-white.css";
import { motion, AnimatePresence } from "framer-motion";
import { LazyLoadImage } from "react-lazy-load-image-component";
import { generatePlayerUrl, copyToClipboard } from "../utils/playerUrls";
// Import Swiper React components
// Import Swiper styles
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "swiper/css/scrollbar";
import "../assets/beautiful-loader.css";

import { BiListUl, BiPlay, BiTime } from "react-icons/bi";
import { AiOutlineClose } from "react-icons/ai";
import { PiFilmReel } from "react-icons/pi";
import { IoIosArrowDown } from "react-icons/io";
import { FiCalendar, FiDownload, FiExternalLink } from "react-icons/fi";
import { BsListStars, BsThreeDotsVertical } from "react-icons/bs";
import { PiStarFill } from "react-icons/pi";
import { LuLanguages } from "react-icons/lu";
import { HiOutlinePlayCircle } from "react-icons/hi2";
import TelegramButton from "./TelegramButtons";
import DownloadButton from "./Buttons";
import WatchlistButton from "./WatchlistButton";
import ShareButton from "./ShareButton";
import GlassSurface from "./GlassSurface";
import { MdOutlineHighQuality } from "react-icons/md";

const WatchProviderBadges = ({ providers = [] }) => {
  const visibleProviders = providers.filter((provider) => provider?.logo || provider?.name).slice(0, 7);
  if (!visibleProviders.length) return null;

  return (
    <div className="mt-4 flex max-w-full flex-wrap items-center gap-2.5">
      <span className="detail-provider-label whitespace-nowrap text-[0.62rem] font-black uppercase tracking-[0.22em] text-white/45">
        Streaming on
      </span>
      <div className="flex max-w-full flex-wrap items-center gap-2">
        {visibleProviders.map((provider) => (
          <div
            key={`${provider.provider_id}-${provider.type}`}
            title={`${provider.name}${provider.type ? ` (${provider.type})` : ""}`}
            className="group flex h-8 w-8 items-center justify-center overflow-hidden rounded-full p-0.5 ring-1 ring-white/10 transition-all duration-200 hover:scale-105 hover:ring-primaryBtn/40"
          >
            {provider.logo ? (
              <img
                src={provider.logo}
                alt={provider.name}
                loading="lazy"
                className="h-full w-full rounded-full object-cover"
              />
            ) : (
              <span className="detail-provider-fallback text-[0.58rem] font-black uppercase text-white/55">
                {provider.name?.slice(0, 2)}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

const getAudibleTrailerUrl = (url = "") => {
  try {
    const trailerUrl = new URL(url);
    trailerUrl.searchParams.set("controls", "1");
    trailerUrl.searchParams.set("mute", "0");
    trailerUrl.searchParams.set("autoplay", "1");
    return trailerUrl.toString();
  } catch (e) {
    return url.replace("controls=0", "controls=1").replace("mute=1", "mute=0");
  }
};

export default function MoviesAndSeriesDetailsSections(props) {
  const BASE = import.meta.env.VITE_BASE_URL;
  const API_URL = import.meta.env.VITE_API_URL;
  const API_KEY = import.meta.env.VITE_API_KEY;
  
  const [isWatchMoviePopupOpen, setIsWatchMoviePopupOpen] = useState(false);
  const [isWatchEpisodePopupOpen, setIsWatchEpisodePopupOpen] = useState(false);
  const [isTrailerPopupOpen, setIsTrailerPopupOpen] = useState(false);
  const [isSeasonsOpen, setIsSeasonspOpen] = useState(false);
  const [contextMenu, setContextMenu] = useState(null);
  const [mobileMenu, setMobileMenu] = useState(null);
  const [qualityModal, setQualityModal] = useState(null);
  const [selectedPack, setSelectedPack] = useState(null);
  const [notification, setNotification] = useState("");

  const getPlayableKey = (item) => item?.pack_id || `episode-${item?.episode_number}`;
  const getPlayableLabel = (item) =>
    item?.pack_id
      ? item.title
      : `Episode ${item?.episode_number}${item?.title ? `: ${item.title}` : ""}`;
  const getPlayableBackdrop = (item) => item?.backdrop || item?.episode_backdrop;
  const getPackDisplayTitle = (pack) => {
    if (pack?.kind === "season_pack") return `Season ${props.seasonNumber} Complete Pack`;
    if (pack?.episode_start && pack?.episode_end) return `Episodes ${pack.episode_start}-${pack.episode_end}`;
    return pack?.title || "Combined Pack";
  };
  const getPackCoverage = (pack) => {
    if (pack?.kind === "season_pack") {
      return `${pack?.episodes?.length || pack?.episode_numbers?.length || props.movieData.total_episodes || ""} episodes bundled`;
    }
    if (pack?.episode_start && pack?.episode_end) return `Covers E${pack.episode_start} to E${pack.episode_end}`;
    return "Combined episode file";
  };
  const getPackQualities = (pack) => [...new Set((pack?.telegram || []).map((item) => item.quality).filter(Boolean))];

  const showNotification = (message) => {
    setNotification(message);
    setTimeout(() => {
      setNotification("");
    }, 2000);
  };

  const handleContextMenu = (e, episode) => {
    e.preventDefault();
    setContextMenu({
      x: e.clientX,
      y: e.clientY,
      episode: episode
    });
  };

  const handleMobileMenu = (e, episode) => {
    e.stopPropagation();
    setMobileMenu(getPlayableKey(mobileMenu?.episode) === getPlayableKey(episode) ? null : {
      episode: episode
    });
  };

  const closeContextMenu = () => {
    setContextMenu(null);
  };

  const closeMobileMenu = () => {
    setMobileMenu(null);
  };

  // Close mobile menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (mobileMenu) {
        // Check if click is outside the mobile menu
        const menuElement = document.getElementById(`mobile-menu-${getPlayableKey(mobileMenu.episode)}`);
        const buttonElement = document.getElementById(`mobile-menu-btn-${getPlayableKey(mobileMenu.episode)}`);
        
        if (menuElement && buttonElement && 
            !menuElement.contains(e.target) && 
            !buttonElement.contains(e.target)) {
          closeMobileMenu();
        }
      }
    };

    if (mobileMenu) {
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [mobileMenu]);

  const shortenUrl = async (url) => {
    try {
      if (!API_URL || !API_KEY) return url;
      
      const response = await axios.get(API_URL, {
        params: {
          key: API_KEY,
          link: url,
        },
      });
      const data = response.data;
      return data?.shortenedUrl || data?.short || data?.url || url;
    } catch (error) {
      console.error("Error shortening URL:", error);
      return url;
    }
  };

  const handleQualitySelect = async (quality) => {
    const { episode, action } = qualityModal;
    const telegramFile = episode.telegram.find(t => t.quality === quality);
    
    if (!telegramFile) return;

    const downloadUrl = `${BASE}/dl/${telegramFile.id}/${encodeURIComponent(telegramFile.name)}`;

    if (action === 'download') {
      // Direct download
      try {
        const finalUrl = await shortenUrl(downloadUrl);
        const link = document.createElement('a');
        link.href = finalUrl;
        link.setAttribute('download', telegramFile.name);
        link.style.display = 'none';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        showNotification('Download started!');
      } catch (error) {
        console.error('Download error:', error);
        showNotification('Download failed');
      }
    } else if (action === 'externalPlayer') {
      // External player - no new window, direct navigation
      const urlInfo = generatePlayerUrl(downloadUrl, 'Player');
      
      try {
        let finalUrl = urlInfo.url;
        if (!urlInfo.isIOS) {
          finalUrl = await shortenUrl(urlInfo.url);
        }
        window.location.href = finalUrl;
      } catch (error) {
        console.error('Player error:', error);
      }
    } else if (action === 'copy') {
      // Desktop: Copy link to clipboard
      try {
        const copied = await copyToClipboard(downloadUrl);
        if (copied) {
          showNotification('Link copied to clipboard!');
        } else {
          showNotification('Failed to copy link');
        }
      } catch (error) {
        console.error('Copy error:', error);
        showNotification('Failed to copy link');
      }
    }

    setQualityModal(null);
    closeContextMenu();
    closeMobileMenu();
  };

  const handleDownloadEpisode = (episode) => {
    if (!episode.telegram || episode.telegram.length === 0) {
      showNotification('No download links available');
      return;
    }
    setQualityModal({ episode, action: 'download' });
  };

  const handleCopyLink = (episode) => {
    if (!episode.telegram || episode.telegram.length === 0) {
      showNotification('No links available');
      return;
    }
    setQualityModal({ episode, action: 'copy' });
  };

  const handleOpenInPlayer = (episode) => {
    if (episode.pack_id) {
      setSelectedPack(episode);
    } else {
      setSelectedPack(null);
      props.setEpisodeNumber(episode.episode_number);
    }
    setIsWatchEpisodePopupOpen(true);
  };

  const handleExternalPlayer = (episode) => {
    if (!episode.telegram || episode.telegram.length === 0) {
      showNotification('No links available');
      return;
    }
    setQualityModal({ episode, action: 'externalPlayer' });
  };

  return (
    <>
      {/* Notification Toast */}
      {notification &&
        createPortal(
          <div className="fixed bottom-4 left-1/2 -translate-x-1/2 bg-green-600 text-white px-6 py-3 rounded-lg text-sm z-[9999] whitespace-nowrap shadow-2xl">
            {notification}
          </div>,
          document.body
        )}

    <div className="relative mt-20 overflow-hidden rounded-[2rem] bg-[#05070d] min-h-[82vh] shadow-[0_30px_90px_rgba(0,0,0,0.45)]">
      {!props.isMovieDataLoading && (
        <>
          <div className="absolute inset-x-0 top-0 h-[58vh] md:h-[70vh]">
            <LazyLoadImage
              src={props.movieData.backdrop}
              alt={props.movieData.title}
              className="h-full w-full object-cover object-center opacity-100"
            />
          </div>
          <div className="absolute inset-x-0 top-0 h-[72vh] bg-gradient-to-t from-[#05070d] via-[#05070d]/35 to-black/15" />
          <div className="absolute inset-x-0 top-0 h-[72vh] bg-gradient-to-r from-[#05070d]/55 via-transparent to-[#05070d]/25" />
          <div className="absolute inset-x-0 bottom-0 h-[30vh] bg-gradient-to-t from-[#05070d] to-transparent" />
        </>
      )}
      {/* Share Button - positioned in top-right corner */}
      {!props.isMovieDataLoading && (
        <div className="absolute top-3 right-3 md:top-5 md:right-5 z-20">
          <ShareButton 
            movieData={props.movieData} 
            detailType={props.detailType} 
          />
        </div>
      )}
      {!props.isMovieDataLoading ? (
        <>
          <div className="relative z-10 grid items-end gap-5 px-0 pb-4 pt-[42vh] md:px-8 md:pb-8 md:pt-[48vh] lg:grid-cols-[220px_1fr] lg:px-3">
            <div className="hidden lg:block">
              <LazyLoadImage
                src={props.movieData.poster || props.movieData.backdrop}
                effect="black-and-white"
                alt={props.movieData.title}
                className="aspect-[2/3] w-full rounded-[1.5rem] object-cover shadow-[0_25px_80px_rgba(0,0,0,0.65)] ring-1 ring-white/10"
              />
            </div>
            
            {/* Desktop: Premium GlassSurface (lg and up) */}
            <div className="hidden lg:block">
              <GlassSurface
                width="100%"
                height="auto"
                borderRadius={32}
                brightness={62}
                opacity={0.42}
                blur={16}
                backgroundOpacity={0.06}
                saturation={1.45}
                className="detail-liquid-panel min-h-[360px]"
              >
                <div className="detail-copy-safe relative w-full p-4 pb-5 md:p-6 md:pb-24">
              <div
                onClick={() => {
                  props.detailType === "movie"
                    ? setIsWatchMoviePopupOpen(true)
                    : null;
                }}
                className="relative mb-5 aspect-[2/3] w-full max-w-lg mx-auto overflow-hidden rounded-[1.5rem] bg-black/30 cursor-pointer shadow-[0_16px_60px_rgba(0,0,0,0.35)] lg:hidden"
              >
                <div className="absolute z-10 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-primaryBtn bg-black/45 backdrop-blur-md cursor-pointer rounded-full text-5xl ring-1 ring-white/10">
                  {props.detailType === "movie" ? <BiPlay /> : null}
                </div>

                <LazyLoadImage
                  src={props.movieData.poster || props.movieData.backdrop}
                  effect="black-and-white"
                  alt={props.movieData.title}
                  className="h-full w-full object-contain"
                />
              </div>
              {props.movieData.genres && (
                <div className="detail-genre-list flex gap-2 flex-wrap text-xs text-primaryBtn md:text-sm">
                  {props.movieData.genres.map((genre, index) => {
                    return (
                      <p key={index} className="detail-genre-pill rounded-full border border-primaryBtn/20 bg-primaryBtn/10 px-3 py-1">
                        {genre}
                      </p>
                    );
                  })}
                </div>
              )}
              <h1 className="detail-title mt-3 text-3xl font-black leading-tight tracking-tight text-white md:text-5xl">
                {props.movieData.title}
              </h1>

              {props.movieData.media_type == "tv" ? (
                <p className="detail-status mt-3 bg-primaryBtn/15 text-primaryBtn px-5 py-1 rounded-full w-fit line-clamp-1 text-sm font-bold">
                  {props.movieData.status}
                </p>
              ) : null}
              <p className="detail-description mt-3 max-w-3xl text-sm leading-relaxed text-white/65 md:text-base">
                {props.movieData.description}
              </p>
              <WatchProviderBadges providers={props.movieData.watch_providers} />
              <div className="detail-meta-row mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm font-semibold text-white/65">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  {/* Media Type Icon and Info */}
                  <div className="detail-meta-chip flex items-center gap-1.5">
                    {props.movieData.media_type === "movie" ? (
                      <BiTime className="text-secondaryTextColor text-xl xl:text-2xl" />
                    ) : (
                      <BsListStars className="text-secondaryTextColor text-xl xl:text-2xl" />
                    )}
                    {props.movieData.media_type === "movie" ? (
                      <p className="text-xs xl:text-sm">
                        {props.movieData.runtime} min
                      </p>
                    ) : (
                      <>
                        <p className="text-xs xl:text-sm">
                          {props.movieData.total_seasons} Seasons
                        </p>
                        <span className="detail-meta-dot text-xs xl:text-sm">/</span>
                        <p className="text-xs xl:text-sm">
                          {props.movieData.total_episodes} Eps
                        </p>
                      </>
                    )}
                  </div>

                  {/* Release Year */}
                  {props.movieData.media_type === "movie" &&
                    props.movieData.release_year && (
                      <div className="detail-meta-chip flex items-center gap-1.5">
                        <FiCalendar className="text-secondaryTextColor text-lg xl:text-xl" />
                        <p className="text-xs xl:text-sm">
                          {props.movieData.release_year}
                        </p>
                      </div>
                    )}

                  {/* Languages */}
                  {props.movieData.languages && (
                    <div className="detail-meta-chip flex items-center gap-1.5">
                      <LuLanguages className="text-lg xl:text-xl" />
                      <p className="text-xs xl:text-sm">
                        {props.movieData.languages
                          .map(
                            (lang) =>
                              lang.charAt(0).toUpperCase() + lang.slice(1)
                          )
                          .join("-")}
                      </p>
                    </div>
                  )}
                  {/* Quality */}
                  {props.movieData.rip && (
                    <div className="detail-meta-chip flex items-center gap-1.5">
                      <MdOutlineHighQuality className="text-lg xl:text-xl" />
                      <p className="text-xs xl:text-sm">
                        {props.movieData.rip}
                      </p>
                    </div>
                  )}

                  {/* Rating */}
                  {props.movieData.rating && (
                    <div className="detail-meta-chip detail-rating flex items-center gap-1.5">
                      <PiStarFill className="detail-rating-icon text-yellow-300 text-lg xl:text-xl" />
                      <p className="text-xs xl:text-sm">
                        {props.movieData.rating.toFixed(1)}
                      </p>
                    </div>
                  )}
                </div>
              </div>
              {/* Desktop Layout - Single Row */}
              <div className="hidden md:flex items-center flex-wrap gap-3 text-primaryTextColor mt-5 lg:pr-28">
                
                <span className="sr-only">Player, trailer, watchlist, Telegram, and download actions</span>
                {props.movieData.trailer_url && (
                  <button
                    onClick={() => setIsTrailerPopupOpen(true)}
                    className="w-12 h-12 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center text-primaryBtn transition-all duration-200 hover:bg-white/15 hover:scale-105 active:scale-95 focus:outline-none focus:ring-2 focus:ring-primaryBtn/50"
                    title="Watch Trailer"
                    aria-label="Watch Trailer"
                  >
                    <PiFilmReel className="text-xl" />
                  </button>
                )}
                <WatchlistButton movieData={props.movieData} compact />
                <TelegramButton movieData={props.movieData} compact />
                <DownloadButton
                  movieData={props.movieData}
                  btnType="Download"
                  compact
                />
                {props.detailType === "movie" && (
                  <DownloadButton
                    movieData={props.movieData}
                    btnType="Copy Link"
                    compact
                  />
                )}
              </div>

              {/* Mobile Layout - Single Row for All Devices */}
              <div className="md:hidden text-primaryTextColor mt-5">
                <span className="sr-only">Player, trailer, watchlist, Telegram, and download actions</span>
                
                {/* Single Row - All 5 buttons with responsive spacing */}
                <div className="flex items-center justify-center gap-2 px-2">
                  <DownloadButton
                    movieData={props.movieData}
                    btnType="MX Player"
                    compact
                  />
                  {props.movieData.trailer_url && (
                    <button
                      onClick={() => setIsTrailerPopupOpen(true)}
                      className="w-11 h-11 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center text-primaryBtn transition-all duration-200 hover:bg-white/15 active:scale-95 focus:outline-none focus:ring-2 focus:ring-primaryBtn/50 will-change-transform"
                      title="Watch Trailer"
                      aria-label="Watch Trailer"
                    >
                      <PiFilmReel className="text-lg" />
                    </button>
                  )}
                  <WatchlistButton movieData={props.movieData} compact />
                  <TelegramButton movieData={props.movieData} compact />
                  <DownloadButton
                    movieData={props.movieData}
                    btnType="Download"
                    compact
                  />
                </div>
              </div>
              {props.detailType === "movie" && (
                <div className="absolute bottom-6 right-6 hidden lg:block" title="Play in web player">
                  <button
                    onClick={() => setIsWatchMoviePopupOpen(true)}
                    className="w-[86px] h-[86px] rounded-full bg-black/80 backdrop-blur-md border border-white/20 flex items-center justify-center text-primaryBtn transition-all duration-300 hover:bg-black/90 hover:scale-105 active:scale-95 focus:outline-none focus:ring-2 focus:ring-primaryBtn/50 shadow-2xl will-change-transform"
                    title="Play in web player"
                    aria-label="Play in web player"
                  >
                    <BiPlay className="translate-x-0.5 text-5xl" />
                  </button>
                </div>
              )}
              </div>
              </GlassSurface>
            </div>

            {/* Mobile/Tablet: Lightweight Frosted Glass (below lg) */}
            <div className="lg:hidden">
              <div className="detail-copy-safe relative w-full p-4 pb-5 md:p-6 md:pb-24 bg-white/[0.06] backdrop-blur-md rounded-[2rem] border border-white/10 shadow-[0_24px_80px_rgba(0,0,0,0.42)] min-h-[360px] will-change-transform">
              <div
                onClick={() => {
                  props.detailType === "movie"
                    ? setIsWatchMoviePopupOpen(true)
                    : null;
                }}
                className="relative mb-5 aspect-[2/3] w-full max-w-lg mx-auto overflow-hidden rounded-[1.5rem] bg-black/30 cursor-pointer shadow-[0_16px_60px_rgba(0,0,0,0.35)] lg:hidden"
              >
                <div className="absolute z-10 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-primaryBtn bg-black/45 backdrop-blur-md cursor-pointer rounded-full text-5xl ring-1 ring-white/10">
                  {props.detailType === "movie" ? <BiPlay /> : null}
                </div>

                <LazyLoadImage
                  src={props.movieData.poster || props.movieData.backdrop}
                  effect="black-and-white"
                  alt={props.movieData.title}
                  className="h-full w-full object-contain"
                />
              </div>
              {props.movieData.genres && (
                <div className="detail-genre-list flex gap-2 flex-wrap text-xs text-primaryBtn md:text-sm">
                  {props.movieData.genres.map((genre, index) => {
                    return (
                      <p key={index} className="detail-genre-pill rounded-full border border-primaryBtn/20 bg-primaryBtn/10 px-3 py-1">
                        {genre}
                      </p>
                    );
                  })}
                </div>
              )}
              <h1 className="detail-title mt-3 text-3xl font-black leading-tight tracking-tight text-white md:text-5xl">
                {props.movieData.title}
              </h1>

              {props.movieData.media_type == "tv" ? (
                <p className="detail-status mt-3 bg-primaryBtn/15 text-primaryBtn px-5 py-1 rounded-full w-fit line-clamp-1 text-sm font-bold">
                  {props.movieData.status}
                </p>
              ) : null}
              <p className="detail-description mt-3 max-w-3xl text-sm leading-relaxed text-white/65 md:text-base">
                {props.movieData.description}
              </p>
              <WatchProviderBadges providers={props.movieData.watch_providers} />
              <div className="detail-meta-row mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm font-semibold text-white/65">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  {/* Media Type Icon and Info */}
                  <div className="detail-meta-chip flex items-center gap-1.5">
                    {props.movieData.media_type === "movie" ? (
                      <BiTime className="text-secondaryTextColor text-xl xl:text-2xl" />
                    ) : (
                      <BsListStars className="text-secondaryTextColor text-xl xl:text-2xl" />
                    )}
                    {props.movieData.media_type === "movie" ? (
                      <p className="text-xs xl:text-sm">
                        {props.movieData.runtime} min
                      </p>
                    ) : (
                      <>
                        <p className="text-xs xl:text-sm">
                          {props.movieData.total_seasons} Seasons
                        </p>
                        <span className="detail-meta-dot text-xs xl:text-sm">/</span>
                        <p className="text-xs xl:text-sm">
                          {props.movieData.total_episodes} Eps
                        </p>
                      </>
                    )}
                  </div>

                  {/* Release Year */}
                  {props.movieData.media_type === "movie" &&
                    props.movieData.release_year && (
                      <div className="detail-meta-chip flex items-center gap-1.5">
                        <FiCalendar className="text-secondaryTextColor text-lg xl:text-xl" />
                        <p className="text-xs xl:text-sm">
                          {props.movieData.release_year}
                        </p>
                      </div>
                    )}

                  {/* Languages */}
                  {props.movieData.languages && (
                    <div className="detail-meta-chip flex items-center gap-1.5">
                      <LuLanguages className="text-lg xl:text-xl" />
                      <p className="text-xs xl:text-sm">
                        {props.movieData.languages
                          .map(
                            (lang) =>
                              lang.charAt(0).toUpperCase() + lang.slice(1)
                          )
                          .join("-")}
                      </p>
                    </div>
                  )}
                  {/* Quality */}
                  {props.movieData.rip && (
                    <div className="detail-meta-chip flex items-center gap-1.5">
                      <MdOutlineHighQuality className="text-lg xl:text-xl" />
                      <p className="text-xs xl:text-sm">
                        {props.movieData.rip}
                      </p>
                    </div>
                  )}

                  {/* Rating */}
                  {props.movieData.rating && (
                    <div className="detail-meta-chip detail-rating flex items-center gap-1.5">
                      <PiStarFill className="detail-rating-icon text-yellow-300 text-lg xl:text-xl" />
                      <p className="text-xs xl:text-sm">
                        {props.movieData.rating.toFixed(1)}
                      </p>
                    </div>
                  )}
                </div>
              </div>
              {/* Desktop Layout - Single Row */}
              <div className="hidden md:flex items-center flex-wrap gap-3 text-primaryTextColor mt-5 lg:pr-28">
                
                <span className="sr-only">Player, trailer, watchlist, Telegram, and download actions</span>
                {props.movieData.trailer_url && (
                  <button
                    onClick={() => setIsTrailerPopupOpen(true)}
                    className="w-12 h-12 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center text-primaryBtn transition-all duration-200 hover:bg-white/15 hover:scale-105 active:scale-95 focus:outline-none focus:ring-2 focus:ring-primaryBtn/50"
                    title="Watch Trailer"
                    aria-label="Watch Trailer"
                  >
                    <PiFilmReel className="text-xl" />
                  </button>
                )}
                <WatchlistButton movieData={props.movieData} compact />
                <TelegramButton movieData={props.movieData} compact />
                <DownloadButton
                  movieData={props.movieData}
                  btnType="Download"
                  compact
                />
                {props.detailType === "movie" && (
                  <DownloadButton
                    movieData={props.movieData}
                    btnType="Copy Link"
                    compact
                  />
                )}
              </div>

              {/* Mobile Layout - Single Row for All Devices */}
              <div className="md:hidden text-primaryTextColor mt-5">
                <span className="sr-only">Player, trailer, watchlist, Telegram, and download actions</span>
                
                {/* Single Row - All 5 buttons with responsive spacing */}
                <div className="flex items-center justify-center gap-2 px-2">
                  <DownloadButton
                    movieData={props.movieData}
                    btnType="MX Player"
                    compact
                  />
                  {props.movieData.trailer_url && (
                    <button
                      onClick={() => setIsTrailerPopupOpen(true)}
                      className="w-11 h-11 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center text-primaryBtn transition-all duration-200 hover:bg-white/15 active:scale-95 focus:outline-none focus:ring-2 focus:ring-primaryBtn/50 will-change-transform"
                      title="Watch Trailer"
                      aria-label="Watch Trailer"
                    >
                      <PiFilmReel className="text-lg" />
                    </button>
                  )}
                  <WatchlistButton movieData={props.movieData} compact />
                  <TelegramButton movieData={props.movieData} compact />
                  <DownloadButton
                    movieData={props.movieData}
                    btnType="Download"
                    compact
                  />
                </div>
              </div>
              {/* Mobile play button removed - using episode cards instead */}
              </div>
            </div>
          </div>
          {props.movieData.cast?.length > 0 && (
            <div className="relative z-10 px-3 pb-6 md:px-8 md:pb-10">
              <div className="mb-4">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/40">
                  Cast
                </p>
                <h2 className="text-xl font-black text-white md:text-2xl">
                  Featured Performers
                </h2>
              </div>
              <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
                {props.movieData.cast.slice(0, 10).map((member) => (
                  <div
                    key={`${member.id}-${member.name}`}
                    className="group min-w-[110px] max-w-[110px] cursor-pointer transition-transform duration-200 hover:scale-105"
                    title={member.character ? `${member.name} as ${member.character}` : member.name}
                  >
                    <div className="aspect-[3/4] overflow-hidden rounded-2xl bg-gradient-to-br from-white/[0.08] to-white/[0.02] ring-1 ring-white/10 shadow-lg transition-all duration-200 group-hover:ring-primaryBtn/40 group-hover:shadow-[0_8px_24px_rgba(0,212,255,0.2)]">
                      {member.profile ? (
                        <LazyLoadImage
                          src={member.profile}
                          alt={member.name}
                          effect="black-and-white"
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-3xl font-black text-white/25 bg-gradient-to-br from-primaryBtn/10 to-transparent">
                          {member.name?.charAt(0)}
                        </div>
                      )}
                    </div>
                    <p className="mt-2 line-clamp-1 text-xs font-bold text-white group-hover:text-primaryBtn transition-colors">
                      {member.name}
                    </p>
                    {member.character && (
                      <p className="line-clamp-1 text-[0.65rem] text-white/40">
                        {member.character}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
          {/* Epsiodes */}
          {props.detailType === "series" && (
            <div className="relative z-10 px-3 pb-4 md:px-8 md:pb-8">
              <div className="text-primaryTextColor flex flex-col gap-4 content-center items-start">
                <div className="col-span-1 flex items-center">
                  <div className="relative bg-btnColor/70 px-5 py-2 rounded-md">
                    <button
                      onClick={() => setIsSeasonspOpen((prev) => !prev)}
                      className="relative uppercase text-xs sm:text-md flex items-center gap-3"
                    >
                      <BiListUl className="text-2xl text-secondaryTextColor" />
                      Season {props.seasonNumber}
                      <IoIosArrowDown className="text-2xl text-secondaryTextColor" />
                    </button>
                    <AnimatePresence>
                      {isSeasonsOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 10 }}
                          transition={{
                            type: "tween",
                            duration: 0.3,
                          }}
                          className="absolute top-11 border-2 border-secondaryTextColor/10 left-0 right-0 z-10 max-h-[30dvh] overflow-y-scroll py-4 text-secondaryTextColor text-md rounded-lg bg-btnColor"
                        >
                          {props.movieData.seasons
                            .sort((a, b) => a.season_number - b.season_number)
                            .map((season, index) => {
                              return (
                                season.season_number !== 0 && (
                                  <div
                                    key={index}
                                    onClick={() => {
                                      props.setSeasonNumber(season.season_number);
                                      setIsSeasonspOpen(false);
                                    }}
                                    className="py-1 px-3 flex items-center gap-2 transition-all duration-300 ease-in-out cursor-pointer hover:bg-otherColor/20 hover:text-primaryTextColor"
                                  >
                                    <BiListUl />
                                    <span>Season {season.season_number}</span>
                                  </div>
                                )
                              );
                            })}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

              <div 
                className="relative grid content-center items-start w-full gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                onClick={closeContextMenu}
              >
                {!props.isEpisodesLoading ? (
                  props.episodes &&
                  props.episodes
                    .sort((a, b) => a.episode_number - b.episode_number)
                    .map((eps) => (
                      <div
                        key={`ep-${eps.episode_number}`}
                        className="group relative cursor-pointer"
                        onContextMenu={(e) => handleContextMenu(e, eps)}
                      >
                        {/* Episode Card - Apple TV Style */}
                        <div
                          onClick={() => handleOpenInPlayer(eps)}
                          className="relative overflow-hidden rounded-xl bg-[#1c1c1e] border border-[#2c2c2e] transition-colors duration-150 hover:border-white/20 will-change-transform"
                        >
                          {/* Thumbnail */}
                          <div className="aspect-video w-full bg-[#000000] relative overflow-hidden">
                            {eps.episode_backdrop ? (
                              <img
                                src={eps.episode_backdrop}
                                alt={eps.title}
                                loading="lazy"
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="absolute inset-0 flex items-center justify-center bg-[#000000]">
                                <BiPlay className="text-6xl text-white/20" />
                              </div>
                            )}
                            
                            {/* Play Overlay */}
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-150 flex items-center justify-center pointer-events-none">
                              <div className="w-16 h-16 rounded-full bg-white/95 flex items-center justify-center">
                                <BiPlay className="text-4xl text-black translate-x-0.5" />
                              </div>
                            </div>
                            
                            {/* Episode Number Badge */}
                            <div className="absolute top-2 left-2 px-2 py-1 rounded-md bg-black/90 text-xs font-semibold text-white">
                              {eps.episode_number}
                            </div>
                            
                            {/* Duration Badge */}
                            {eps.runtime && (
                              <div className="absolute bottom-2 right-2 px-2 py-1 rounded-md bg-black/90 text-xs font-medium text-white/90">
                                {eps.runtime} min
                              </div>
                            )}
                          </div>

                          {/* Episode Info */}
                          <div className="p-3 bg-[#1c1c1e]">
                            <h3 className="text-sm font-semibold text-white line-clamp-1 mb-1">
                              {eps.title}
                            </h3>
                            {eps.overview && (
                              <p className="text-xs text-[#98989d] line-clamp-2 leading-relaxed">
                                {eps.overview}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Mobile Menu Button */}
                        <button
                          id={`mobile-menu-btn-${getPlayableKey(eps)}`}
                          onClick={(e) => handleMobileMenu(e, eps)}
                          className="md:hidden absolute top-2 right-2 z-10 w-8 h-8 rounded-full bg-black/90 flex items-center justify-center text-white hover:bg-black transition-colors duration-150"
                        >
                          <BsThreeDotsVertical className="text-sm" />
                        </button>

                        {/* Mobile Menu Dropdown - NO COPY LINK */}
                        {getPlayableKey(mobileMenu?.episode) === getPlayableKey(eps) && (
                          <div 
                            id={`mobile-menu-${getPlayableKey(eps)}`}
                            className="md:hidden absolute top-12 right-2 z-20 w-52 rounded-xl bg-[#1c1c1e] border border-[#2c2c2e] shadow-2xl overflow-hidden"
                          >
                            <button
                              onClick={() => handleExternalPlayer(eps)}
                              className="w-full flex items-center gap-3 px-4 py-3 text-left text-sm text-white hover:bg-[#2c2c2e] transition-colors"
                            >
                              <FiExternalLink className="text-lg" />
                              <span>Open in External Player</span>
                            </button>
                            <button
                              onClick={() => handleDownloadEpisode(eps)}
                              className="w-full flex items-center gap-3 px-4 py-3 text-left text-sm text-white hover:bg-[#2c2c2e] transition-colors"
                            >
                              <FiDownload className="text-lg" />
                              <span>Download</span>
                            </button>
                          </div>
                        )}
                      </div>
                    ))
                ) : (
                  <div className="col-span-full grid p-10">
                    <div className="loader-episode"></div>
                  </div>
                )}
              </div>

              {!props.isEpisodesLoading && props.packs?.length > 0 && (
                <div className="w-full space-y-4 pt-4">
                  <div className="flex items-end justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-primaryBtn/20 bg-primaryBtn/10 text-primaryBtn">
                        <PiFilmReel className="text-xl" />
                      </div>
                      <div>
                        <p className="text-[0.62rem] font-bold uppercase tracking-[0.26em] text-primaryBtn/75">
                          Optional Combined Files
                        </p>
                        <h2 className="text-lg font-black text-white md:text-xl">Combined Packs</h2>
                      </div>
                    </div>
                    {props.packs.length > 1 && (
                      <p className="hidden text-xs font-semibold uppercase tracking-[0.22em] text-white/35 sm:block">
                        Swipe
                      </p>
                    )}
                  </div>

                  <div className="-mx-3 flex snap-x gap-3 overflow-x-auto px-3 pb-3 [scrollbar-width:thin] [scrollbar-color:rgba(0,212,255,0.35)_transparent]">
                    {props.packs.map((pack) => (
                      <div
                        key={pack.pack_id}
                        onContextMenu={(e) => handleContextMenu(e, pack)}
                        className={`group relative snap-start overflow-hidden rounded-[1.35rem] border border-white/10 bg-[#10131a] shadow-[0_16px_44px_rgba(0,0,0,0.32)] transition-colors duration-200 hover:border-primaryBtn/35 ${
                          props.packs.length === 1
                            ? "w-full max-w-[560px]"
                            : "min-w-[82vw] sm:min-w-[390px] lg:min-w-[430px]"
                        }`}
                      >
                        <div
                          onClick={() => handleOpenInPlayer(pack)}
                          className="cursor-pointer p-3"
                        >
                          <div className="relative aspect-video overflow-hidden rounded-[1.05rem] bg-black">
                            {getPlayableBackdrop(pack) ? (
                              <img
                                src={getPlayableBackdrop(pack)}
                                alt={pack.title}
                                loading="lazy"
                                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                              />
                            ) : (
                              <div className="absolute inset-0 flex items-center justify-center bg-black">
                                <BiPlay className="text-5xl text-white/20" />
                              </div>
                            )}
                            <div className="absolute left-3 top-3 rounded-full border border-white/10 bg-black/70 px-3 py-1 text-[0.62rem] font-black uppercase tracking-wide text-white/85 backdrop-blur-md">
                              {pack.kind === "season_pack" ? "Full Season" : `E${pack.episode_start}-E${pack.episode_end}`}
                            </div>
                            <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                              <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-white/90 shadow-2xl">
                                <BiPlay className="translate-x-0.5 text-3xl text-black" />
                              </div>
                            </div>
                          </div>

                          <div className="min-w-0 px-1 pb-1 pt-3">
                            <div className="mb-2 flex flex-wrap items-center gap-2">
                              <span className="rounded-full border border-primaryBtn/25 bg-primaryBtn/10 px-3 py-1 text-[0.64rem] font-black uppercase tracking-[0.16em] text-primaryBtn">
                                {pack.kind === "season_pack" ? "Complete Pack" : "Combined Range"}
                              </span>
                              {getPackQualities(pack).slice(0, 3).map((quality) => (
                                <span
                                  key={`${pack.pack_id}-${quality}`}
                                  className="rounded-full border border-white/10 bg-white/[0.08] px-2.5 py-1 text-[0.66rem] font-bold text-white/70"
                                >
                                  {quality}
                                </span>
                              ))}
                              {getPackQualities(pack).length > 3 && (
                                <span className="rounded-full border border-white/10 bg-white/[0.08] px-2.5 py-1 text-[0.66rem] font-bold text-white/55">
                                  +{getPackQualities(pack).length - 3}
                                </span>
                              )}
                            </div>

                            <h3 className="line-clamp-1 text-lg font-black text-white">
                              {getPackDisplayTitle(pack)}
                            </h3>
                            <p className="mt-1 text-sm font-semibold text-white/45">
                              {getPackCoverage(pack)}
                            </p>

                            <div className="mt-4 flex flex-wrap gap-2">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleOpenInPlayer(pack);
                              }}
                              className="rounded-full border border-primaryBtn/30 bg-primaryBtn/15 px-4 py-2 text-xs font-black uppercase tracking-[0.16em] text-primaryBtn transition-colors hover:bg-primaryBtn/25"
                            >
                              Play
                            </button>
                          </div>
                          </div>
                        </div>

                        <button
                          id={`mobile-menu-btn-${getPlayableKey(pack)}`}
                          onClick={(e) => handleMobileMenu(e, pack)}
                          className="md:hidden absolute right-5 top-5 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-black/75 text-white shadow-xl backdrop-blur-md"
                        >
                          <BsThreeDotsVertical className="text-sm" />
                        </button>

                        {getPlayableKey(mobileMenu?.episode) === getPlayableKey(pack) && (
                          <div
                            id={`mobile-menu-${getPlayableKey(pack)}`}
                            className="md:hidden absolute right-5 top-16 z-20 w-52 overflow-hidden rounded-xl border border-[#2c2c2e] bg-[#1c1c1e] shadow-2xl"
                          >
                            <button
                              onClick={() => handleExternalPlayer(pack)}
                              className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-white transition-colors hover:bg-[#2c2c2e]"
                            >
                              <FiExternalLink className="text-lg" />
                              <span>Open in External Player</span>
                            </button>
                            <button
                              onClick={() => handleDownloadEpisode(pack)}
                              className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-white transition-colors hover:bg-[#2c2c2e]"
                            >
                              <FiDownload className="text-lg" />
                              <span>Download</span>
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Desktop Context Menu - NO PLAYER OPTION */}
              {contextMenu && (
                <>
                  <div 
                    className="hidden md:block fixed inset-0 z-30" 
                    onClick={closeContextMenu}
                  />
                  <div
                    className="hidden md:block fixed z-40 w-48 rounded-xl bg-[#1c1c1e] border border-[#2c2c2e] shadow-2xl overflow-hidden"
                    style={{
                      left: `${contextMenu.x}px`,
                      top: `${contextMenu.y}px`,
                    }}
                  >
                    <div className="py-2">
                      <button
                        onClick={() => handleDownloadEpisode(contextMenu.episode)}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-left text-sm text-white hover:bg-[#2c2c2e] transition-colors"
                      >
                        <FiDownload className="text-lg" />
                        <span>Download</span>
                      </button>
                      <button
                        onClick={() => handleCopyLink(contextMenu.episode)}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-left text-sm text-white hover:bg-[#2c2c2e] transition-colors"
                      >
                        <FiExternalLink className="text-lg" />
                        <span>Copy Link</span>
                      </button>
                    </div>
                  </div>
                </>
              )}

              {/* Quality Selection Modal */}
              {qualityModal && (
                <>
                  <div 
                    className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm" 
                    onClick={() => setQualityModal(null)}
                  />
                  <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <motion.div
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.9, opacity: 0 }}
                      className="bg-[#1c1c1e] rounded-2xl border border-[#2c2c2e] w-full max-w-md shadow-2xl"
                    >
                      <div className="p-6">
                        <h3 className="text-xl font-bold text-white mb-2">Select Quality</h3>
                        <p className="text-sm text-[#98989d] mb-6">
                          {getPlayableLabel(qualityModal.episode)}
                        </p>
                        
                        <div className="grid grid-cols-2 gap-3">
                          {qualityModal.episode.telegram?.map((tg) => (
                            <button
                              key={tg.quality}
                              onClick={() => handleQualitySelect(tg.quality)}
                              className="px-4 py-3 rounded-xl text-sm font-semibold text-white bg-primaryBtn hover:bg-primaryBtn/90 transition-colors"
                            >
                              {tg.quality}
                            </button>
                          ))}
                        </div>

                        <button
                          onClick={() => setQualityModal(null)}
                          className="w-full mt-4 px-4 py-2 rounded-xl text-sm font-medium text-[#98989d] hover:text-white hover:bg-[#2c2c2e] transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    </motion.div>
                  </div>
                </>
              )}
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="min-h-[50dvh] flex justify-center content-center items-center ">
          <div className="loader-beautiful"></div>
        </div>
      )}

      {/* Watch Movie Popup */}
      {props.detailType === "movie" && (
        <Watch
          isWatchMoviePopupOpen={isWatchMoviePopupOpen}
          id={props.movieData}
          setIsWatchMoviePopupOpen={setIsWatchMoviePopupOpen}
          popUpType="movie"
        />
      )}

      {/* Watch Episode Popup */}
      {props.detailType === "series" && (
        <Watch
          isWatchEpisodePopupOpen={isWatchEpisodePopupOpen}
          id={props.movieData}
          setIsWatchEpisodePopupOpen={setIsWatchEpisodePopupOpen}
          popUpType="episode"
          seasonNumber={props.seasonNumber}
          episodeNumber={props.episodeNumber}
          pack={selectedPack}
        />
      )}

      <AnimatePresence>
        {isTrailerPopupOpen && props.movieData.trailer_url && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 flex items-center justify-center bg-black/85 p-4 backdrop-blur-xl"
          >
            <button
              type="button"
              onClick={() => setIsTrailerPopupOpen(false)}
              className="absolute right-5 top-5 z-50 rounded-full bg-white/10 p-3 text-2xl text-white backdrop-blur-md transition-all hover:bg-white/20"
              aria-label="Close trailer"
            >
              <AiOutlineClose />
            </button>
            <motion.div
              initial={{ scale: 0.96, y: 16 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.96, y: 16 }}
              className="w-full max-w-5xl overflow-hidden rounded-[1.75rem] border border-white/10 bg-black shadow-[0_30px_90px_rgba(0,0,0,0.7)]"
            >
              <iframe
                src={getAudibleTrailerUrl(props.movieData.trailer_url)}
                title={`${props.movieData.title} trailer`}
                className="aspect-video w-full"
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
    </>
  );
}










