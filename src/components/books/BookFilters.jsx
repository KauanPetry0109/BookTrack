import { ArrowDownAZ, CalendarDays, LayoutGrid, List, SlidersHorizontal } from 'lucide-react'

export default function BookFilters({ status, onStatusChange, sort, onSortChange, favoritesOnly, onFavoritesChange, view, onViewChange }) {
  return <div className="book-filters">
    <label className="filter-select"><SlidersHorizontal size={15} /><span className="sr-only">Filtrar por status</span><select value={status} onChange={(event) => onStatusChange(event.target.value)}>
      <option value="all">Todos os status</option><option value="reading">Lendo</option><option value="want-to-read">Quero ler</option><option value="completed">Concluídos</option>
    </select></label>
    <label className="filter-select"><span className="sr-only">Ordenar livros</span>{sort === 'title' ? <ArrowDownAZ size={15} /> : <CalendarDays size={15} />}<select value={sort} onChange={(event) => onSortChange(event.target.value)}><option value="recent">Mais recentes</option><option value="title">Título A–Z</option></select></label>
    <label className="favorite-filter"><input type="checkbox" checked={favoritesOnly} onChange={(event) => onFavoritesChange(event.target.checked)} /><span>Favoritos</span></label>
    <div className="view-switch" aria-label="Modo de visualização"><button className={view === 'grid' ? 'selected' : ''} aria-label="Visualização em grade" onClick={() => onViewChange('grid')}><LayoutGrid size={17} /></button><button className={view === 'list' ? 'selected' : ''} aria-label="Visualização em lista" onClick={() => onViewChange('list')}><List size={18} /></button></div>
  </div>
}
