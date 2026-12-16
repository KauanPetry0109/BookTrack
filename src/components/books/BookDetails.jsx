import { Building2, CalendarDays, FileText, UserRound } from 'lucide-react'
import BookCover from './BookCover.jsx'

export default function BookDetails({ book }) {
  const description = (book.description || 'Este livro ainda não possui uma descrição disponível.')
    .replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
  return <section className="book-details-panel">
    <BookCover src={book.thumbnail} title={book.title} className="detail-cover" />
    <div className="detail-description"><span className="eyebrow">SOBRE O LIVRO</span><h2>{book.title}</h2>
      <p className="detail-author"><UserRound size={16} />{book.authors?.join(', ') || 'Autor não informado'}</p>
      <p className="description-text">{description}</p>
      <div className="metadata-grid"><div><Building2 size={16} /><span>Editora</span><strong>{book.publisher || 'Não informada'}</strong></div>
        <div><CalendarDays size={16} /><span>Publicação</span><strong>{book.publishedDate || 'Não informada'}</strong></div>
        <div><FileText size={16} /><span>Páginas</span><strong>{book.pageCount || 'Não informado'}</strong></div></div>
    </div>
  </section>
}
