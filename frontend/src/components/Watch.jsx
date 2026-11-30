import { AiOutlineClose } from "react-icons/ai";
import { motion, AnimatePresence } from "framer-motion";
import Plyr from "plyr-react";
import "plyr-react/plyr.css";
import { useEffect, useState, useRef } from "react";

const inferVideoType = (name = "") => {
  const lowerName = name.toLowerCase();
  if (lowerName.endsWith(".mkv")) return "video/x-matroska";
  if (lowerName.endsWith(".webm")) return "video/webm";
  if (lowerName.endsWith(".m3u8")) return "application/x-mpegURL";
  return "video/mp4";
};

export default function WatchTrailer(props) {
  const [sources, setSources] = useState([]);
  const [poster, setPoster] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const BASE = import.meta.env.VITE_BASE_URL;

  const playerRef = useRef(null);

  useEffect(() => {
    const fetchData = async () => {
      if (props.isWatchMoviePopupOpen || props.isWatchEpisodePopupOpen) {
        try {
          let videoSources = [];
          let selectedPoster = "";

          if (props.popUpType === "movie") {
            videoSources = props.id.telegram.map((q) => ({
              src: `${BASE}/dl/${q.id}/${encodeURIComponent(q.name)}`,
              type: inferVideoType(q.name),
              size: parseInt(q.quality.replace("p", ""), 10),
            }));
            selectedPoster = props.id.backdrop;
          } else if (props.popUpType === "episode") {
            if (props.pack?.telegram?.length) {
              videoSources = props.pack.telegram.map((q) => ({
                src: `${BASE}/dl/${q.id}/${encodeURIComponent(q.name)}`,
                type: inferVideoType(q.name),
                size: parseInt(q.quality.replace("p", ""), 10),
              }));
              selectedPoster = props.pack.backdrop || props.id.backdrop;
            } else {
              const season = props.id.seasons.find(
                (season) => season.season_number === props.seasonNumber
              );

              if (season) {
                const episode = season.episodes.find(
                  (ep) => ep.episode_number === props.episodeNumber
                );

                if (episode) {
                  videoSources = episode.telegram.map((q) => ({
                    src: `${BASE}/dl/${q.id}/${encodeURIComponent(q.name)}`,
                    type: inferVideoType(q.name),
                    size: parseInt(q.quality.replace("p", ""), 10),
                  }));
                  selectedPoster = episode.episode_backdrop;
                }
              }
            }
          }

          setSources(videoSources);
          setPoster(selectedPoster);
          setIsModalOpen(true);
        } catch (error) {
          console.error("Error processing data:", error);
        }
      }
    };

    fetchData();
  }, [
    props.isWatchMoviePopupOpen,
    props.isWatchEpisodePopupOpen,
    props.popUpType,
    props.id,
    props.seasonNumber,
    props.episodeNumber,
    props.pack,
    BASE,
  ]);

  const closeModal = () => {
    setIsModalOpen(false);
    if (props.popUpType === "trailer") {
      props.setIsTrailerPopupOpen(false);
    } else if (props.popUpType === "movie") {
      props.setIsWatchMoviePopupOpen(false);
    } else {
      props.setIsWatchEpisodePopupOpen(false);
    }
  };

  const plyrProps = {
    source: {
      type: "video",
      sources: sources,
    },
    options: {
      poster: poster,
      settings: ["captions", "quality", "speed"],
      captions: { active: true, update: true, language: "auto" },
      seekTime: 10,
      controls: [
        "play-large",
        "rewind",
        "play",
        "fast-forward",
        "progress",
        "current-time",
        "mute",
        "volume",
        "captions",
        "settings",
        "fullscreen",
      ],
    },
  };

  return (
    <AnimatePresence>
      {isModalOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-30 w-full h-screen bg-black/90 backdrop-blur-md flex items-center justify-center"
        >
          <button
            onClick={closeModal}
            className="absolute top-5 right-5 text-white text-2xl z-50"
          >
            <AiOutlineClose />
          </button>

          <motion.div
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0.9 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="w-full max-w-5xl rounded-lg overflow-hidden shadow-lg relative"
          >
            <Plyr ref={playerRef} {...plyrProps} id="player" />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
