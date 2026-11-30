// src/pages/Home.jsx
import React, { useState, useEffect } from "react";
import axios from "axios";
import HeroSlider from "../components/HomeHero";
import HomeSections from "../components/HomeSections";
import EditorsChoiceCarousel from "../components/EditorsChoiceCarousel";
import TinderSwipeCards from "../components/TinderSwipeCards";
import NewArrivalsCarousel from "../components/NewArrivalsCarousel";
import SEO from "../components/SEO";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { dedupeMediaItems } from "../utils/mediaItems";

const currentYear = new Date().getFullYear();

const getTimestamp = (value) => {
  const timestamp = value ? new Date(value).getTime() : 0;
  return Number.isFinite(timestamp) ? timestamp : 0;
};

const rankHeroItems = (items) => {
  return dedupeMediaItems(items)
    .filter((item) => item?.backdrop || item?.poster)
    .sort((firstItem, secondItem) => {
      const firstHasTrailer = firstItem.trailer_url ? 1 : 0;
      const secondHasTrailer = secondItem.trailer_url ? 1 : 0;
      if (firstHasTrailer !== secondHasTrailer) return secondHasTrailer - firstHasTrailer;

      const firstUpdated = getTimestamp(firstItem.updated_on);
      const secondUpdated = getTimestamp(secondItem.updated_on);
      if (firstUpdated !== secondUpdated) return secondUpdated - firstUpdated;

      const firstYear = Number(firstItem.release_year) || 0;
      const secondYear = Number(secondItem.release_year) || 0;
      const firstCurrentYearBoost = firstYear === currentYear ? 1 : 0;
      const secondCurrentYearBoost = secondYear === currentYear ? 1 : 0;
      if (firstCurrentYearBoost !== secondCurrentYearBoost) {
        return secondCurrentYearBoost - firstCurrentYearBoost;
      }
      if (firstYear !== secondYear) return secondYear - firstYear;

      return (secondItem.rating || 0) - (firstItem.rating || 0);
    });
};

const rankEditorsChoiceItems = (items) => {
  return dedupeMediaItems(items).sort((firstItem, secondItem) => {
    const firstPopularity = Number(firstItem.popularity) || 0;
    const secondPopularity = Number(secondItem.popularity) || 0;
    if (firstPopularity !== secondPopularity) return secondPopularity - firstPopularity;

    const firstHasTrailer = firstItem.trailer_url ? 1 : 0;
    const secondHasTrailer = secondItem.trailer_url ? 1 : 0;
    if (firstHasTrailer !== secondHasTrailer) return secondHasTrailer - firstHasTrailer;

    const firstRating = Number(firstItem.rating) || 0;
    const secondRating = Number(secondItem.rating) || 0;
    if (firstRating !== secondRating) return secondRating - firstRating;

    return getTimestamp(secondItem.updated_on) - getTimestamp(firstItem.updated_on);
  });
};

export default function Home() {
  const BASE = import.meta.env.VITE_BASE_URL; // Base Url for backend
  const SITENAME = import.meta.env.VITE_SITENAME;

  // States
  const [heroPopularMovies, setHeroPopularMovies] = useState([]);
  const [pinnedTrending, setPinnedTrending] = useState([]);
  const [editorsChoice, setEditorsChoice] = useState([]);
  const [trendingMovies, setTrendingMovies] = useState([]);
  const [trendingTv, setTrendingTv] = useState([]);
  const [freshMovies, setFreshMovies] = useState([]);
  const [freshTv, setFreshTv] = useState([]);
  const [kdramaPicks, setKdramaPicks] = useState([]);
  const [animePicks, setAnimePicks] = useState([]);
  const [isHeroLoading, setIsHeroLoading] = useState(true);
  const [isPinnedTrendingLoading, setIsPinnedTrendingLoading] = useState(true);
  const [isEditorsChoiceLoading, setIsEditorsChoiceLoading] = useState(true);
  const [isTrendingMoviesLoading, setIsTrendingMoviesLoading] = useState(true);
  const [isTrendingTvLoading, setIsTrendingTvLoading] = useState(true);
  const [isFreshMoviesLoading, setIsFreshMoviesLoading] = useState(true);
  const [isFreshTvLoading, setIsFreshTvLoading] = useState(true);
  const [isKdramaLoading, setIsKdramaLoading] = useState(true);
  const [isAnimeLoading, setIsAnimeLoading] = useState(true);

  useEffect(() => {
    setIsHeroLoading(true);
    window.scrollTo(0, 0);

    const heroParams = {
      sort_by: "updated_on:desc",
      page: 1,
      page_size: 30,
    };

    Promise.all([
      axios.get(`${BASE}/api/movies`, { params: heroParams }),
      axios.get(`${BASE}/api/tvshows`, { params: heroParams }),
    ])
      .then(([moviesResponse, tvResponse]) => {
        const heroItems = rankHeroItems([
          ...(moviesResponse.data.movies || []),
          ...(tvResponse.data.tv_shows || []),
        ]);

        setHeroPopularMovies(heroItems.slice(0, 10));
        setIsHeroLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching hero media:", error);
        setIsHeroLoading(false);
      });
  }, [BASE]);

  useEffect(() => {
    setIsPinnedTrendingLoading(true);

    axios
      .get(`${BASE}/api/trending`)
      .then((response) => {
        setPinnedTrending(dedupeMediaItems(response.data.results));
        setIsPinnedTrendingLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching pinned trending:", error);
        setIsPinnedTrendingLoading(false);
      });
  }, [BASE]);

  useEffect(() => {
    setIsEditorsChoiceLoading(true);

    axios
      .get(`${BASE}/api/editors-choice`, {
        params: {
          media_type: "all",
          page: 1,
          page_size: 40,
          min_rating: 6,
          min_files: 1,
        },
      })
      .then((response) => {
        setEditorsChoice(rankEditorsChoiceItems(response.data.results).slice(0, 20));
        setIsEditorsChoiceLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching editor picks:", error);
        setIsEditorsChoiceLoading(false);
      });
  }, [BASE]);

  useEffect(() => {
    setIsTrendingMoviesLoading(true);
    axios
      .get(`${BASE}/api/movies`, {
        params: {
          sort_by: "updated_on:desc",
          page: 1,
          page_size: 20,
        },
      })
      .then((response) => {
        setTrendingMovies(dedupeMediaItems(response.data.movies));
        setIsTrendingMoviesLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching trending movies:", error);
        setIsTrendingMoviesLoading(false);
      });
  }, [BASE]);

  useEffect(() => {
    setIsTrendingTvLoading(true);
    axios
      .get(`${BASE}/api/tvshows`, {
        params: {
          sort_by: "updated_on:desc",
          page: 1,
          page_size: 20,
        },
      })
      .then((response) => {
        setTrendingTv(dedupeMediaItems(response.data.tv_shows));
        setIsTrendingTvLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching trending TV shows:", error);
        setIsTrendingTvLoading(false);
      });
  }, [BASE]);

  useEffect(() => {
    setIsFreshMoviesLoading(true);
    axios
      .get(`${BASE}/api/movies`, {
        params: {
          sort_by: "release_year:desc",
          page: 1,
          page_size: 20,
        },
      })
      .then((response) => {
        setFreshMovies(dedupeMediaItems(response.data.movies));
        setIsFreshMoviesLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching fresh movies:", error);
        setIsFreshMoviesLoading(false);
      });
  }, [BASE]);

  useEffect(() => {
    setIsFreshTvLoading(true);
    axios
      .get(`${BASE}/api/tvshows`, {
        params: {
          sort_by: "release_year:desc",
          page: 1,
          page_size: 20,
        },
      })
      .then((response) => {
        setFreshTv(dedupeMediaItems(response.data.tv_shows));
        setIsFreshTvLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching fresh TV shows:", error);
        setIsFreshTvLoading(false);
      });
  }, [BASE]);

  useEffect(() => {
    setIsKdramaLoading(true);
    axios
      .get(`${BASE}/api/collections/kdrama`, {
        params: {
          page: 1,
          page_size: 20,
        },
      })
      .then((response) => {
        setKdramaPicks(dedupeMediaItems(response.data.results));
        setIsKdramaLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching K-drama picks:", error);
        setIsKdramaLoading(false);
      });
  }, [BASE]);

  useEffect(() => {
    setIsAnimeLoading(true);
    axios
      .get(`${BASE}/api/collections/anime`, {
        params: {
          page: 1,
          page_size: 20,
        },
      })
      .then((response) => {
        setAnimePicks(dedupeMediaItems(response.data.results));
        setIsAnimeLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching anime picks:", error);
        setIsAnimeLoading(false);
      });
  }, [BASE]);

  return (
    <div>
      <ToastContainer style={{ fontSize: "0.8rem" }} />
      {/* SEO SECTION */}
      <SEO
        title={SITENAME}
        description={`Discover a world of entertainment where every show, movie, and exclusive content takes you on a journey beyond the screen. ${SITENAME} offers endless options for every mood, helping you relax, escape, and imagine more. Stream your favorites, dream big, and repeat the experience, only with ${SITENAME}.`}
        name={SITENAME}
        type="text/html"
        keywords="watch movies online, watch hd movies, watch full movies, streaming movies online, free streaming movie, watch movies free, watch hd movies online, watch series online, watch hd series free, free tv series, free movies online, tv online, tv links, tv links movies, free tv shows, watch tv shows online, watch tv shows online free, free hd movies, New Movie Releases, Top Movies of the Year, Watch Movies Online, Streaming Services, Movie Reviews, Upcoming Films, Best Movie Scenes, Classic Movies, HD Movie Streaming, Film Trailers, Action Movies, Drama Films, Comedy Movies, Sci-Fi Films, Horror Movie Picks, Family-Friendly Movies, Award-Winning Films, Movie Recommendations, Cinematic Experiences, Behind-the-Scenes, Director Spotlights, Actor Interviews, Film Festivals, Cult Classics, Top Box Office Hits, Celebrity News, Movie Soundtracks, Oscar-Winning Movies, Movie Trivia, Exclusive Film Content, Best Cinematography, Must-Watch Movies, Film Industry News, Filmmaking Tips, Top Movie Blogs, Latest Movie Gossip, Interactive Movie Quizzes, Red Carpet Moments, IMDb Ratings, Movie Fan Communities, fmovies, fmovies.to, fmovies to, fmovies is, fmovie, free movies, online movie, movie online, free movies online, watch movies online free, free hd movies, watch movies online"
        link={`https://${SITENAME}.com`}
      />

      {/* HEADER - Hero and boxoffice */}
      <div className="col-span-1 lg:col-span-2 -mx-3 md:-mx-10 -mt-3 md:-mt-10">
        <HeroSlider
          movieData={heroPopularMovies}
          isMovieDataLoading={isHeroLoading}
          dataType="heroPopularMovies"
          sliderTypePrev="slideHeroTrendingMovies-prev"
          sliderTypeNext="slideHeroTrendingMovies-next"
        />
      </div>
      <div className="px-0 md:px-6 lg:px-10 mt-6 md:mt-10 mb-16 md:mb-20">
      {pinnedTrending.length > 0 && (
        <TinderSwipeCards
          movieData={pinnedTrending}
          sectionTitle="On High Demand"
          sectionSubtitle="Swipe through the hottest picks"
        />
      )}
      </div>
      {/* Editor's Choice Section */}
      <EditorsChoiceCarousel
        movieData={editorsChoice}
        isMovieDataLoading={isEditorsChoiceLoading}
        navPrevClass="editorsChoicePrev"
        navNextClass="editorsChoiceNext"
      />
      <NewArrivalsCarousel
        movieData={freshMovies}
        isMovieDataLoading={isFreshMoviesLoading}
        sectionTitle="Movies — Fresh from Oven"
        sectionSubtitle="The newest releases, hot off the press."
        sectionSeeMoreButtonLink="/Movies"
        navPrevClass="freshMoviesPrev"
        navNextClass="freshMoviesNext"
      />
      <NewArrivalsCarousel
        movieData={freshTv}
        isMovieDataLoading={isFreshTvLoading}
        sectionTitle="Series — Hot Off the Press"
        sectionSubtitle="Brand new seasons, just dropped."
        sectionSeeMoreButtonLink="/Series"
        navPrevClass="freshSeriesPrev"
        navNextClass="freshSeriesNext"
      />
      <NewArrivalsCarousel
        movieData={kdramaPicks}
        isMovieDataLoading={isKdramaLoading}
        sectionTitle="K-Drama Spotlight"
        navPrevClass="kdramaSpotlightPrev"
        navNextClass="kdramaSpotlightNext"
        accentColor="#ff4fa3"
        accentColorEnd="#ff8ac7"
      />
      <NewArrivalsCarousel
        movieData={animePicks}
        isMovieDataLoading={isAnimeLoading}
        sectionTitle="Anime Spotlight"
        navPrevClass="animeSpotlightPrev"
        navNextClass="animeSpotlightNext"
        accentColor="#facc15"
        accentColorEnd="#f59e0b"
      />
      {/* Home Announcements */}
      {/* Trending Movies Section */}
      <HomeSections
        movieData={trendingMovies}
        isMovieDataLoading={isTrendingMoviesLoading}
        sectionTitle="Latest Movies Additions"
        sectionSeeMoreButtonLink="/Movies"
        dataType="latestMovies"
      />
      {/* Trending TV SHOWS Section */}
      <HomeSections
        movieData={trendingTv}
        isMovieDataLoading={isTrendingTvLoading}
        sectionTitle="Latest Series Additions"
        sectionSeeMoreButtonLink="/Series"
        dataType="latestTv"
      />
    </div>
  );
}
