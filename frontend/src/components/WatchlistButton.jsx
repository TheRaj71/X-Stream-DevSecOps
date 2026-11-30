import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { FiCheck, FiPlus } from 'react-icons/fi';
import { useAppwriteAuth } from '../context/AppwriteAuthContext';
import { useNotification } from '../context/NotificationContext';
import WatchlistManager from '../utils/watchlistManager';
import GlassSurface from './GlassSurface';

const WatchlistButton = ({ movieData, compact = false }) => {
  const { user, isSubscribed } = useAppwriteAuth();
  const { showWatchlistAdded, showWatchlistRemoved, showError } = useNotification();
  const [isInWatchlist, setIsInWatchlist] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (user && isSubscribed() && movieData?.tmdb_id) {
      checkWatchlistStatus();
    }
  }, [user, movieData?.tmdb_id, isSubscribed]);

  const checkWatchlistStatus = async () => {
    if (!user || !movieData?.tmdb_id) return;
    
    try {
      const result = await WatchlistManager.isInWatchlist(user.$id, String(movieData.tmdb_id));
      if (result.success) {
        setIsInWatchlist(result.inWatchlist);
      }
    } catch (error) {
      console.error('Error checking watchlist status:', error);
    }
  };

  const handleWatchlistToggle = async () => {
    if (!user) {
      showError('Please login to use watchlist');
      return;
    }

    if (!isSubscribed()) {
      showError('Premium subscription required for watchlist feature');
      return;
    }

    setIsLoading(true);
    
    try {
      if (isInWatchlist) {
        // Remove from watchlist
        const result = await WatchlistManager.removeFromWatchlist(user.$id, String(movieData.tmdb_id));
        if (result.success) {
          setIsInWatchlist(false);
          showWatchlistRemoved(movieData.title);
        } else {
          showError('Failed to remove from watchlist');
        }
      } else {
        // Add to watchlist
        const watchlistData = {
          movieId: String(movieData.tmdb_id),
          title: movieData.title,
          poster: movieData.poster || movieData.backdrop,
          mediaType: movieData.media_type,
          releaseYear: String(movieData.release_year),
          rating: movieData.rating,
          languages: movieData.languages || []
        };

        const result = await WatchlistManager.addToWatchlist(user.$id, watchlistData);
        if (result.success) {
          setIsInWatchlist(true);
          showWatchlistAdded(movieData.title);
        } else {
          showError('Failed to add to watchlist');
        }
      }
    } catch (error) {
      console.error('Error updating watchlist:', error);
      showError('An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  // If user is not subscribed, don't show the button
  if (!user || !isSubscribed() || !movieData) {
    return null;
  }

  if (compact) {
    return (
      <GlassSurface
        width={48}
        height={48}
        borderRadius={999}
        brightness={68}
        opacity={0.5}
        blur={14}
        backgroundOpacity={0.08}
        saturation={1.55}
        title={isInWatchlist ? "In Watchlist" : "Add to Watchlist"}
        aria-label={isInWatchlist ? "In Watchlist" : "Add to Watchlist"}
        role="button"
        tabIndex={0}
        onClick={handleWatchlistToggle}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") handleWatchlistToggle();
        }}
        className="action-liquid-button text-primaryBtn transition-all hover:scale-105"
      >
        {isLoading ? (
          <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
        ) : isInWatchlist ? (
          <FiCheck />
        ) : (
          <FiPlus />
        )}
      </GlassSurface>
    );
  }

  return (
    <button
      onClick={handleWatchlistToggle}
      disabled={isLoading}
      title={isInWatchlist ? "In Watchlist" : "Add to Watchlist"}
      aria-label={isInWatchlist ? "In Watchlist" : "Add to Watchlist"}
      className="flex items-center gap-2 px-4 py-2 bg-primaryBtn text-bgColor rounded-lg font-semibold hover:bg-primaryBtn/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {isLoading ? (
        <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
      ) : isInWatchlist ? (
        <FiCheck />
      ) : (
        <FiPlus />
      )}
      {isLoading ? 'Loading...' : isInWatchlist ? 'In Watchlist' : 'Add to Watchlist'}
    </button>
  );
};

WatchlistButton.propTypes = {
  movieData: PropTypes.shape({
    tmdb_id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    title: PropTypes.string.isRequired,
    poster: PropTypes.string,
    backdrop: PropTypes.string,
    media_type: PropTypes.string.isRequired,
    release_year: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    rating: PropTypes.number,
    languages: PropTypes.array
  }).isRequired,
  compact: PropTypes.bool,
};

export default WatchlistButton;
