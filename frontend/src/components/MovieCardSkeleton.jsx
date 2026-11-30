const MovieCardSkeleton = () => {
  return (
    <div className="grid gap-x-2 gap-y-6 grid-cols-2 md:grid-cols-3 bsmmd:grid-cols-4 lg:grid-cols-5 blgxl:grid-cols-6 xl:grid-cols-7">
      {[...Array(14)].map((_, index) => (
        <div key={index} className="relative">
          {/* Poster */}
          <div className="skeleton aspect-[9/13.5] w-full rounded-2xl" />

          {/* Title */}
          <div className="mt-2.5 px-0.5 space-y-1.5">
            <div className="skeleton h-3.5 w-3/4 rounded-full" />
            <div className="flex items-center justify-between">
              <div className="skeleton h-3 w-10 rounded-full" />
              <div className="skeleton h-4 w-12 rounded-full" />
            </div>
          </div>

          {/* Rating badge placeholder */}
          <div className="skeleton absolute top-2.5 left-2.5 h-6 w-12 rounded-full" />

          {/* Language badge placeholder */}
          <div className="skeleton absolute top-2.5 right-2.5 h-6 w-10 rounded-full" />
        </div>
      ))}
    </div>
  );
};

export default MovieCardSkeleton;
