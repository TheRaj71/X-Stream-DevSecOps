import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BsHeart, BsTrash, BsPlayFill } from "react-icons/bs";
import { Link } from "react-router-dom";
import { useAppwriteAuth } from "../context/AppwriteAuthContext";
import { useNotification } from "../context/NotificationContext";
import WatchlistManager from "../utils/watchlistManager";
import GlassSurface from "../components/GlassSurface";

const Watchlist = () => {
  const { user, isSubscribed } = useAppwriteAuth();
  const { showWatchlistRemoved, showError } = useNotification();
  const [watchlist, setWatchlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState(null);

  useEffect(() => {
    if (user && isSubscribed()) {
      loadWatchlist();
    } else {
      setLoading(false);
    }
  }, [user, isSubscribed]);

  const loadWatchlist = async () => {
    try {
      setLoading(true);
      const result = await WatchlistManager.getUserWatchlist(user.$id);
      if (result.success) {
        setWatchlist(result.data);
      } else {
        showError("Failed to load watchlist");
      }
    } catch (error) {
      console.error("Error loading watchlist:", error);
      showError("Failed to load watchlist");
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFromWatchlist = async (movieId) => {
    // Find the item to get its title
    const item = watchlist.find(w => w.movieId === movieId);
    
    setRemovingId(movieId);
    try {
      const result = await WatchlistManager.removeFromWatchlist(
        user.$id,
        movieId,
      );
      if (result.success) {
        setWatchlist((prev) => prev.filter((item) => item.movieId !== movieId));
        if (item) {
          showWatchlistRemoved(item.title);
        }
      }
    } catch (error) {
      console.error("Error removing from watchlist:", error);
      showError("Failed to remove from watchlist");
    } finally {
      setRemovingId(null);
    }
  };

  // ── Not subscribed ──
  if (!user || !isSubscribed()) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="text-center px-6 max-w-sm"
        >
          <div
            className="w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center"
            style={{
              background: "rgba(0,212,255,0.08)",
              border: "1px solid rgba(0,212,255,0.2)",
            }}
          >
            <BsHeart className="text-3xl text-primaryBtn" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-3">
            Premium Feature
          </h2>
          <p className="text-white/45 text-sm leading-relaxed mb-8">
            Save your favourite movies and shows. Available exclusively for
            premium subscribers.
          </p>
          <Link
            to="/subscription"
            className="inline-flex items-center gap-2 bg-primaryBtn text-black px-6 py-3 rounded-full font-semibold text-sm hover:bg-primaryBtnHower transition-colors shadow-[0_0_20px_rgba(0,212,255,0.3)]"
          >
            Upgrade to Premium
          </Link>
        </motion.div>
      </div>
    );
  }

  // ── Loading ──
  if (loading) {
    return (
      <div className="min-h-screen pt-24 px-4 md:px-10">
        {/* Header skeleton */}
        <div className="mb-10">
          <div className="skeleton h-9 w-48 rounded-xl mb-3" />
          <div className="skeleton h-4 w-32 rounded-full" />
        </div>
        {/* Grid skeleton */}
        <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {[...Array(12)].map((_, i) => (
            <div key={i} className="skeleton aspect-[2/3] rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  // ── Empty state ──
  if (watchlist.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20 px-6">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="text-center max-w-md"
        >
          {/* Icon */}
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            className="w-24 h-24 rounded-3xl mx-auto mb-8 flex items-center justify-center"
            style={{
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.08)",
            }}
          >
            <BsHeart className="text-4xl text-white/20" />
          </motion.div>
          <h3 className="text-2xl md:text-3xl font-bold text-white mb-3">
            Nothing saved yet
          </h3>
          <p className="text-white/40 text-sm md:text-base leading-relaxed mb-8">
            Browse movies and shows and tap the heart to save them here for
            later.
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 bg-primaryBtn text-black px-7 py-3 rounded-full font-semibold text-sm hover:bg-primaryBtnHower transition-colors shadow-[0_0_20px_rgba(0,212,255,0.25)]"
          >
            Browse Content
          </Link>
        </motion.div>
      </div>
    );
  }

  // ── Main watchlist ──
  return (
    <div className="min-h-screen pt-20">
      {/* ── Page header ── */}
      <div className="px-4 md:px-10 pt-8 pb-10">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          <div className="flex items-end justify-between flex-wrap gap-4">
            <div>
              <p className="text-xs text-primaryBtn/70 font-semibold uppercase tracking-[0.2em] mb-2">
                My Library
              </p>
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-black text-white tracking-tight">
                Watchlist
              </h1>
              <p className="text-white/35 text-sm mt-2">
                {watchlist.length} {watchlist.length === 1 ? "title" : "titles"}{" "}
                saved
              </p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Subtle divider with glow */}
      <div
        className="relative h-px mx-4 md:mx-10 mb-8"
        style={{ background: "rgba(255,255,255,0.05)" }}
      >
        <div
          className="absolute left-0 top-0 w-24 h-px"
          style={{
            background: "linear-gradient(to right, #00D4FF, transparent)",
          }}
        />
      </div>

      {/* ── Poster grid ── */}
      <div className="px-4 md:px-10 pb-16">
        <div className="grid gap-3 md:gap-4 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          <AnimatePresence mode="popLayout">
            {watchlist.map((item, index) => (
              <motion.div
                key={item.movieId}
                layout
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85 }}
                transition={{ delay: index * 0.04, duration: 0.28 }}
                className="card-glow-hover"
                style={{ aspectRatio: "2/3" }}
              >
                <GlassSurface
                  width="100%"
                  height="100%"
                  borderRadius={16}
                  displace={0.5}
                  distortionScale={-180}
                  redOffset={0}
                  greenOffset={10}
                  blueOffset={20}
                  brightness={50}
                  opacity={0.93}
                  mixBlendMode="screen"
                  backgroundOpacity={0}
                  saturation={1.4}
                  className="watchlist-card overflow-hidden cursor-pointer"
                >
                  <div className="relative w-full h-full group">
                    {/* Poster */}
                    <Link
                      to={
                        item.mediaType === "movie"
                          ? `/mov/${item.movieId}`
                          : `/ser/${item.movieId}`
                      }
                      className="block w-full h-full"
                    >
                      {item.poster ? (
                        <img
                          src={item.poster}
                          alt={item.title}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          onError={(e) => {
                            e.target.src =
                              "/src/assets/images/poster-placeholder.png";
                          }}
                        />
                      ) : (
                        <div
                          className="w-full h-full flex items-center justify-center"
                          style={{
                            background:
                              "linear-gradient(135deg, #0D1525, #141C2E)",
                          }}
                        >
                          <BsHeart className="text-4xl text-white/15" />
                        </div>
                      )}
                    </Link>

                    {/* Media type badge */}
                    <div className="absolute top-2.5 left-2.5 z-[2]">
                      <span className="glass-badge text-[0.55rem] font-bold uppercase px-2 py-0.5 rounded-full text-primaryBtn">
                        {item.mediaType}
                      </span>
                    </div>

                    {/* Hover overlay */}
                    <div
                      className="absolute inset-0 z-[3] flex flex-col justify-end p-3 opacity-0 group-hover:opacity-100 transition-opacity duration-250"
                      style={{
                        background:
                          "linear-gradient(to top, rgba(7,11,20,0.95) 0%, rgba(7,11,20,0.6) 50%, transparent 100%)",
                      }}
                    >
                      <p className="text-white font-semibold text-sm line-clamp-2 mb-3 leading-snug">
                        {item.title}
                      </p>
                      <p className="text-white/40 text-xs mb-3">
                        {new Date(item.addedAt).toLocaleDateString("en-US", {
                          month: "short",
                          year: "numeric",
                        })}
                      </p>
                      <div className="flex items-center gap-2">
                        <Link
                          to={
                            item.mediaType === "movie"
                              ? `/mov/${item.movieId}`
                              : `/ser/${item.movieId}`
                          }
                          className="flex-1 flex items-center justify-center gap-1.5 bg-primaryBtn text-black py-2 rounded-xl font-semibold text-xs hover:bg-primaryBtnHower transition-colors shadow-[0_0_14px_rgba(0,212,255,0.3)]"
                        >
                          <BsPlayFill className="text-sm" />
                          Watch
                        </Link>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            handleRemoveFromWatchlist(item.movieId);
                          }}
                          disabled={removingId === item.movieId}
                          className="w-9 h-9 flex items-center justify-center rounded-xl text-red-400 hover:bg-red-500/20 transition-colors flex-shrink-0"
                          style={{
                            background: "rgba(0,0,0,0.5)",
                            border: "1px solid rgba(255,255,255,0.1)",
                          }}
                          title="Remove"
                        >
                          {removingId === item.movieId ? (
                            <div className="w-4 h-4 rounded-full border-2 border-red-400/30 border-t-red-400 animate-spin" />
                          ) : (
                            <BsTrash className="text-sm" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </GlassSurface>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default Watchlist;
