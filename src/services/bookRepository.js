import { supabase } from '../lib/supabase.js'
import { databaseErrorMessage } from './supabaseErrors.js'

const TABLE = 'books'
const VALID_STATUSES = new Set(['want-to-read', 'reading', 'completed'])
const WRITE_BATCH_SIZE = 50

function requireClient() {
  if (!supabase) throw new Error('Configure VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY.')
  return supabase
}

function toBook(row) {
  return {
    id: row.id,
    googleBooksId: row.google_books_id,
    title: row.title || 'Título indisponível',
    authors: Array.isArray(row.authors) ? row.authors : (row.authors ? [row.authors] : []),
    publisher: row.publisher || '',
    publishedDate: row.published_date || '',
    description: row.description || '',
    pageCount: Number(row.page_count) || 0,
    thumbnail: row.thumbnail || '',
    status: VALID_STATUSES.has(row.status) ? row.status : 'want-to-read',
    currentPage: Number(row.current_page) || 0,
    rating: Number(row.rating) || 0,
    favorite: Boolean(row.favorite),
    addedAt: row.added_at || new Date().toISOString(),
  }
}

function toRow(book, userId) {
  const pageCount = Math.max(0, Math.trunc(Number(book.pageCount) || 0))
  const currentPage = Math.max(0, Math.trunc(Number(book.currentPage) || 0))
  const rating = Math.min(5, Math.max(0, Math.trunc(Number(book.rating) || 0)))
  const status = VALID_STATUSES.has(book.status) ? book.status : 'want-to-read'

  return {
    id: crypto.randomUUID(),
    user_id: userId,
    google_books_id: String(book.googleBooksId || ''),
    title: String(book.title || '').trim(),
    authors: Array.isArray(book.authors) ? book.authors : [],
    publisher: String(book.publisher || ''),
    published_date: String(book.publishedDate || ''),
    description: String(book.description || ''),
    page_count: pageCount,
    thumbnail: String(book.thumbnail || ''),
    status,
    current_page: pageCount ? Math.min(pageCount, currentPage) : currentPage,
    rating,
    favorite: Boolean(book.favorite),
    added_at: book.addedAt && !Number.isNaN(Date.parse(book.addedAt)) ? book.addedAt : new Date().toISOString(),
  }
}

function ensureInsertable(book) {
  if (!book.title || !book.googleBooksId) return false
  if (!VALID_STATUSES.has(book.status)) return false
  return true
}

export async function fetchUserBooks(userId) {
  const client = requireClient()
  const { data, error } = await client.from(TABLE)
    .select('*')
    .eq('user_id', userId)
    .order('added_at', { ascending: false })
  if (error) throw new Error(databaseErrorMessage(error, 'load'))
  return (data || []).map(toBook)
}

export async function insertUserBook(book, userId) {
  const client = requireClient()
  if (!ensureInsertable(book)) throw new Error('Este livro não tem os dados necessários para ser salvo.')
  const { data: existing, error: lookupError } = await client.from(TABLE)
    .select('id')
    .eq('user_id', userId)
    .eq('google_books_id', book.googleBooksId)
    .limit(1)
    .maybeSingle()
  if (lookupError) throw new Error(databaseErrorMessage(lookupError, 'save'))
  if (existing) return { added: false, book: null }

  const row = toRow(book, userId)
  const { data, error } = await client.from(TABLE).insert(row).select('*').single()
  if (error) throw new Error(databaseErrorMessage(error, 'save'))
  return { added: true, book: toBook(data) }
}

export async function insertImportedBooks(books, userId) {
  const client = requireClient()
  const usable = books.filter(ensureInsertable)
  const uniqueByGoogleId = new Map()
  usable.forEach((book) => {
    const googleBooksId = String(book.googleBooksId)
    if (!uniqueByGoogleId.has(googleBooksId)) uniqueByGoogleId.set(googleBooksId, book)
  })
  const candidates = [...uniqueByGoogleId.values()]
  const existingIds = new Set()

  for (let index = 0; index < candidates.length; index += WRITE_BATCH_SIZE) {
    const ids = candidates.slice(index, index + WRITE_BATCH_SIZE).map((book) => String(book.googleBooksId))
    const { data, error } = await client.from(TABLE)
      .select('google_books_id')
      .eq('user_id', userId)
      .in('google_books_id', ids)
    if (error) throw new Error(databaseErrorMessage(error, 'load'))
    for (const row of data || []) existingIds.add(String(row.google_books_id))
  }

  const rows = candidates
    .filter((book) => !existingIds.has(String(book.googleBooksId)))
    .map((book) => toRow(book, userId))
  const inserted = []

  for (let index = 0; index < rows.length; index += WRITE_BATCH_SIZE) {
    const { data, error } = await client.from(TABLE)
      .insert(rows.slice(index, index + WRITE_BATCH_SIZE))
      .select('*')
    if (error) throw new Error(databaseErrorMessage(error, 'save'))
    inserted.push(...(data || []).map(toBook))
  }

  return {
    books: inserted,
    imported: inserted.length,
    duplicates: usable.length - inserted.length,
    skipped: books.length - usable.length,
  }
}

export async function updateUserBook(bookId, changes, userId) {
  const client = requireClient()
  const fields = {}
  if (changes.status !== undefined) {
    if (!VALID_STATUSES.has(changes.status)) throw new Error('Selecione um status de leitura válido.')
    fields.status = changes.status
  }
  if (changes.currentPage !== undefined) fields.current_page = Math.max(0, Math.trunc(Number(changes.currentPage) || 0))
  if (changes.rating !== undefined) fields.rating = Math.min(5, Math.max(0, Math.trunc(Number(changes.rating) || 0)))
  if (changes.favorite !== undefined) fields.favorite = Boolean(changes.favorite)

  const { data, error } = await client.from(TABLE).update(fields)
    .eq('id', bookId)
    .eq('user_id', userId)
    .select('*')
    .maybeSingle()
  if (error) throw new Error(databaseErrorMessage(error, 'save'))
  if (!data) throw new Error('Este livro não foi encontrado na sua biblioteca.')
  return toBook(data)
}

export async function removeUserBook(bookId, userId) {
  const client = requireClient()
  const { data, error } = await client.from(TABLE).delete()
    .eq('id', bookId)
    .eq('user_id', userId)
    .select('id')
  if (error) throw new Error(databaseErrorMessage(error, 'remove'))
  return Boolean(data?.length)
}

export async function clearUserBooks(userId) {
  const client = requireClient()
  const { error } = await client.from(TABLE).delete().eq('user_id', userId)
  if (error) throw new Error(databaseErrorMessage(error, 'clear'))
}

export function fromLegacyBook(book) {
  const title = String(book?.title || '').trim()
  const googleBooksId = String(book?.googleBooksId || book?.google_books_id || '').trim()
  if (!title || !googleBooksId) return null
  const status = VALID_STATUSES.has(book.status) ? book.status : 'want-to-read'
  const pageCount = Math.max(0, Math.trunc(Number(book.pageCount ?? book.page_count) || 0))
  const currentPage = Math.max(0, Math.trunc(Number(book.currentPage ?? book.current_page) || 0))
  const rating = Math.min(5, Math.max(0, Math.trunc(Number(book.rating) || 0)))
  return {
    id: crypto.randomUUID(),
    googleBooksId,
    title,
    authors: Array.isArray(book.authors)
      ? book.authors.filter((author) => typeof author === 'string')
      : (typeof book.authors === 'string' && book.authors ? [book.authors] : []),
    publisher: String(book.publisher || ''),
    publishedDate: String(book.publishedDate || book.published_date || ''),
    description: String(book.description || ''),
    pageCount,
    thumbnail: String(book.thumbnail || ''),
    status,
    currentPage: pageCount ? Math.min(pageCount, currentPage) : currentPage,
    rating,
    favorite: Boolean(book.favorite),
    addedAt: book.addedAt || book.added_at || new Date().toISOString(),
  }
}

export { toBook }
