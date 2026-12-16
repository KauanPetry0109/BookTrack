import { Link } from 'react-router-dom'
import { Heart, Trash2 } from 'lucide-react'
import { STATUS_LABELS } from '../../utils/bookHelpers.js'
import BookCover from './BookCover.jsx'
import ReadingProgress from './ReadingProgress.jsx'
import RatingStars from './RatingStars.jsx'

export default function BookCard({ book, onFavorite, onRemove, variant = 'grid' }) {
  return <article className={`book-card ${variant === 'list' ? 'book-card-list' : ''}`}>
    <Link to={`/livro/${book.id}`} className="book-card-main" aria-label={`Ver detalhes de ${book.title}`}>
      <BookCover src={book.thumbnail} title={book.title} className="card-cover" />
      <div className="book-card-copy"><span className={`status-pill status-${book.status}`}>{STATUS_LABELS[book.status]}</span>
        <h3>{book.title}</h3><p className="book-author">{book.authors?.join(', ') || 'Autor não informado'}</p>
        {book.rating > 0 && <div className="card-rating"><RatingStars value={book.rating} size={13} /><span>{book.rating.toFixed(1)}</span></div>}
        {book.status !== 'want-to-read' && <ReadingProgress book={book} compact />}
      </div>
    </Link>
    <div className="book-card-actions">
      <button className={`icon-button favorite-button ${book.favorite ? 'is-favorite' : ''}`} aria-label={book.favorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'} onClick={() => onFavorite?.(book)}><Heart size={17} fill={book.favorite ? 'currentColor' : 'none'} /></button>
      {onRemove && <button className="icon-button remove-button" aria-label={`Remover ${book.title}`} onClick={() => onRemove(book)}><Trash2 size={16} /></button>}
    </div>
  </article>
}
