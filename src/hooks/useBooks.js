import { useContext } from 'react'
import { BooksContext } from '../contexts/BooksContext.js'

export function useBooks() {
  const context = useContext(BooksContext)
  if (!context) throw new Error('useBooks precisa ser usado dentro de BooksProvider.')
  return context
}
