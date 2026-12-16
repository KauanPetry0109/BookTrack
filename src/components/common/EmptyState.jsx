import { BookOpen } from 'lucide-react'

export default function EmptyState({ title, description, action, icon: Icon = BookOpen }) {
  return <div className="empty-state">
    <div className="empty-icon"><Icon size={24} strokeWidth={1.6} /></div>
    <h3>{title}</h3>
    {description && <p>{description}</p>}
    {action}
  </div>
}
