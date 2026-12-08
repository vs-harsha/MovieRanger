const SkeletonLoader = ({ count = 6, variant = 'default' }) => {
  const cards = Array.from({ length: count }, (_, i) => i)

  if (variant === 'banner') {
    return (
      <div className="relative h-screen mt-12 bg-card animate-pulse">
        <div className="absolute inset-0 bg-gradient-to-r from-card via-surface to-card" />
      </div>
    )
  }

  if (variant === 'detail') {
    return (
      <div className="space-y-8 mt-32 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="h-96 bg-card rounded-xl animate-pulse" />
        <div className="space-y-4">
          <div className="h-10 bg-card rounded-lg animate-pulse w-2/3" />
          <div className="h-6 bg-card rounded-lg animate-pulse w-1/2" />
          <div className="h-4 bg-card rounded-lg animate-pulse w-full" />
          <div className="h-4 bg-card rounded-lg animate-pulse w-full" />
        </div>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 mt-32 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {cards.map((i) => (
        <div key={i} className="bg-card rounded-xl overflow-hidden animate-pulse">
          <div className="aspect-[2/3] bg-surface" />
          <div className="p-4 space-y-3">
            <div className="h-4 bg-surface rounded w-3/4" />
            <div className="h-3 bg-surface rounded w-1/2" />
            <div className="h-3 bg-surface rounded" />
          </div>
        </div>
      ))}
    </div>
  )
}

export default SkeletonLoader
