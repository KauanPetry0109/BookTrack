import { useMemo, useState } from 'react'
import { BookOpen, LibraryBig } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useBooks } from '../hooks/useBooks.js'
import { useToast } from '../components/common/Toast.jsx'
import BookSearch from '../components/books/BookSearch.jsx'
import BookFilters from '../components/books/BookFilters.jsx'
import BookGrid from '../components/books/BookGrid.jsx'
import EmptyState from '../components/common/EmptyState.jsx'
import ConfirmationModal from '../components/common/ConfirmationModal.jsx'

export default function Library() {
  const { books, updateBook, removeBook } = useBooks()
  const notify = useToast()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [sort, setSort] = useState('recent')
  const [favoritesOnly, setFavoritesOnly] = useState(false)
  const [view, setView] = useState('grid')
  const [pendingDelete, setPendingDelete] = useState(null)
  const filteredBooks = useMemo(() => books.filter((book) => {
    const matchesSearch = `${book.title} ${book.authors?.join(' ')}`.toLowerCase().includes(search.toLowerCase())
    return matchesSearch && (status === 'all' || book.status === status) && (!favoritesOnly || book.favorite)
  }).sort((a, b) => sort === 'title' ? a.title.localeCompare(b.title, 'pt-BR') : new Date(b.addedAt) - new Date(a.addedAt)), [books, search, status, sort, favoritesOnly])
  const toggleFavorite = async (book) => {
    try {
      await updateBook(book.id, { favorite: !book.favorite })
      notify(book.favorite ? 'Livro removido dos favoritos.' : 'Livro adicionado aos favoritos.')
    } catch (error) {
      notify(error.message, 'info')
    }
  }
  const confirmDelete = async () => {
    try {
      const removed = await removeBook(pendingDelete.id)
      if (removed) notify('Livro removido da biblioteca.')
      setPendingDelete(null)
    } catch (error) {
      notify(error.message, 'info')
    }
  }

  return <div className="page-stack library-page"><section className="library-summary"><div className="library-icon"><LibraryBig size={21} /></div><div><span className="eyebrow">SUA COLEÇÃO PARTICULAR</span><h1>Uma estante feita por você.</h1><p>{books.length} {books.length === 1 ? 'livro guardado' : 'livros guardados'} na sua biblioteca.</p></div><div className="library-total"><strong>{books.length.toString().padStart(2, '0')}</strong><span>TÍTULOS</span></div></section>
    {books.length > 0 ? <><div className="library-toolbar"><BookSearch value={search} onChange={setSearch} onSubmit={() => {}} placeholder="Buscar na biblioteca..." label="Buscar na biblioteca" /><BookFilters status={status} onStatusChange={setStatus} sort={sort} onSortChange={setSort} favoritesOnly={favoritesOnly} onFavoritesChange={setFavoritesOnly} view={view} onViewChange={setView}/></div>
      {filteredBooks.length ? <><p className="library-result-count">Exibindo <strong>{filteredBooks.length}</strong> {filteredBooks.length === 1 ? 'livro' : 'livros'}</p><BookGrid books={filteredBooks} view={view} onFavorite={toggleFavorite} onRemove={setPendingDelete}/></> : <EmptyState title="Nenhum livro encontrado" description="Tente ajustar a busca ou os filtros selecionados." action={<button className="button button-outline" onClick={() => { setSearch(''); setStatus('all'); setFavoritesOnly(false) }}>Limpar filtros</button>} />}</>
      : <EmptyState icon={BookOpen} title="Sua biblioteca ainda está vazia" description="Encontre um livro no catálogo para começar a montar sua coleção." action={<Link to="/explorar" className="button button-primary">Explorar livros</Link>} />}
    {pendingDelete && <ConfirmationModal title="Remover este livro?" message={`“${pendingDelete.title}” será removido da sua biblioteca.`} confirmLabel="Remover livro" onCancel={() => setPendingDelete(null)} onConfirm={confirmDelete}/>}
  </div>
}
