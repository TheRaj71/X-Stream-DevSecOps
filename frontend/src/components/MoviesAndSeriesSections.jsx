import React, { useState } from "react";
import MovieCard from "./MovieCard";
import MovieCardSkeleton from "./MovieCardSkeleton"
import { dedupeMediaItems, getMediaItemKey } from "../utils/mediaItems";

export default function HomeSection(props) {
  const hasGenreFilters = Boolean(props.genreOptions?.length);
  const [isGenreFilterOpen, setIsGenreFilterOpen] = useState(false);
  const movieData = dedupeMediaItems(props.movieData);

  return (
    <>
      {/* Title */}
      <div className="mt-[5rem] flex items-center flex-wrap gap-5 text-primaryTextColor pb-[1.5rem]">
        <div className="pl-[1rem] border-l-2 border-primaryBtn">
          <p className="text-[0.8rem] uppercase font-bold sm:text-[1rem]">
            {props.sectionTitle}
          </p>
        </div>

        <div className="flex items-center flex-wrap gap-8 text-secondaryTextColor">
          {(props.dataType === "movies" || props.dataType === "series") && (
            <div className="flex items-center gap-2 flex-wrap justify-start">
              {[
                { name: "Latest", value: "updated_on" },
                { name: "Top Rated", value: "rating" },
                { name: "New", value: "release_year" },
              ].map((item, index) => (
                <button
                  key={index}
                  onClick={() => {
                    props.setMovieFilterVal(item.value);
                    props.setMovieFilter(item.value);
                    props.onFilterChange?.();
                  }}
                  className={
                    item.value === props.movieFilterVal
                      ? "py-2 px-2 bg-secondaryTextColor rounded-full text-bgColor text-xs flex-grow transition-all duration-300 ease-in-out hover:bg-primaryTextColor sm:text-sm sm:px-4"
                      : "py-2 px-2 bg-bgColorSecondary rounded-full text-secondaryTextColor text-xs transition-all duration-300 ease-in-out hover:bg-primaryTextColor flex-grow hover:text-bgColor sm:text-sm sm:px-4"
                  }
                >
                  {item.name}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {hasGenreFilters && (
        <div className="mb-8">
          {/* Collapsible Header */}
          <button
            onClick={() => setIsGenreFilterOpen(!isGenreFilterOpen)}
            className="w-full group"
          >
            <div className="flex items-center justify-between px-6 py-4 rounded-2xl bg-gradient-to-r from-bgColorSecondary/40 to-bgColorSecondary/20 border border-white/[0.08] backdrop-blur-xl hover:border-white/[0.12] transition-all duration-500 ease-out">
              <div className="flex items-center gap-3">
                <div className="w-1 h-6 bg-gradient-to-b from-primaryBtn to-primaryBtn/50 rounded-full"></div>
                <div className="text-left">
                  <p className="text-primaryTextColor text-base font-semibold tracking-tight">
                    Filter by Genre
                  </p>
                  {props.selectedGenres?.length > 0 && (
                    <p className="text-primaryBtn text-xs mt-0.5 font-medium">
                      {props.selectedGenres.length} selected
                    </p>
                  )}
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                {props.selectedGenres?.length > 0 && (
                  <span className="px-3 py-1.5 bg-primaryBtn/10 text-primaryBtn text-xs font-semibold rounded-full border border-primaryBtn/20">
                    {props.selectedGenres.length}
                  </span>
                )}
                <svg
                  className={`w-5 h-5 text-secondaryTextColor transition-transform duration-500 ease-out ${
                    isGenreFilterOpen ? "rotate-180" : ""
                  }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </div>
            </div>
          </button>

          {/* Expandable Content */}
          <div
            className={`overflow-hidden transition-all duration-500 ease-out ${
              isGenreFilterOpen ? "max-h-[800px] opacity-100 mt-3" : "max-h-0 opacity-0"
            }`}
          >
            <div className="rounded-2xl bg-gradient-to-br from-bgColorSecondary/30 to-bgColorSecondary/10 border border-white/[0.06] backdrop-blur-xl p-6 space-y-5">
              {/* Controls Row */}
              <div className="flex items-center justify-between gap-4 flex-wrap pb-4 border-b border-white/[0.06]">
                <div className="text-xs text-secondaryTextColor">
                  Pick one or combine multiple genres
                </div>

                <div className="flex items-center gap-2">
                  {/* Genre Mode Toggle */}
                  <div className="flex items-center gap-1 p-1 rounded-xl bg-bgColor/60 border border-white/[0.06]">
                    {["any", "all"].map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => props.setGenreMode?.(mode)}
                        className={`
                          px-4 py-2 rounded-lg text-xs font-semibold capitalize transition-all duration-300 ease-out
                          ${
                            props.genreMode === mode
                              ? "bg-primaryBtn text-bgColor shadow-lg shadow-primaryBtn/20"
                              : "text-secondaryTextColor hover:text-primaryTextColor"
                          }
                        `}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>

                  {/* Clear Button */}
                  {props.selectedGenres?.length > 0 && (
                    <button
                      type="button"
                      onClick={props.onClearGenres}
                      className="px-4 py-2 rounded-xl bg-bgColor/60 border border-white/[0.06] text-secondaryTextColor text-xs font-medium hover:text-primaryTextColor hover:border-white/[0.12] transition-all duration-300"
                    >
                      Clear All
                    </button>
                  )}
                </div>
              </div>

              {/* Genre Pills */}
              <div className="flex items-center gap-2.5 flex-wrap">
                {props.genreOptions.map((genre) => {
                  const isSelected = props.selectedGenres?.includes(genre);
                  return (
                    <button
                      key={genre}
                      type="button"
                      onClick={() => props.onToggleGenre?.(genre)}
                      className={`
                        group relative px-5 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 ease-out
                        ${
                          isSelected
                            ? "bg-gradient-to-r from-primaryBtn to-primaryBtn/90 text-bgColor shadow-lg shadow-primaryBtn/25 scale-[1.02]"
                            : "bg-bgColor/60 text-secondaryTextColor border border-white/[0.08] hover:border-primaryBtn/40 hover:text-primaryTextColor hover:scale-[1.02] hover:shadow-md"
                        }
                      `}
                    >
                      {genre}
                      {isSelected && (
                        <span className="absolute -top-1 -right-1 w-4 h-4 bg-green-400 rounded-full flex items-center justify-center">
                          <svg className="w-2.5 h-2.5 text-bgColor" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Movies, series, and all other sections */}
      <div>
        {!props.isMovieDataLoading ? (
          <div className="relative">
            <div className="grid gap-x-2 gap-y-6 grid-cols-2 md:grid-cols-3 bsmmd:grid-cols-4 lg:grid-cols-5 blgxl:grid-cols-6 xl:grid-cols-7">
              {movieData.map(
                (movie) =>
                    <MovieCard key={getMediaItemKey(movie)} movie={movie} />
              )}
            </div>
          </div>
        ) : (
          <MovieCardSkeleton />
        )}
      </div>
    </>
  );
}

