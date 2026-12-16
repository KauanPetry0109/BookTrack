import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { Check, Info, X } from 'lucide-react'

const ToastContext = createContext(() => {})

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null)
  const notify = useCallback((message, kind = 'success') => setToast({ message, kind, id: Date.now() }), [])
  useEffect(() => {
    if (!toast) return undefined
    const timer = window.setTimeout(() => setToast(null), 3200)
    return () => window.clearTimeout(timer)
  }, [toast])

  return (
    <ToastContext.Provider value={notify}>
      {children}
      {toast && <div className={`toast toast-${toast.kind}`} role="status">
        {toast.kind === 'success' ? <Check size={17} /> : <Info size={17} />}
        <span>{toast.message}</span>
        <button className="icon-button toast-close" aria-label="Fechar notificação" onClick={() => setToast(null)}><X size={16} /></button>
      </div>}
    </ToastContext.Provider>
  )
}

export const useToast = () => useContext(ToastContext)
