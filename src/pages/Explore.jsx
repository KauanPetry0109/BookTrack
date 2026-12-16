import { useState } from 'react'
import { BookPlus, Check, Eye, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { searchGoogleBooks } from '../services/googleBooks.js'
import { makeBook } from '../utils/bookHelpers.js'
import { useBooks } from '../hooks/useBooks.js'
import { useToast } from '../components/common/Toast.jsx'
import BookSearch from '../components/books/BookSearch.jsx'
import BookCover from '../components/books/BookCover.jsx'
import EmptyState from '../components/common/EmptyState.jsx'
import LoadingSpinner from '../components/common/LoadingSpinner.jsx'

function cleanText(value = '') { return value.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim() }

function ResultCard({ volume, onAdd, added, onDetails }) {
  const info = volume.volumeInfo || {}
  const cover = (info.imageLinks?.thumbnail || info.imageLinks?.smallThumbnail || '').replace('http://', 'https://')
  return <article className="result-card"><BookCover src={cover} title={info.title || 'Livro'} className="result-cover" />
    <div className="result-copy"><span className="result-year">{info.publishedDate?.slice(0, 4) || 'PUBLICAÇÃO NÃO INFORMADA'}</span><h2>{info.title || 'Título não informado'}</h2><p className="book-author">{info.authors?.join(', ') || 'Autor não informado'}</p>
      <p className="result-meta">{info.publisher || 'Editora não informada'}{info.pageCount ? ` · ${info.pageCount} páginas` : ''}</p><p className="result-description">{cleanText(info.description) || 'Sem descrição disponível para este título.'}</p>
      <div className="result-actions"><button className="button button-primary" onClick={() => onAdd(volume)} disabled={added}>{added ? <><Check size={16} /> Na biblioteca</> : <><BookPlus size={16} /> Adicionar à biblioteca</>}</button><button className="button button-quiet" onClick={() => onDetails(volume)}><Eye size={16} /> Detalhes</button></div>
    </div></article>
}

export default function Explore() {
  const [input, setInput] = useState('')
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [details, setDetails] = useState(null)
  const { books, addBook } = useBooks()
  const notify = useToast()

  const load = async (searchQuery, offset = 0) => {
    if (!searchQuery.trim()) { setError('Digite um título ou autor para começar a busca.'); return }
    if (loading) return
    if (!offset) { setResults([]); setTotal(0); setQuery(searchQuery.trim()) }
    setLoading(true); setError('')
    try {
      const data = await searchGoogleBooks(searchQuery.trim(), offset)
      setResults((current) => offset ? [...current, ...data.items] : data.items)
      setTotal(data.totalItems); setQuery(searchQuery.trim())
    } catch (requestError) { setError(requestError.message || 'Ocorreu um erro ao pesquisar. Tente novamente.') }
    finally { setLoading(false) }
  }

  const handleAdd = async (volume) => {
    try {
      const didAdd = await addBook(makeBook(volume))
      notify(didAdd ? 'Livro adicionado à sua biblioteca.' : 'Este livro já está na sua biblioteca.', didAdd ? 'success' : 'info')
    } catch (error) {
      notify(error.message, 'info')
    }
  }

  const detailInfo = details?.volumeInfo || {}
  return <div className="page-stack explore-page">
    <section className="explore-banner"><span className="eyebrow">CATÁLOGO GOOGLE BOOKS</span><h1>Qual será a próxima história?</h1><p>Pesquise entre milhões de livros e encontre algo que combine com seu momento.</p><BookSearch value={input} onChange={setInput} onSubmit={() => load(input)} submitting={loading} placeholder="Título, autor ou assunto..." label="Pesquisar no Google Books" /></section>
    <div className="results-heading"><div><span className="eyebrow">{query ? 'RESULTADOS DA BUSCA' : 'COMECE A DESCOBRIR'}</span><h2>{query ? `Livros para “${query}”` : 'Explore o catálogo'}</h2></div>{query && !loading && <span className="results-count">{total.toLocaleString('pt-BR')} resultados</span>}</div>
    {error && <div className="inline-error" role="alert"><span>{error}</span><button onClick={() => load(query || input)}>Tentar novamente</button></div>}
    {loading && results.length === 0 && <LoadingSpinner label="Buscando livros no Google Books..." />}
    {!loading && !error && results.length === 0 && <EmptyState title={query ? 'Nenhum livro encontrado' : 'Sua próxima leitura está por aí'} description={query ? `Não encontramos resultados para “${query}”. Tente outro título ou autor.` : 'Use a busca acima para encontrar livros por título, autor ou tema.'} />}
    {results.length > 0 && <><div className="results-list">{results.map((volume) => <ResultCard key={volume.id} volume={volume} onAdd={handleAdd} onDetails={setDetails} added={books.some((book) => book.googleBooksId === volume.id)} />)}</div>
      {results.length < total && <div className="load-more-wrap"><button className="button button-outline" disabled={loading} onClick={() => load(query, results.length)}>{loading ? 'Carregando...' : 'Carregar mais livros'}</button></div>}</>}
    {details && <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setDetails(null)}><section className="result-detail-modal" role="dialog" aria-modal="true" aria-labelledby="result-title"><button className="icon-button modal-close" aria-label="Fechar detalhes" onClick={() => setDetails(null)}><X size={18} /></button><BookCover src={(detailInfo.imageLinks?.thumbnail || '').replace('http://', 'https://')} title={detailInfo.title || 'Livro'} className="detail-cover"/><div><span className="eyebrow">DETALHES DO CATÁLOGO</span><h2 id="result-title">{detailInfo.title || 'Título não informado'}</h2><p className="book-author">{detailInfo.authors?.join(', ') || 'Autor não informado'}</p><p className="description-text">{cleanText(detailInfo.description) || 'Sem descrição disponível.'}</p><p className="result-meta">{detailInfo.publisher || 'Editora não informada'} · {detailInfo.publishedDate || 'Data não informada'}{detailInfo.pageCount ? ` · ${detailInfo.pageCount} páginas` : ''}</p><button className="button button-primary" onClick={() => { handleAdd(details); setDetails(null) }}><BookPlus size={16} /> Adicionar à biblioteca</button></div></section></div>}
  </div>
}
