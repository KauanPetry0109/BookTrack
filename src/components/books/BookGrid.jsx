import BookCard from './BookCard.jsx'
import BookListItem from './BookListItem.jsx'

export default function BookGrid({ books, onFavorite, onRemove, view = 'grid' }) {
  const Card = view === 'list' ? BookListItem : BookCard
  return <div className={view === 'list' ? 'book-list' : 'book-grid'}>
    {books.map((book) => <Card key={book.id} book={book} onFavorite={onFavorite} onRemove={onRemove} />)}
  </div>
}
