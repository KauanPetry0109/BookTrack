import { useEffect } from 'react'
import { AlertTriangle, X } from 'lucide-react'

export default function ConfirmationModal({ title, message, confirmLabel = 'Confirmar', onConfirm, onCancel, danger = true }) {
  useEffect(() => {
    const closeOnEscape = (event) => event.key === 'Escape' && onCancel()
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [onCancel])

  return <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onCancel()}>
    <section className="confirm-modal" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
      <button className="icon-button modal-close" aria-label="Fechar" onClick={onCancel}><X size={18} /></button>
      <div className={`confirm-icon ${danger ? 'danger' : ''}`}><AlertTriangle size={22} /></div>
      <h2 id="confirm-title">{title}</h2><p>{message}</p>
      <div className="modal-actions"><button className="button button-quiet" onClick={onCancel}>Cancelar</button>
        <button className={`button ${danger ? 'button-danger' : 'button-primary'}`} onClick={onConfirm}>{confirmLabel}</button></div>
    </section>
  </div>
}
