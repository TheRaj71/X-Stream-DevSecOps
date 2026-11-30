import { useState } from "react";
import { IoShareSocial } from "react-icons/io5";
import { toast } from "react-toastify";
import PropTypes from "prop-types";

export default function ShareButton({ movieData, detailType }) {
  const [isHovered, setIsHovered] = useState(false);

  const getShareUrl = () => {
    const baseUrl = window.location.origin;
    if (detailType === "movie") {
      return `${baseUrl}/mov/${movieData.tmdb_id}`;
    } else {
      return `${baseUrl}/ser/${movieData.tmdb_id}`;
    }
  };

  const getShareTitle = () => {
    return `Watch "${movieData.title}" on Xstream`;
  };

  const handleShare = async () => {
    const shareUrl = getShareUrl();
    const shareTitle = getShareTitle();

    // Check if Web Share API is available (mostly mobile devices)
    if (navigator.share && /Mobi|Android/i.test(navigator.userAgent)) {
      try {
        await navigator.share({
          title: shareTitle,
          text: shareTitle,
          url: shareUrl,
        });
      } catch (err) {
        // If sharing fails or is cancelled, fallback to clipboard
        if (err.name !== 'AbortError') {
          copyToClipboard(shareUrl);
        }
      }
    } else {
      // Desktop or devices without Web Share API - copy to clipboard
      copyToClipboard(shareUrl);
    }
  };

  const copyToClipboard = async (url) => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link copied to clipboard!", {
        position: "bottom-right",
        autoClose: 2000,
        hideProgressBar: true,
        closeOnClick: true,
        pauseOnHover: false,
        draggable: true,
      });
    } catch {
      // Fallback for older browsers
      const textArea = document.createElement("textarea");
      textArea.value = url;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand("copy");
      document.body.removeChild(textArea);
      
      toast.success("Link copied to clipboard!", {
        position: "bottom-right",
        autoClose: 2000,
        hideProgressBar: true,
        closeOnClick: true,
        pauseOnHover: false,
        draggable: true,
      });
    }
  };

  return (
    <div className="relative">
      <button
        onClick={handleShare}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className="bg-btnColor/70 hover:bg-otherColor/30 p-3 rounded-full transition-all duration-300 ease-in-out hover:scale-110 text-secondaryTextColor hover:text-primaryTextColor"
        aria-label="Share this content"
      >
        <IoShareSocial className="text-xl" />
      </button>
      
      {/* Tooltip */}
      {isHovered && (
        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-1 bg-gray-800 text-white text-xs rounded-md whitespace-nowrap z-10">
          {/Mobi|Android/i.test(navigator.userAgent) ? "Click to share" : "Click to copy link"}
          <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-800"></div>
        </div>
      )}
    </div>
  );
}

ShareButton.propTypes = {
  movieData: PropTypes.shape({
    tmdb_id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    title: PropTypes.string.isRequired,
  }).isRequired,
  detailType: PropTypes.oneOf(["movie", "series"]).isRequired,
};
