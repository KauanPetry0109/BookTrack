import { useMemo, useState } from 'react'
import { ArrowDownToLine } from 'lucide-react'
import { useBooks } from '../../hooks/useBooks.js'
import { getLegacyBookSources } from '../../services/legacyBooks.js'

function readImportMarker(userId, sourceId) {
  try {
    return Boolean(window.localStorage.getItem(`booktrack.supabase-imported:${userId}:${sourceId}`))
  } catch {
    return false
  }
}

export default function LegacyLibraryImport() {
  const { user, importBooks } = useBooks()
  const sources = useMemo(() => getLegacyBookSources(), [])
  const defaultSource = sources.find((source) => source.ownerEmail && source.ownerEmail === user?.email?.toLowerCase())
    || (sources.length === 1 && sources[0].id === 'legacy-library' ? sources[0] : null)
  const [sourceId, setSourceId] = useState(defaultSource?.id || '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const source = sources.find((item) => item.id === sourceId)
  const imported = source && user ? readImportMarker(user.id, source.id) : false

  if (!sources.length) return null

  const submit = async (event) => {
    event.preventDefault()
    if (!source) return
    setBusy(true)
    setError('')
    setMessage('')
    try {
      const result = await importBooks(source.books)
      try {
        window.localStorage.setItem(`booktrack.supabase-imported:${user.id}:${source.id}`, new Date().toISOString())
      } catch {}
      setMessage(`${result.imported} ${result.imported === 1 ? 'livro importado' : 'livros importados'}; ${result.duplicates} duplicados ignorados${result.skipped ? `; ${result.skipped} registros incompletos ignorados` : ''}.`)
    } catch (importError) {
      setError(importError.message || 'Não foi possível importar esta biblioteca. Tente novamente.')
    } finally {
      setBusy(false)
    }
  }

  return <section className="settings-card legacy-import-card">
    <div className="settings-card-icon"><ArrowDownToLine size={19} /></div>
    <div className="settings-card-content">
      <span className="eyebrow">BIBLIOTECA DESTE NAVEGADOR</span>
      <h2>Importar livros existentes</h2>
      <p>Escolha uma coleção local para copiar os livros e o progresso para esta conta. Senhas e hashes locais não são enviados, e a coleção original continua neste navegador.</p>
      <form onSubmit={submit}>
        <label className="field-label" htmlFor="legacy-library-source">Coleção de origem</label>
        <div className="settings-name-row">
          <select id="legacy-library-source" value={sourceId} onChange={(event) => { setSourceId(event.target.value); setMessage(''); setError('') }} required>
            <option value="" disabled>Selecione uma coleção</option>
            {sources.map((item) => <option key={item.id} value={item.id}>{item.label} · {item.books.length} livros</option>)}
          </select>
          <button className="button button-primary" type="submit" disabled={busy || !source}>
            {busy ? 'Importando...' : imported ? 'Importar livros restantes' : 'Importar coleção'}
          </button>
        </div>
      </form>
      {imported && !message && <p className="legacy-import-status">Esta coleção já foi importada para esta conta. Uma nova importação só adiciona livros que ainda não existem nela.</p>}
      {message && <p className="legacy-import-status" role="status">{message}</p>}
      {error && <p className="auth-error" role="alert">{error}</p>}
    </div>
  </section>
}
