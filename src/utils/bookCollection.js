// Funções puras para manter as regras da coleção fáceis de reutilizar e verificar.
export function addBookToCollection(books, book) {
  if (books.some((item) => item.googleBooksId === book.googleBooksId)) return { books, added: false }
  return { books: [{ ...book, addedAt: new Date().toISOString() }, ...books], added: true }
}

export function updateBookInCollection(books, id, changes) {
  return books.map((book) => (book.id === id ? { ...book, ...changes } : book))
}

export function removeBookFromCollection(books, id) {
  return books.filter((book) => book.id !== id)
}
