import { Link } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, A11y, FreeMode, Keyboard, Mousewheel } from "swiper/modules";
import { LazyLoadImage } from "react-lazy-load-image-component";
import { BsChevronLeft, BsChevronRight } from "react-icons/bs";
import { PiStarFill } from "react-icons/pi";
import MovieCardSkeleton from "./MovieCardSkeleton";
import ShinyText from "./ShinyText";
import posterPlaceholder from "../assets/images/poster-placeholder.png";
import { dedupeMediaItems, getMediaItemKey } from "../utils/mediaItems";
import "swiper/css";
import "swiper/css/free-mode";
import "react-lazy-load-image-component/src/effects/black-and-white.css";

export default function EditorsChoiceCarousel({
  movieData,
  isMovieDataLoading,
  sectionTitle = "Editor's Choice",
  sectionSubtitle = "Highly rated picks with strong audience signal.",
  navPrevClass = "editorsChoicePrev",
  navNextClass = "editorsChoiceNext",
  variant = "default",
}) {
  const isFiery = variant === "fiery";
  const items = dedupeMediaItems(movieData);

  return (
    <section
      className={
        isFiery
          ? "relative mt-10 md:mt-16 overflow-visible"
          : "mt-10 md:mt-16"
      }
    >
      <div className="flex items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-4">
          <div
            className={isFiery ? "w-1.5 h-12 rounded-full flex-shrink-0" : "w-1 h-7 rounded-full flex-shrink-0"}
            style={{
              background: isFiery
                ? "linear-gradient(to bottom, #EF4444, #DC2626, #B91C1C)"
                : "linear-gradient(to bottom, #00D4FF, #0EA5E9)",
            }}
          />
          <div>
            {isFiery ? (
              <>
                <ShinyText
                  text={sectionTitle}
                  className="text-lg md:text-3xl font-black uppercase tracking-tight"
                  style={{ fontFamily: "'Pacifico', 'Dancing Script', 'Brush Script MT', cursive" }}
                  color="#e5e5e5"
                  shineColor="#EF4444"
                  speed={4}
                  spread={120}
                  direction="left"
                  yoyo={true}
                  delay={0.5}
                />
                <div className="w-32 md:w-48 h-[2px] bg-gradient-to-r from-red-500 via-red-600 to-transparent mt-1 mb-1" />
              </>
            ) : (
              <p className="text-base md:text-lg font-bold text-white uppercase tracking-wide">
                {sectionTitle}
              </p>
            )}
            <p className={isFiery ? "text-xs md:text-sm text-red-200/70" : "text-xs text-secondaryTextColor mt-1"}>
              {sectionSubtitle}
            </p>
          </div>
        </div>

        <div className="hidden sm:flex items-center gap-2">
          <button
            type="button"
            className={`${navPrevClass} w-9 h-9 glass-badge rounded-full flex items-center justify-center text-white/70 hover:text-primaryBtn transition-all`}
          >
            <BsChevronLeft />
          </button>
          <button
            type="button"
            className={`${navNextClass} w-9 h-9 glass-badge rounded-full flex items-center justify-center text-white/70 hover:text-primaryBtn transition-all`}
          >
            <BsChevronRight />
          </button>
        </div>
      </div>

      {!isMovieDataLoading ? (
        <Swiper
          modules={[Navigation, A11y, FreeMode, Keyboard, Mousewheel]}
          navigation={{
            prevEl: `.${navPrevClass}`,
            nextEl: `.${navNextClass}`,
          }}
          freeMode={true}
          grabCursor={true}
          simulateTouch={true}
          mousewheel={{ forceToAxis: true, sensitivity: 1 }}
          keyboard={{ enabled: true, onlyInViewport: true }}
          spaceBetween={isFiery ? 18 : 14}
          slidesPerView={isFiery ? 1.15 : 1.15}
          breakpoints={{
            640: { slidesPerView: isFiery ? 1.5 : 1.8 },
            768: { slidesPerView: isFiery ? 2.0 : 2.25 },
            1024: { slidesPerView: isFiery ? 2.5 : 3.1 },
            1280: { slidesPerView: isFiery ? 3.0 : 3.7 },
          }}
        >
          {items.map((movie) => {
            const itemKey = getMediaItemKey(movie);

            return (
              <SwiperSlide key={itemKey}>
                <Link
                  to={
                    movie.media_type === "movie"
                      ? `/mov/${movie.tmdb_id}`
                      : `/ser/${movie.tmdb_id}`
                  }
                  className={
                    isFiery
                      ? "group relative block overflow-hidden rounded-[2rem] bg-bgColorSecondary border border-red-400/20 min-h-[320px] md:min-h-[380px] shadow-[0_30px_90px_rgba(220,38,38,0.25)] hover:shadow-[0_35px_100px_rgba(239,68,68,0.35)] transition-all duration-300"
                      : "group relative block overflow-hidden rounded-3xl bg-bgColorSecondary border border-white/[0.06] min-h-[210px]"
                  }
                >
                  <LazyLoadImage
                    src={movie.backdrop || movie.poster || posterPlaceholder}
                    effect="black-and-white"
                    alt={movie.title}
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    wrapperClassName="absolute inset-0 w-full h-full"
                  />
                  <div className={isFiery ? "absolute inset-0 bg-gradient-to-t from-black/95 via-black/30 to-transparent opacity-90 transition-opacity duration-300 group-hover:opacity-75" : "absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent opacity-80 transition-opacity duration-300 group-hover:opacity-50"} />

                  <div className={isFiery ? "relative z-10 flex h-full min-h-[320px] md:min-h-[380px] flex-col justify-between gap-2 p-6" : "relative z-10 flex h-full min-h-[210px] flex-col justify-between gap-2 p-4"}>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="glass-badge text-[0.6rem] px-2 py-1 rounded-full text-primaryBtn uppercase font-bold">
                          {movie.media_type === "movie" ? "Movie" : "Series"}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        {movie.rating ? (
                          <span className="glass-badge flex items-center gap-1 text-[0.65rem] px-2 py-1 rounded-full text-yellow-400 font-bold">
                            <PiStarFill />
                            {movie.rating.toFixed(1)}
                          </span>
                        ) : null}
                      </div>
                    </div>
                    {movie.title ? (
                      <p className={isFiery ? "line-clamp-2 text-2xl md:text-4xl font-black text-white tracking-tight drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)]" : "line-clamp-2 text-sm md:text-base font-bold text-white tracking-tight drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]"}>
                        {movie.title}
                      </p>
                    ) : null}
                  </div>
                </Link>
              </SwiperSlide>
            );
          })}
        </Swiper>
      ) : (
        <MovieCardSkeleton />
      )}
    </section>
  );
}
