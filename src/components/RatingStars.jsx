import { Star } from 'lucide-react'

export default function RatingStars({ rating = 5, count = null, size = 14, className = '' }) {
  const rounded = Math.round(rating)
  return (
    <div className={`inline-flex items-center gap-1 ${className}`}>
      <div className="flex items-center gap-0.5" aria-label={`Rated ${rating} out of 5`}>
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={size}
            className={
              star <= rounded
                ? 'fill-[#D4A259] text-[#D4A259]'
                : 'fill-transparent text-[#CFC6B8]'
            }
          />
        ))}
      </div>
      {count !== null && (
        <span className="text-xs font-medium text-[#546E7A] ml-0.5">({count})</span>
      )}
    </div>
  )
}
