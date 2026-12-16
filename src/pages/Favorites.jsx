import { Heart } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useBooks } from '../hooks/useBooks.js'
import { useToast } from '../components/common/Toast.jsx'
import BookGrid from '../components/books/BookGrid.jsx'
import EmptyState from '../components/common/EmptyState.jsx'

export default function Favorites() {
  const { books, updateBook } = useBooks()
  const notify = useToast()
  const favorites = books.filter((book) => book.favorite)
  const removeFavorite = async (book) => {
    try {
      await updateBook(book.id, { favorite: false })
      notify('Livro removido dos favoritos.')
    } catch (error) {
      notify(error.message, 'info')
    }
  }
  return <div className="page-stack favorites-page"><section className="simple-page-intro"><span className="eyebrow">SUA SELEÇÃO ESPECIAL</span><h1>Histórias para guardar.</h1><p>Um lugar para reencontrar os livros que mais importam para você.</p></section>
    {favorites.length ? <><p className="library-result-count">{favorites.length} {favorites.length === 1 ? 'favorito' : 'favoritos'}</p><BookGrid books={favorites} onFavorite={removeFavorite}/></> : <EmptyState icon={Heart} title="Ainda sem favoritos" description="Toque no coração de um livro para encontrá-lo rapidamente por aqui." action={<Link to="/biblioteca" className="button button-outline">Ver minha biblioteca</Link>} />}
  </div>
}
