import { useMemo, useRef } from 'react'
import { BooksContext } from '../contexts/BooksContext.js'
import { useLocalStorage } from './useLocalStorage.js'
import { addBookToCollection, removeBookFromCollection, updateBookInCollection } from '../utils/bookCollection.js'
import { authenticateLocalAccount, createLocalAccount } from '../services/localAccounts.js'

function readStoredValue(key, fallback) {
  try {
    const stored = window.localStorage.getItem(key)
    return stored ? JSON.parse(stored) : fallback
  } catch {
    return fallback
  }
}

export function BooksProvider({ children }) {
  const [storedAccounts, setStoredAccounts] = useLocalStorage('booktrack.accounts', [])
  const [activeAccountId, setActiveAccountId] = useLocalStorage('booktrack.session', '')
  const accounts = Array.isArray(storedAccounts) ? storedAccounts : []
  const accountsRef = useRef(accounts)
  const activeAccount = accounts.find((account) => account.id === activeAccountId) || null
  const books = Array.isArray(activeAccount?.books) ? activeAccount.books : []
  const settings = activeAccount?.settings || { name: activeAccount?.name || 'Leitor' }
  const user = activeAccount ? {
    id: activeAccount.id,
    name: activeAccount.name,
    email: activeAccount.email,
    createdAt: activeAccount.createdAt,
  } : null

  const commitAccounts = (nextAccounts) => {
    accountsRef.current = nextAccounts
    setStoredAccounts(nextAccounts)
  }

  const updateActiveAccount = (update) => {
    if (!activeAccountId) return
    const nextAccounts = accountsRef.current.map((account) => (
      account.id === activeAccountId ? update(account) : account
    ))
    commitAccounts(nextAccounts)
  }

  const registerAccount = async ({ name, email, password }) => {
    const result = await createLocalAccount(accountsRef.current, { name, email, password }, {
      books: readStoredValue('booktrack.books', []),
      settings: readStoredValue('booktrack.settings', {}),
    })
    const { account } = result
    commitAccounts(result.accounts)
    setActiveAccountId(account.id)
  }

  const loginAccount = async ({ email, password }) => {
    const account = await authenticateLocalAccount(accountsRef.current, { email, password })
    setActiveAccountId(account.id)
  }

  const logout = () => setActiveAccountId('')

  const updateProfile = (changes) => {
    const cleanName = changes.name?.trim()
    if (!cleanName) return false
    updateActiveAccount((account) => ({
      ...account,
      ...changes,
      name: cleanName,
      settings: { ...account.settings, name: cleanName },
    }))
    return true
  }

  const setSettings = (nextSettings) => {
    updateActiveAccount((account) => {
      const resolved = typeof nextSettings === 'function' ? nextSettings(account.settings || {}) : nextSettings
      const cleanName = resolved.name?.trim() || account.name
      return { ...account, name: cleanName, settings: { ...resolved, name: cleanName } }
    })
  }

  const addBook = (book) => {
    if (!activeAccountId) return false
    const account = accountsRef.current.find((item) => item.id === activeAccountId)
    if (!account) return false
    const result = addBookToCollection(account.books || [], book)
    if (!result.added) return false
    commitAccounts(accountsRef.current.map((item) => item.id === activeAccountId ? { ...item, books: result.books } : item))
    return true
  }

  const updateBook = (id, changes) => updateActiveAccount((account) => ({
    ...account,
    books: updateBookInCollection(account.books || [], id, changes),
  }))

  const removeBook = (id) => updateActiveAccount((account) => ({
    ...account,
    books: removeBookFromCollection(account.books || [], id),
  }))

  const clearBooks = () => updateActiveAccount((account) => ({ ...account, books: [] }))

  const value = useMemo(() => ({
    accountsCount: accounts.length,
    user,
    isAuthenticated: Boolean(user),
    books,
    settings,
    registerAccount,
    loginAccount,
    logout,
    updateProfile,
    setSettings,
    addBook,
    updateBook,
    removeBook,
    clearBooks,
  }), [accounts.length, activeAccountId, books, settings, user])

  return <BooksContext.Provider value={value}>{children}</BooksContext.Provider>
}
