import { Search, X } from 'lucide-react'

export default function BookSearch({ value, onChange, onSubmit, placeholder = 'Buscar por título ou autor...', label = 'Buscar livros', submitting = false }) {
  return <form className="search-form" role="search" onSubmit={(event) => { event.preventDefault(); onSubmit?.() }}>
    <Search size={18} className="search-icon" />
    <input type="search" value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} aria-label={label} />
    {value && <button type="button" className="icon-button search-clear" aria-label="Limpar busca" onClick={() => onChange('')}><X size={16} /></button>}
    {onSubmit && <button className="button button-primary search-submit" type="submit" disabled={submitting}>{submitting ? 'Buscando...' : 'Buscar'}</button>}
  </form>
}
