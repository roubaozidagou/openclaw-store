export default function PackagesLoading() {
  return (
    <div className="min-h-screen bg-gray-50 pt-14 md:pt-14">
      {/* Header Skeleton */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
          <div className="h-8 w-48 bg-gray-200 rounded-lg animate-pulse mb-2" />
          <div className="h-5 w-72 bg-gray-100 rounded-lg animate-pulse" />
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* Search Skeleton */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6 sm:mb-8">
          <div className="flex-1 h-12 bg-gray-100 rounded-xl animate-pulse" />
        </div>

        {/* Categories Skeleton */}
        <div className="flex gap-2 mb-8">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-9 w-16 bg-gray-100 rounded-full animate-pulse" />
          ))}
        </div>

        {/* Products Grid Skeleton */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="bg-white rounded-2xl shadow-sm overflow-hidden animate-pulse">
              <div className="h-1.5 bg-gray-100" />
              <div className="p-5 sm:p-6">
                <div className="h-5 w-3/4 bg-gray-100 rounded mb-3" />
                <div className="h-4 w-full bg-gray-50 rounded mb-2" />
                <div className="h-3 w-1/2 bg-gray-50 rounded mb-4" />
                <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                  <div className="h-6 w-16 bg-gray-100 rounded" />
                  <div className="h-5 w-12 bg-gray-50 rounded" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
