import { Link } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, A11y, FreeMode, Keyboard, Mousewheel } from "swiper/modules";
import MovieCard from "./MovieCard";
import MovieCardSkeleton from "./MovieCardSkeleton";
import ShinyText from "./ShinyText";
import { BsChevronLeft, BsChevronRight } from "react-icons/bs";
import { BiArrowFromLeft } from "react-icons/bi";
import "swiper/css";
import "swiper/css/free-mode";
import { dedupeMediaItems, getMediaItemKey } from "../utils/mediaItems";

export default function NewArrivalsCarousel({
  movieData,
  isMovieDataLoading,
  sectionTitle,
  sectionSubtitle,
  sectionSeeMoreButtonLink,
  navPrevClass,
  navNextClass,
  accentColor = "#00D4FF",
  accentColorEnd = "#0EA5E9",
}) {
  const items = dedupeMediaItems(movieData);

  return (
    <section className="mt-10 md:mt-16">
      {/* Section header */}
      <div className="flex items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-4 min-w-0">
          <div
            className="w-1 h-7 rounded-full flex-shrink-0"
            style={{
              background: `linear-gradient(to bottom, ${accentColor}, ${accentColorEnd})`,
            }}
          />
          <div className="min-w-0">
            <ShinyText
              text={sectionTitle}
              className="text-base md:text-lg font-bold uppercase tracking-wide whitespace-nowrap overflow-hidden text-ellipsis block"
              color="#e5e5e5"
              shineColor={accentColor}
              speed={2.5}
              spread={120}
              direction="left"
            />
            {sectionSubtitle ? (
              <p className="text-xs text-secondaryTextColor mt-1">
                {sectionSubtitle}
              </p>
            ) : null}
          </div>
        </div>

        <div className="hidden sm:flex items-center gap-2 flex-shrink-0">
          <button
            type="button"
            aria-label="Previous"
            className={`${navPrevClass} w-9 h-9 glass-badge rounded-full flex items-center justify-center text-white/70 hover:text-primaryBtn transition-all`}
          >
            <BsChevronLeft />
          </button>
          <button
            type="button"
            aria-label="Next"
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
          spaceBetween={12}
          slidesPerView={2}
          breakpoints={{
            480: { slidesPerView: 2.4 },
            640: { slidesPerView: 3 },
            768: { slidesPerView: 4 },
            1024: { slidesPerView: 5 },
            1280: { slidesPerView: 6 },
            1440: { slidesPerView: 7 },
          }}
        >
          {items.map((movie) => (
            <SwiperSlide
              key={getMediaItemKey(movie)}
              className="!h-auto"
            >
              <MovieCard movie={movie} />
            </SwiperSlide>
          ))}
        </Swiper>
      ) : (
        <MovieCardSkeleton />
      )}

      {sectionSeeMoreButtonLink ? (
        <div className="flex justify-center mt-8">
          <Link
            to={sectionSeeMoreButtonLink}
            className="flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-medium text-primaryBtn/70 hover:text-primaryBtn transition-all duration-200"
            style={{
              background: `${accentColor}0D`,
              border: `1px solid ${accentColor}26`,
            }}
          >
            <span>See all {sectionTitle}</span>
            <BiArrowFromLeft className="text-sm" />
          </Link>
        </div>
      ) : null}
    </section>
  );
}
