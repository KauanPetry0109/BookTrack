import { Star } from 'lucide-react'

export default function RatingStars({ value = 0, onChange, size = 16, label = 'Avaliação pessoal' }) {
  return <div className={`rating-stars ${onChange ? 'rating-interactive' : ''}`} role={onChange ? 'group' : 'img'} aria-label={`${label}: ${value} de 5 estrelas`}>
    {[1, 2, 3, 4, 5].map((star) => <button key={star} type="button" className={`star-button ${star <= value ? 'filled' : ''}`} aria-label={`${star} ${star === 1 ? 'estrela' : 'estrelas'}`} disabled={!onChange} onClick={() => onChange?.(star)}>
      <Star size={size} fill={star <= value ? 'currentColor' : 'none'} strokeWidth={1.8} />
    </button>)}
  </div>
}
