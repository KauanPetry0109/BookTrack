import { useEffect, useState } from 'react'

// Lê o valor salvo uma única vez e mantém o LocalStorage sincronizado com o estado.
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const saved = window.localStorage.getItem(key)
      return saved ? JSON.parse(saved) : initialValue
    } catch {
      return initialValue
    }
  })

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value))
    } catch (error) {
      console.error(`Não foi possível salvar ${key} no LocalStorage.`, error)
    }
  }, [key, value])

  return [value, setValue]
}
