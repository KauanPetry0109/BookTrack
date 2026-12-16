import { useEffect, useRef, useState } from 'react'
import { BooksContext } from '../contexts/BooksContext.js'
import { supabase } from '../lib/supabase.js'
import {
  clearUserBooks,
  fetchUserBooks,
  fromLegacyBook,
  insertImportedBooks,
  insertUserBook,
  removeUserBook,
  updateUserBook,
} from '../services/bookRepository.js'
import { authErrorMessage } from '../services/supabaseErrors.js'

function getUser(session) {
  const authUser = session?.user
  if (!authUser) return null
  const metadata = authUser.user_metadata || {}
  return {
    id: authUser.id,
    name: metadata.display_name || metadata.name || metadata.full_name || authUser.email?.split('@')[0] || 'Leitor',
    email: authUser.email || '',
    createdAt: authUser.created_at || '',
  }
}

export function BooksProvider({ children }) {
  const [session, setSession] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [authError, setAuthError] = useState('')
  const [storedBooks, setStoredBooks] = useState([])
  const [booksOwnerId, setBooksOwnerId] = useState(null)
  const [booksStatus, setBooksStatus] = useState('loading')
  const [booksError, setBooksError] = useState('')
  const sessionRef = useRef(null)
  const user = getUser(session)

  useEffect(() => {
    if (!supabase) {
      setAuthError('Configure VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY para conectar o BookTrack.')
      setAuthLoading(false)
      setBooksStatus('ready')
      return undefined
    }

    let active = true
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      const previousUserId = sessionRef.current?.user?.id
      const nextUserId = nextSession?.user?.id
      sessionRef.current = nextSession
      setSession(nextSession)
      setAuthError('')
      setAuthLoading(false)
      if (previousUserId !== nextUserId) {
        setStoredBooks([])
        setBooksOwnerId(null)
        setBooksStatus(nextUserId ? 'loading' : 'ready')
        setBooksError('')
      }
    })

    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return
      if (error) {
        sessionRef.current = null
        setSession(null)
        setAuthError(authErrorMessage(error))
      } else {
        sessionRef.current = data.session
        setSession(data.session)
      }
      setAuthLoading(false)
    }).catch(() => {
      if (!active) return
      sessionRef.current = null
      setSession(null)
      setAuthError('Não foi possível restaurar a sessão. Entre novamente.')
      setAuthLoading(false)
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    if (authLoading) return undefined
    if (!user?.id) {
      setStoredBooks([])
      setBooksOwnerId(null)
      setBooksStatus('ready')
      setBooksError('')
      return undefined
    }

    let active = true
    const userId = user.id
    setStoredBooks([])
    setBooksOwnerId(null)
    setBooksStatus('loading')
    setBooksError('')

    fetchUserBooks(userId).then((nextBooks) => {
      if (!active || sessionRef.current?.user?.id !== userId) return
      setStoredBooks(nextBooks)
      setBooksOwnerId(userId)
      setBooksStatus('ready')
    }).catch((error) => {
      if (!active || sessionRef.current?.user?.id !== userId) return
      setStoredBooks([])
      setBooksOwnerId(userId)
      setBooksError(error.message)
      setBooksStatus('error')
    })

    return () => { active = false }
  }, [authLoading, user?.id])

  const books = booksOwnerId === user?.id ? storedBooks : []
  const settings = { name: user?.name || 'Leitor' }

  const registerAccount = async ({ name, email, password }) => {
    if (!supabase) throw new Error('Configure VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY.')
    const cleanName = name.trim()
    const cleanEmail = email.trim().toLowerCase()
    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        data: { display_name: cleanName },
        emailRedirectTo: `${window.location.origin}/entrar`,
      },
    })
    if (error) throw new Error(authErrorMessage(error, 'register'))
    return { requiresEmailConfirmation: !data.session }
  }

  const loginAccount = async ({ email, password }) => {
    if (!supabase) throw new Error('Configure VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY.')
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    })
    if (error) throw new Error(authErrorMessage(error))
    if (data.session) {
      const previousUserId = sessionRef.current?.user?.id
      if (previousUserId !== data.session.user.id) {
        setStoredBooks([])
        setBooksOwnerId(null)
        setBooksStatus('loading')
        setBooksError('')
      }
      sessionRef.current = data.session
      setSession(data.session)
      setAuthError('')
    }
  }

  const logout = async () => {
    if (!supabase) return
    const { error } = await supabase.auth.signOut()
    if (error) throw new Error(authErrorMessage(error, 'logout'))
    sessionRef.current = null
    setSession(null)
    setStoredBooks([])
    setBooksOwnerId(null)
    setBooksStatus('ready')
    setBooksError('')
  }

  const updateProfile = async ({ name }) => {
    const cleanName = name?.trim()
    if (!cleanName || !supabase) return false
    const { data, error } = await supabase.auth.updateUser({ data: { display_name: cleanName } })
    if (error) throw new Error(authErrorMessage(error, 'profile'))
    if (data.user && sessionRef.current) {
      const nextSession = { ...sessionRef.current, user: data.user }
      sessionRef.current = nextSession
      setSession(nextSession)
    }
    return true
  }

  const refreshBooks = async () => {
    const userId = sessionRef.current?.user?.id
    if (!userId) return false
    setBooksStatus('loading')
    setBooksError('')
    try {
      const nextBooks = await fetchUserBooks(userId)
      if (sessionRef.current?.user?.id !== userId) return false
      setStoredBooks(nextBooks)
      setBooksOwnerId(userId)
      setBooksStatus('ready')
      return true
    } catch (error) {
      if (sessionRef.current?.user?.id !== userId) return false
      setBooksError(error.message)
      setBooksStatus('error')
      return false
    }
  }

  const addBook = async (book) => {
    const userId = sessionRef.current?.user?.id
    if (!userId) throw new Error('Entre na sua conta para adicionar livros.')
    if (books.some((item) => item.googleBooksId === book.googleBooksId)) return false
    const result = await insertUserBook(book, userId)
    if (!result.added) return false
    if (sessionRef.current?.user?.id === userId) {
      setStoredBooks((current) => [result.book, ...current])
      setBooksOwnerId(userId)
      setBooksStatus('ready')
      setBooksError('')
    }
    return true
  }

  const updateBook = async (id, changes) => {
    const userId = sessionRef.current?.user?.id
    if (!userId) throw new Error('Entre na sua conta para atualizar livros.')
    const updatedBook = await updateUserBook(id, changes, userId)
    if (sessionRef.current?.user?.id === userId) {
      setStoredBooks((current) => current.map((book) => book.id === id ? updatedBook : book))
      setBooksOwnerId(userId)
      setBooksStatus('ready')
      setBooksError('')
    }
    return updatedBook
  }

  const removeBook = async (id) => {
    const userId = sessionRef.current?.user?.id
    if (!userId) throw new Error('Entre na sua conta para remover livros.')
    const removed = await removeUserBook(id, userId)
    if (removed && sessionRef.current?.user?.id === userId) {
      setStoredBooks((current) => current.filter((book) => book.id !== id))
      setBooksOwnerId(userId)
      setBooksStatus('ready')
      setBooksError('')
    }
    return removed
  }

  const clearBooks = async () => {
    const userId = sessionRef.current?.user?.id
    if (!userId) throw new Error('Entre na sua conta para limpar a biblioteca.')
    await clearUserBooks(userId)
    if (sessionRef.current?.user?.id === userId) {
      setStoredBooks([])
      setBooksOwnerId(userId)
      setBooksStatus('ready')
      setBooksError('')
    }
  }

  const importBooks = async (legacyBooks) => {
    const userId = sessionRef.current?.user?.id
    if (!userId) throw new Error('Entre na sua conta para importar livros.')
    const mapped = legacyBooks.map(fromLegacyBook)
    const normalized = mapped.filter(Boolean)
    const result = await insertImportedBooks(normalized, userId)
    if (sessionRef.current?.user?.id === userId && result.books.length) {
      setStoredBooks((current) => [...result.books, ...current]
        .sort((a, b) => new Date(b.addedAt) - new Date(a.addedAt)))
    }
    if (sessionRef.current?.user?.id === userId) {
      setBooksOwnerId(userId)
      setBooksStatus('ready')
      setBooksError('')
    }
    return { ...result, skipped: result.skipped + mapped.length - normalized.length }
  }

  const value = {
    user,
    isAuthenticated: Boolean(user),
    isInitializing: authLoading,
    authError,
    books,
    booksStatus,
    booksError,
    refreshBooks,
    settings,
    registerAccount,
    loginAccount,
    logout,
    updateProfile,
    addBook,
    updateBook,
    removeBook,
    clearBooks,
    importBooks,
  }

  return <BooksContext.Provider value={value}>{children}</BooksContext.Provider>
}
