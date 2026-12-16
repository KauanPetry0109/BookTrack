export const STATUS_LABELS = {
  'want-to-read': 'Quero ler',
  reading: 'Lendo',
  completed: 'Concluído',
}

export function getProgress(book) {
  if (book.status === 'completed') return 100
  if (!book.pageCount || book.pageCount < 1) return 0
  return Math.min(100, Math.max(0, Math.round((book.currentPage / book.pageCount) * 100)))
}

export function makeBook(volume) {
  const info = volume.volumeInfo || {}
  const image = info.imageLinks?.thumbnail || info.imageLinks?.smallThumbnail || ''
  return {
    id: crypto.randomUUID(),
    googleBooksId: volume.id,
    title: info.title || 'Título indisponível',
    authors: info.authors || ['Autor não informado'],
    publisher: info.publisher || 'Editora não informada',
    publishedDate: info.publishedDate || '',
    description: info.description || 'Este livro ainda não possui uma descrição disponível.',
    pageCount: Number(info.pageCount) || 0,
    thumbnail: image.replace('http://', 'https://'),
    status: 'want-to-read',
    currentPage: 0,
    rating: 0,
    favorite: false,
    addedAt: new Date().toISOString(),
  }
}

export function formatDate(value) {
  if (!value) return 'Data não informada'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('pt-BR', { year: 'numeric', month: 'short' })
}
