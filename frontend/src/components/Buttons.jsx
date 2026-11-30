import axios from "axios";
import { useState, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { Button } from "@nextui-org/button";
import { FaCloudDownloadAlt, FaLink, FaPlay } from "react-icons/fa";
import { IoClose } from "react-icons/io5";
import { AnimatePresence, motion } from "framer-motion";
import PropTypes from 'prop-types';
import Spinner from "./svg/Spinner";
import { generatePlayerUrl, getPlayerMessage, copyToClipboard } from "../utils/playerUrls";
import { isLaptopDevice } from "../utils/deviceDetection";
import GlassSurface from "./GlassSurface";

const DownloadButton = ({ movieData, btnType, compact = false, featured = false }) => {
  const BASE = import.meta.env.VITE_BASE_URL;
  const API_URL = import.meta.env.VITE_API_URL;
  const API_KEY = import.meta.env.VITE_API_KEY;

  const [isOpen, setIsOpen] = useState(false);
  const [selectedSeason, setSelectedSeason] = useState("");
  const [selectedEpisode, setSelectedEpisode] = useState("");
  const [selectedQuality, setSelectedQuality] = useState("");
  const [episodes, setEpisodes] = useState([]);
  const [qualities, setQualities] = useState([]);
  const [loading, setLoading] = useState({});
  const [notification, setNotification] = useState("");

  const getStorageKey = useCallback(
    () =>
      `playerSelection_${movieData.media_type === "movie" ? "movie" : "tv"}`,
    [movieData.media_type]
  );

  const loadSavedSelection = useCallback(() => {
    if (typeof window === "undefined") return null;
    try {
      const saved = localStorage.getItem(getStorageKey());
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      return null;
    }
  }, [getStorageKey]);

  const saveSelection = useCallback(
    (updates) => {
      if (typeof window === "undefined") return;
      try {
        const current = loadSavedSelection() || {};
        localStorage.setItem(
          getStorageKey(),
          JSON.stringify({ ...current, ...updates })
        );
      } catch (e) {
        // ignore quota / private mode errors
      }
    },
    [getStorageKey, loadSavedSelection]
  );

  useEffect(() => {
    if (movieData.media_type === "movie") return;
    if (!movieData.seasons?.length) return;
    const saved = loadSavedSelection();
    if (
      saved &&
      String(saved.tmdb_id) === String(movieData.tmdb_id) &&
      saved.season
    ) {
      const exists = movieData.seasons.some(
        (s) => s.season_number === saved.season
      );
      if (exists) {
        setSelectedSeason(String(saved.season));
      }
    }
  }, [movieData.tmdb_id, movieData.media_type, movieData.seasons, loadSavedSelection]);

   useEffect(() => {
     if (selectedSeason) {
       const season = movieData.seasons.find(
         (s) => s.season_number === parseInt(selectedSeason)
       );
       if (season) {
         setEpisodes(season.episodes);
         setSelectedEpisode("");
         setSelectedQuality("");
         setQualities([]);
         saveSelection({
           tmdb_id: movieData.tmdb_id,
           season: parseInt(selectedSeason),
         });
       }
     }
   }, [selectedSeason, movieData.seasons, movieData.tmdb_id, saveSelection]);

  useEffect(() => {
    if (!selectedEpisode) return;
    const episode = episodes.find(
      (e) => e.episode_number === parseInt(selectedEpisode)
    );
    if (!episode?.telegram?.length) return;

    setQualities(episode.telegram);

    const saved = loadSavedSelection();
    const savedQuality = saved?.quality;
    const qualityObj =
      episode.telegram.find((q) => q.quality === savedQuality) ||
      episode.telegram[0];
    setSelectedQuality(qualityObj.quality);
  }, [selectedEpisode, episodes, loadSavedSelection]);

  const shortenUrl = async (url) => {
  try {
    // Flexible structure for various APIs
    const response = await axios.get(API_URL, {
      params: {
        key: API_KEY,
        link: url, // Adjust this depending on your API (link/url/etc.)
      },
    });

    const data = response.data;

    // Adjust this based on expected field in your API response
    return data?.shortenedUrl || data?.short || data?.url || url;
  } catch (error) {
    console.error("Error shortening URL:", error);
    return url;
  }
};

  const showNotification = (message) => {
    setNotification(message);
    // Fast notification - clear after 2 seconds
    setTimeout(() => {
      setNotification("");
    }, 2000);
  };

  const handleButtonClick = async (id, name, quality) => {
    setLoading((prev) => ({ ...prev, [quality]: true }));

    try {
      const downloadUrl = `${BASE}/dl/${id}/${encodeURIComponent(name)}`;

      if (btnType === "Copy Link") {
        const copied = await copyToClipboard(downloadUrl);
        showNotification(copied ? "Link copied to clipboard!" : "Failed to copy link");
        setLoading((prev) => ({ ...prev, [quality]: false }));
        return;
      }

      const urlInfo = generatePlayerUrl(downloadUrl, btnType);

      // Handle clipboard copying for laptop devices using Player button
      // Check if this is a player action (not download) and we're on a laptop with clipboard copy functionality
      const isPlayerAction = btnType !== "Download";
      if (isPlayerAction && isLaptopDevice() && urlInfo.playerType === 'clipboardCopy') {
        const copied = await copyToClipboard(downloadUrl);
        const message = copied
          ? getPlayerMessage(urlInfo)
          : 'Failed to copy URL to clipboard';

        showNotification(message);
        setLoading((prev) => ({ ...prev, [quality]: false }));
        return; // Early return - don't continue with download logic
      }

      // Show appropriate message to user (for non-laptop devices)
      const message = getPlayerMessage(urlInfo);

      // For iOS VLC URLs, we don't need to shorten them
      let finalUrl = urlInfo.url;
      if (!urlInfo.isIOS || btnType === "Download") {
        // Only shorten URL if API_URL is properly configured
        if (API_URL && API_KEY) {
          finalUrl = await shortenUrl(urlInfo.url);
        }
      }

      setLoading((prev) => ({ ...prev, [quality]: false }));
      window.open(finalUrl, "_blank", "noopener noreferrer");
    } catch (error) {
      console.error("Error handling button click:", error);
      setLoading((prev) => ({ ...prev, [quality]: false }));
    }
  };

  const renderMovieButtons = () =>
    movieData.telegram?.map((q, i) => (
      <Button
        key={i}
        onClick={() => handleButtonClick(q.id, q.name, q.quality)}
        size="sm"
        className="bg-primaryBtn text-bgColor font-bold rounded-full"
        isLoading={loading[q.quality]}
        spinner={<Spinner />}
        startContent={
          <FaCloudDownloadAlt className="btn-icon-drop text-sm" />
        }
      >
        {q.quality}
      </Button>
    ));

  const renderShowSelectors = () => {
    const summary = [
      selectedSeason && `S${selectedSeason}`,
      selectedEpisode && `E${selectedEpisode}`,
      selectedQuality,
    ]
      .filter(Boolean)
      .join(" · ");

    return (
      <div className="flex flex-col gap-4 w-full">
        {/* Summary Badge */}
        {summary && (
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-primaryBtn/10 border border-primaryBtn/30">
            <span className="text-[0.6rem] uppercase tracking-wider text-secondaryTextColor font-bold">
              Selected
            </span>
            <span className="text-sm font-bold text-primaryBtn truncate flex-1">
              {summary}
            </span>
          </div>
        )}

        {/* Season Selection */}
        <div className="space-y-2">
          <label className="text-[0.65rem] uppercase tracking-wide font-semibold text-secondaryTextColor px-1">
            Season
          </label>
          <div className="flex gap-2 flex-wrap">
            {movieData.seasons
              .sort((a, b) => a.season_number - b.season_number)
              .map((s) => (
                <button
                  key={s.season_number}
                  onClick={() => setSelectedSeason(String(s.season_number))}
                  className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                    selectedSeason === String(s.season_number)
                      ? "bg-primaryBtn text-bgColor scale-105"
                      : "bg-white/5 text-white hover:bg-white/10 border border-white/10"
                  }`}
                >
                  Season {s.season_number}
                </button>
              ))}
          </div>
        </div>

        {/* Episode Selection */}
        {selectedSeason && episodes.length > 0 && (
          <div className="space-y-2">
            <label className="text-[0.65rem] uppercase tracking-wide font-semibold text-secondaryTextColor px-1">
              Episode
            </label>
            <div 
              className="episode-grid-scroll grid grid-cols-5 sm:grid-cols-6 gap-2 max-h-[200px] overflow-y-auto pr-1"
              style={{
                scrollbarWidth: 'thin',
                scrollbarColor: 'rgba(255,255,255,0.2) rgba(255,255,255,0.05)'
              }}
            >
                {episodes
                  .sort((a, b) => a.episode_number - b.episode_number)
                  .map((e) => {
                    // episode_backdrop already contains full TMDB URL from backend
                    const backdrop = e.episode_backdrop || null;
                    
                    return (
                     <button
                       key={e.episode_number}
                       onClick={() => setSelectedEpisode(String(e.episode_number))}
                       className={`aspect-video rounded-xl text-sm font-bold transition-all duration-200 relative overflow-hidden group ${
                         selectedEpisode === String(e.episode_number)
                           ? "shadow-lg ring-2 ring-primaryBtn"
                           : "border border-white/10 hover:border-primaryBtn/50"
                       }`}
                       title={e.title ? `Episode ${e.episode_number}: ${e.title}` : `Episode ${e.episode_number}`}
                     >
                       {backdrop ? (
                         <>
                           <img
                             src={backdrop}
                             alt={`Episode ${e.episode_number}`}
                             className="w-full h-full object-cover absolute inset-0"
                             loading="lazy"
                           />
                           <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/30" />
                         </>
                       ) : (
                         <div className="w-full h-full bg-gradient-to-br from-white/10 to-white/5 flex items-center justify-center" />
                       )}
                       
                       <div className="absolute inset-0 flex flex-col items-center justify-center gap-1">
                         <span className="text-xs font-bold text-white drop-shadow-lg">
                           E{e.episode_number}
                         </span>
                         {e.title && (
                           <span className="text-[0.5rem] text-white/80 drop-shadow line-clamp-2 px-1 text-center max-w-full opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                             {e.title}
                           </span>
                         )}
                       </div>
                     </button>
                   );
                 })}
            </div>
          </div>
        )}

        {/* Quality Selection */}
        {selectedEpisode && qualities.length > 0 && (
          <div className="space-y-2">
            <label className="text-[0.65rem] uppercase tracking-wide font-semibold text-secondaryTextColor px-1">
              Quality
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {qualities.map((q) => (
                <button
                  key={q.quality}
                  onClick={() => {
                    setSelectedQuality(q.quality);
                    saveSelection({
                      tmdb_id: movieData.tmdb_id,
                      quality: q.quality,
                    });
                  }}
                  className={`px-4 py-2.5 rounded-xl text-sm font-bold transition-all ${
                    selectedQuality === q.quality
                      ? "bg-primaryBtn text-bgColor scale-105 shadow-lg"
                      : "bg-white/5 text-white hover:bg-white/10 border border-white/10"
                  }`}
                >
                  {q.quality}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Action Button */}
        {selectedQuality && (
          <Button
            onClick={() => {
              const q = qualities.find((q) => q.quality === selectedQuality);
              if (q) handleButtonClick(q.id, q.name, q.quality);
            }}
            size="lg"
            className="bg-primaryBtn text-bgColor font-bold rounded-full mt-2"
            isLoading={loading[selectedQuality]}
            spinner={<Spinner />}
          startContent={
            !loading[selectedQuality] && (
                btnType === "Download" ? (
                  <FaCloudDownloadAlt className="text-lg" />
                ) : btnType === "Copy Link" ? (
                  <FaLink className="text-lg" />
                ) : (
                  <FaPlay className="text-lg" />
                )
              )
            }
          >
            {btnType === "Download"
              ? "Download"
              : btnType === "Copy Link"
                ? "Copy Link"
                : "Open in Player"}
          </Button>
        )}
      </div>
    );
  };

  return (
    <>
      {/* Notification */}
      {notification &&
        createPortal(
          <div className="fixed top-4 left-1/2 -translate-x-1/2 bg-green-600 text-white px-4 py-2 rounded-md text-sm z-[9999] whitespace-nowrap shadow-2xl animate-pulse">
            {notification}
          </div>,
          document.body
        )}

      {/* Trigger Button */}
      {compact ? (
        <GlassSurface
          width={featured ? 86 : 48}
          height={featured ? 86 : 48}
          borderRadius={999}
          brightness={featured ? 74 : 68}
          opacity={featured ? 0.58 : 0.5}
          blur={featured ? 18 : 14}
          backgroundOpacity={featured ? 0.12 : 0.08}
          saturation={1.65}
          title={btnType === "Download" ? "Download" : btnType === "Copy Link" ? "Copy Link" : "Player"}
          aria-label={btnType === "Download" ? "Download" : btnType === "Copy Link" ? "Copy Link" : "Player"}
          role="button"
          tabIndex={0}
          onClick={() => setIsOpen(true)}
          className={`${featured ? "featured-player-liquid" : "action-liquid-button"} text-primaryBtn transition-all hover:scale-105 cursor-pointer`}
        >
          {btnType === "Download" ? (
            <FaCloudDownloadAlt className={featured ? "text-3xl" : "text-lg"} />
          ) : btnType === "Copy Link" ? (
            <FaLink className={featured ? "text-3xl" : "text-lg"} />
          ) : (
            <FaPlay className={featured ? "translate-x-0.5 text-3xl" : "translate-x-0.5 text-lg"} />
          )}
        </GlassSurface>
      ) : (
        <button 
          onClick={() => setIsOpen(true)}
          className="flex justify-center items-center gap-2 uppercase text-otherColor max-w-full grow text-xs rounded-full border-2 border-otherColor py-1 px-3 lg:text-sm sm:px-5 sm:max-w-[15rem] sm:py-2 transition-all hover:scale-105"
        >
          {btnType === "Download" ? (
            <>
              <FaCloudDownloadAlt className="btn-icon-float text-lg" /> Download
            </>
          ) : btnType === "Copy Link" ? (
            <>
              <FaLink className="btn-icon-float text-lg" /> Copy Link
            </>
          ) : (
            <>
              <FaPlay className="btn-icon-float text-lg" /> Player
            </>
          )}
        </button>
      )}

      {/* Bottom Sheet */}
      {createPortal(
        <AnimatePresence>
          {isOpen && (
            <>
              {/* Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => setIsOpen(false)}
                className="fixed inset-0 bg-black/70 z-[9998]"
              />

              {/* Sheet */}
              <motion.div
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                exit={{ y: "100%" }}
                transition={{ type: "spring", damping: 30, stiffness: 300 }}
                className="fixed bottom-0 left-0 right-0 z-[9999] flex justify-center"
              >
                <div className="w-full max-w-[600px] mx-auto">
                  {/* Simple glass background - no heavy effects */}
                  <div 
                    className="bg-black/90 backdrop-blur-xl border border-white/10 rounded-t-3xl overflow-hidden"
                    style={{ 
                      boxShadow: "0 -10px 40px rgba(0,0,0,0.3)",
                    }}
                  >
                    <div className="flex flex-col" style={{ maxHeight: "85vh" }}>
                      {/* Drag Handle */}
                      <div className="flex justify-center pt-3 pb-2 flex-shrink-0">
                        <div className="w-10 h-1 rounded-full bg-white/20" />
                      </div>

                      {/* Header - Fixed */}
                      <div className="flex items-center justify-between px-5 pb-4 flex-shrink-0">
                        <div className="flex items-center gap-2.5">
                          {btnType === "Download" ? (
                            <FaCloudDownloadAlt className="text-primaryBtn text-xl" />
                          ) : btnType === "Copy Link" ? (
                            <FaLink className="text-primaryBtn text-lg" />
                          ) : (
                            <FaPlay className="text-primaryBtn text-lg" />
                          )}
                          <h3 className="text-lg font-bold text-white">
                            {btnType === "Download" ? "Download" : btnType === "Copy Link" ? "Copy Link" : "Player"}
                          </h3>
                        </div>
                        <button 
                          onClick={() => setIsOpen(false)}
                          className="p-2 rounded-full hover:bg-white/10 transition-colors active:scale-95"
                          aria-label="Close"
                        >
                          <IoClose className="text-2xl text-white/80" />
                        </button>
                      </div>

                      {/* Content - Scrollable */}
                      <div 
                        className="px-5 pb-6 overflow-y-auto overflow-x-hidden flex-1" 
                        style={{ 
                          maxHeight: "calc(85vh - 80px)",
                        }}
                      >
                        {movieData.media_type === "movie" ? (
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                            {renderMovieButtons()}
                          </div>
                        ) : (
                          renderShowSelectors()
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>,
        document.body
      )}
    </>
  );
};

DownloadButton.propTypes = {
  movieData: PropTypes.shape({
    tmdb_id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    media_type: PropTypes.string.isRequired,
    telegram: PropTypes.arrayOf(PropTypes.shape({
      id: PropTypes.string.isRequired,
      name: PropTypes.string.isRequired,
      quality: PropTypes.string.isRequired,
    })),
    seasons: PropTypes.arrayOf(PropTypes.shape({
      season_number: PropTypes.number.isRequired,
      episodes: PropTypes.arrayOf(PropTypes.shape({
        episode_number: PropTypes.number.isRequired,
        title: PropTypes.string,
        telegram: PropTypes.arrayOf(PropTypes.shape({
          id: PropTypes.string.isRequired,
          name: PropTypes.string.isRequired,
          quality: PropTypes.string.isRequired,
        })).isRequired,
      })).isRequired,
    })),
  }).isRequired,
  btnType: PropTypes.string.isRequired,
  compact: PropTypes.bool,
  featured: PropTypes.bool,
};

export default DownloadButton;
