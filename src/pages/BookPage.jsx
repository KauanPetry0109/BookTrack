import { useEffect, useState } from 'react'
import { ArrowLeft, Check, Heart, Save } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { useBooks } from '../hooks/useBooks.js'
import { useToast } from '../components/common/Toast.jsx'
import BookDetails from '../components/books/BookDetails.jsx'
import ReadingProgress from '../components/books/ReadingProgress.jsx'
import RatingStars from '../components/books/RatingStars.jsx'
import EmptyState from '../components/common/EmptyState.jsx'
import { STATUS_LABELS } from '../utils/bookHelpers.js'

export default function BookPage() {
  const { id } = useParams()
  const { books, updateBook } = useBooks()
  const notify = useToast()
  const book = books.find((item) => item.id === id)
  const [status, setStatus] = useState(book?.status || 'want-to-read')
  const [currentPage, setCurrentPage] = useState(String(book?.currentPage || 0))
  const [rating, setRating] = useState(book?.rating || 0)

  useEffect(() => {
    if (book) { setStatus(book.status); setCurrentPage(String(book.currentPage || 0)); setRating(book.rating || 0) }
  }, [book])

  if (!book) return <div className="page-stack"><EmptyState title="Não encontramos esse livro" description="Ele pode ter sido removido da sua biblioteca." action={<Link to="/biblioteca" className="button button-outline">Voltar para a biblioteca</Link>} /></div>

  const save = async (event) => {
    event.preventDefault()
    let page = Number(currentPage)
    if (!Number.isInteger(page) || page < 0) { notify('Informe um número inteiro de página, igual ou maior que zero.', 'info'); return }
    if (book.pageCount && page > book.pageCount) { notify(`A página atual não pode passar de ${book.pageCount}.`, 'info'); return }
    if (status === 'completed' && book.pageCount) page = book.pageCount
    try {
      await updateBook(book.id, { status, currentPage: page, rating })
      setCurrentPage(String(page))
      notify('Informações do livro atualizadas.')
    } catch (error) {
      notify(error.message, 'info')
    }
  }

  const completeBook = async () => {
    const page = book.pageCount || Number(currentPage) || 0
    try {
      await updateBook(book.id, { status: 'completed', currentPage: page })
      setStatus('completed')
      setCurrentPage(String(page))
      notify('Leitura marcada como concluída.')
    } catch (error) {
      notify(error.message, 'info')
    }
  }
  const toggleFavorite = async () => {
    try {
      await updateBook(book.id, { favorite: !book.favorite })
      notify(book.favorite ? 'Livro removido dos favoritos.' : 'Livro adicionado aos favoritos.')
    } catch (error) {
      notify(error.message, 'info')
    }
  }
  const parsedPage = Number(currentPage)

  return <div className="page-stack book-page"><Link className="back-link" to="/biblioteca"><ArrowLeft size={16} /> Voltar para a biblioteca</Link>
    <BookDetails book={book} />
    <section className="reading-panel"><div className="reading-panel-heading"><div><span className="eyebrow">SUA LEITURA</span><h2>Acompanhe seu progresso</h2></div><span className={`status-pill status-${book.status}`}>{STATUS_LABELS[book.status]}</span></div><ReadingProgress book={book} /></section>
    <form className="book-edit-panel" onSubmit={save}><div className="section-heading"><div><span className="eyebrow">ACOMPANHAMENTO PESSOAL</span><h2>Atualize sua leitura</h2></div><button type="button" className={`button ${book.favorite ? 'button-favorite-active' : 'button-outline'}`} onClick={toggleFavorite}><Heart size={16} fill={book.favorite ? 'currentColor' : 'none'} />{book.favorite ? 'Nos favoritos' : 'Adicionar favorito'}</button></div>
      <div className="edit-fields"><label className="field-label">Status de leitura<select value={status} onChange={(event) => setStatus(event.target.value)}><option value="want-to-read">Quero ler</option><option value="reading">Lendo</option><option value="completed">Concluído</option></select></label>
        <label className="field-label">Página atual<input type="number" inputMode="numeric" min="0" step="1" max={book.pageCount || undefined} value={currentPage} onChange={(event) => setCurrentPage(event.target.value)} aria-describedby="page-hint" /><small id="page-hint">{book.pageCount ? `de ${book.pageCount} páginas` : 'Total de páginas não informado'}</small></label>
        <div className="field-label rating-field"><span>Sua avaliação</span><RatingStars value={rating} onChange={setRating} size={22} /><small>{rating ? `${rating} de 5 estrelas` : 'Ainda não avaliado'}</small></div>
      </div>
      {book.pageCount > 0 && parsedPage >= book.pageCount && status !== 'completed' && <div className="completion-hint"><Check size={16} /><span>Você chegou à última página.</span><button type="button" onClick={completeBook}>Marcar como concluído</button></div>}
      <div className="form-actions"><button className="button button-primary" type="submit"><Save size={16} /> Salvar alterações</button></div>
    </form>
  </div>
}
