import EditableText from './EditableText'
import './ProgramHeading.css'

import { accents } from '../styles/accents'
const partner = { cyan: 'purple', purple: 'cyan', orange: 'pink', pink: 'orange' }
const trainingTopics = 'Embedded \u00b7 IoT \u00b7 Robotics \u00b7 AI'

export default function ProgramHeading({
  tone = 'orange', as: Title = 'h2', centered = false, contentKey, badgeKey = 'badge', firstKey = 'title-line1', secondKey = 'title-line2', badge, first, second, subtitle,
}) {
  const accent = accents[tone]
  const detail = accents[partner[tone]]
  const field = (key, value, color) => contentKey ? (
    <EditableText contentId={contentKey + '.' + key} textColor={color}>{value}</EditableText>
  ) : value

  return (
    <div className="program-heading" style={{ '--heading-accent': accent, '--heading-detail': detail }} data-centered={centered || undefined}>
      {badge && <div className="program-heading__badge">{field(badgeKey, badge, accent)}</div>}
      <Title className="program-heading__title">
        <span className="program-heading__outline">{field(firstKey, first, '#F0EAD6')}</span>
        <span className="program-heading__accent">{field(secondKey, second, accent)}</span>
      </Title>
      {subtitle && <div className="program-heading__topics">{field('subtitle', subtitle, detail)}</div>}
      <div className="program-heading__rule card-rule" aria-hidden="true" />
    </div>
  )
}

export function TrainingHeading({ page = false }) {
  return <ProgramHeading as={page ? 'h1' : 'h2'} contentKey={page ? 'training.hero' : 'home.training'}
    badge="Skill Development" first="Training" second="Programs" subtitle={trainingTopics} />
}
