import { Link } from "react-router-dom";
import MovieCard from "./MovieCard";
import "react-lazy-load-image-component/src/effects/black-and-white.css";
import { BiArrowFromLeft } from "react-icons/bi";
import MovieCardSkeleton from "./MovieCardSkeleton";
import { dedupeMediaItems, getMediaItemKey } from "../utils/mediaItems";

export default function HomeSections(props) {
  const movieData = dedupeMediaItems(props.movieData);

  return (
    <>
      {/* Section header */}
      <div className="mt-10 md:mt-16 flex items-center gap-4 mb-6">
        {/* Left accent — gradient bar */}
        <div
          className="w-1 h-7 rounded-full flex-shrink-0"
          style={{ background: "linear-gradient(to bottom, #00D4FF, #0EA5E9)" }}
        />
        <p className="text-base md:text-lg font-bold text-white uppercase tracking-wide">
          {props.sectionTitle}
        </p>
      </div>

      {/* Grid */}
      <div>
        {!props.isMovieDataLoading ? (
          <>
            <div className="grid gap-x-2 gap-y-6 grid-cols-2 md:grid-cols-3 bsmmd:grid-cols-4 lg:grid-cols-5 blgxl:grid-cols-6 xl:grid-cols-7">
              {movieData.map((movie) => (
                <MovieCard key={getMediaItemKey(movie)} movie={movie} />
              ))}
            </div>
            {props.sectionSeeMoreButtonLink && (
              <div className="flex justify-center mt-10">
                <Link
                  to={props.sectionSeeMoreButtonLink}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-medium text-primaryBtn/70 hover:text-primaryBtn transition-all duration-200"
                  style={{
                    background: "rgba(0,212,255,0.05)",
                    border: "1px solid rgba(0,212,255,0.15)",
                  }}
                >
                  <span>See all {props.sectionTitle}</span>
                  <BiArrowFromLeft className="text-sm" />
                </Link>
              </div>
            )}
          </>
        ) : (
          <MovieCardSkeleton />
        )}
      </div>
    </>
  );
}
