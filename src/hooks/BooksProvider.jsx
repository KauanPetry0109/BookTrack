import { useMemo, useRef } from 'react'
import { BooksContext } from '../contexts/BooksContext.js'
import { useLocalStorage } from './useLocalStorage.js'
import { addBookToCollection, removeBookFromCollection, updateBookInCollection } from '../utils/bookCollection.js'

const defaultSettings = { name: 'Leitor', joinedAt: new Date().toISOString() }

export function BooksProvider({ children }) {
  const [books, setBooks] = useLocalStorage('booktrack.books', [])
  const [settings, setSettings] = useLocalStorage('booktrack.settings', defaultSettings)
  const currentBooks = useRef(books)

  const commitBooks = (nextBooks) => {
    currentBooks.current = nextBooks
    setBooks(nextBooks)
  }

  // As alterações são imutáveis para que o React atualize a interface e as estatísticas.
  const addBook = (book) => {
    const result = addBookToCollection(currentBooks.current, book)
    if (result.added) commitBooks(result.books)
    return result.added
  }

  const updateBook = (id, changes) => commitBooks(updateBookInCollection(currentBooks.current, id, changes))
  const removeBook = (id) => commitBooks(removeBookFromCollection(currentBooks.current, id))
  const clearBooks = () => commitBooks([])

  const value = useMemo(() => ({
    books, settings, setSettings, addBook, updateBook, removeBook, clearBooks,
  }), [books, settings])

  return <BooksContext.Provider value={value}>{children}</BooksContext.Provider>
}
