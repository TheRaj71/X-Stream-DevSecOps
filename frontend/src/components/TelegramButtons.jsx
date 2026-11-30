import React, { useState } from "react";
import { createPortal } from "react-dom";
import { PiTelegramLogo } from "react-icons/pi";
import { IoClose } from "react-icons/io5";
import { AnimatePresence, motion } from "framer-motion";
import axios from "axios";
import { Button } from "@nextui-org/button";
import Spinner from "./svg/Spinner";
import { useLocation } from "react-router-dom";
import GlassSurface from "./GlassSurface";

const TelegramButton = ({ movieData, compact = false }) => {
  const USERNAME = import.meta.env.VITE_TG_USERNAME;
  const API_URL = import.meta.env.VITE_API_URL;
  const API_KEY = import.meta.env.VITE_API_KEY;

  const [isOpen, setIsOpen] = useState(false);
  const [shortenedUrls, setShortenedUrls] = useState({});
  const [loading, setLoading] = useState({});
  const location = useLocation();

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


  const handleButtonClick = async (originalUrl, quality) => {
    setLoading((prev) => ({ ...prev, [quality]: true }));
    let shortUrl = originalUrl;

    try {
      shortUrl = await shortenUrl(originalUrl);
      setShortenedUrls((prev) => ({ ...prev, [originalUrl]: shortUrl }));
    } catch (error) {
      console.error("Error processing URL:", error);
    } finally {
      setLoading((prev) => ({ ...prev, [quality]: false }));
      window.open(shortUrl, "_blank", "noopener noreferrer");
    }
  };

  const renderQualityButtons = (qualityDetails) =>
    qualityDetails.map(({ quality }, index) => (
      <Button
        key={index}
        onClick={() =>
          handleButtonClick(
            `https://t.me/${USERNAME}?start=file_${movieData.tmdb_id}_${quality}`,
            quality
          )
        }
        size="sm"
        className="bg-primaryBtn rounded-full"
        isLoading={loading[quality]}
        spinner={<Spinner />}
      >
        {quality}
      </Button>
    ));

  const renderSeasonButtons = () =>
    movieData.seasons.map((season, seasonIndex) => {
      const availableQualities = new Set();
      season.episodes.forEach((episode) => {
        episode.telegram?.forEach(({ quality }) =>
          availableQualities.add(quality)
        );
      });

      return (
        <div key={seasonIndex} className="mb-4 last:mb-0">
          <h4 className="text-sm font-semibold text-white mb-2 px-1">
            Season {season.season_number}
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {Array.from(availableQualities).map((quality, qualityIndex) => (
              <Button
                key={qualityIndex}
                onClick={() =>
                  handleButtonClick(
                    `https://t.me/${USERNAME}?start=file_${movieData.tmdb_id}_${season.season_number}_${quality}`,
                    quality
                  )
                }
                size="sm"
                className="bg-primaryBtn text-bgColor font-bold rounded-full"
                isLoading={loading[quality]}
                spinner={<Spinner />}
              >
                {quality}
              </Button>
            ))}
          </div>
        </div>
      );
    });

  return (
    <>
      {/* Trigger Button */}
      {compact ? (
        <GlassSurface
          width={48}
          height={48}
          borderRadius={999}
          brightness={68}
          opacity={0.5}
          blur={14}
          backgroundOpacity={0.08}
          saturation={1.55}
          title="Telegram"
          aria-label="Telegram"
          role="button"
          tabIndex={0}
          onClick={() => setIsOpen(true)}
          className="action-liquid-button text-primaryBtn transition-all hover:scale-105 cursor-pointer"
        >
          <PiTelegramLogo className="text-lg" />
        </GlassSurface>
      ) : (
        <button 
          onClick={() => setIsOpen(true)}
          className="uppercase flex items-center justify-center gap-2 bg-otherColor max-w-full grow text-bgColor text-xs rounded-full border-2 border-otherColor py-1 px-3 lg:text-sm sm:px-5 sm:max-w-[15rem] sm:py-2 transition-all hover:scale-105"
        >
          <PiTelegramLogo className="text-lg" /> Telegram
        </button>
      )}

      {/* Bottom Sheet Portal */}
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
                          <PiTelegramLogo className="text-primaryBtn text-xl" />
                          <h3 className="text-lg font-bold text-white">Telegram</h3>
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
                            {renderQualityButtons(movieData.telegram || [])}
                          </div>
                        ) : (
                          <div className="space-y-4">
                            {renderSeasonButtons()}
                          </div>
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

export default TelegramButton;
