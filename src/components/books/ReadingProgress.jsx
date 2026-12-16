import { getProgress } from '../../utils/bookHelpers.js'

export default function ReadingProgress({ book, compact = false }) {
  const progress = getProgress(book)
  return <div className={`reading-progress ${compact ? 'progress-compact' : ''}`}>
    <div className="progress-label"><span>{book.status === 'completed' ? 'Leitura concluída' : `${book.currentPage || 0} de ${book.pageCount || '—'} páginas`}</span><strong>{progress}%</strong></div>
    <div className="progress-track" role="progressbar" aria-label="Progresso da leitura" aria-valuenow={progress} aria-valuemin="0" aria-valuemax="100"><span style={{ width: `${progress}%` }} /></div>
  </div>
}
