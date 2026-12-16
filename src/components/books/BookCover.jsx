import { BookOpen } from 'lucide-react'

export default function BookCover({ src, title, className = '' }) {
  return <div className={`book-cover ${className}`}>
    {src ? <img src={src} alt={`Capa de ${title}`} loading="lazy" onError={(event) => { event.currentTarget.style.display = 'none'; event.currentTarget.nextElementSibling.hidden = false }} /> : null}
    <div className="cover-fallback" hidden={Boolean(src)}><BookOpen size={27} strokeWidth={1.4} /><span>{title}</span></div>
  </div>
}
