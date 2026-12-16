import { Building2, Star, Clock, ArrowRightLeft, MessageSquare } from 'lucide-react';

function getInitials(name = '') {
  return name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export default function StudentCard({
  student,
  matchInfo = null,
  onProposeExchange,
  onMessage,
  isGuest = false,
}) {
  return (
    <article className="card card-hover" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <div className="avatar" style={{ backgroundColor: student.avatarColor || '#4f46e5' }}>
            {getInitials(student.name)}
          </div>
          <div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>{student.name}</h3>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                color: 'var(--text-muted)',
                fontSize: '0.84rem',
                marginTop: 2,
              }}
            >
              <Building2 size={14} />
              <span>{student.college}</span>
              <span>•</span>
              <span>{student.yearOfStudy}</span>
            </div>
          </div>
        </div>

        {matchInfo ? (
          <span className="match-score-pill">{matchInfo.matchScore}% Match</span>
        ) : (
          <span className="badge badge-warning">
            <Star size={13} fill="currentColor" /> {student.rating?.toFixed(1) || '5.0'}
          </span>
        )}
      </div>

      {matchInfo && (
        <div
          style={{
            background: 'linear-gradient(135deg, #eef2ff, #f0fdfa)',
            border: '1px solid #c7d2fe',
            borderRadius: 'var(--radius-md)',
            padding: '10px 12px',
            fontSize: '0.84rem',
            color: '#1e293b',
          }}
        >
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 6 }}>
            <span className="badge badge-primary">{matchInfo.matchType}</span>
            {matchInfo.crossCollege && (
              <span className="badge badge-teal">Cross-College Synergy</span>
            )}
            <span className="badge badge-warning">
              <Star size={12} fill="currentColor" /> {student.rating?.toFixed(1) || '5.0'} ({student.exchangesCompleted || 0} swaps)
            </span>
          </div>
          <p>{matchInfo.aiInsight}</p>
        </div>
      )}

      {student.bio && (
        <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>{student.bio}</p>
      )}

      <div>
        <div style={{ fontSize: '0.76rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-light)', marginBottom: 6 }}>
          Teaches
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {(student.skillsOffered || []).map((skill, idx) => (
            <span key={idx} className="skill-chip offer">
              {skill.name}
              <span style={{ opacity: 0.7, fontSize: '0.72rem' }}>• {skill.level}</span>
            </span>
          ))}
        </div>
      </div>

      <div>
        <div style={{ fontSize: '0.76rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-light)', marginBottom: 6 }}>
          Wants to Learn
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {(student.skillsWanted || []).map((skill, idx) => (
            <span key={idx} className="skill-chip want">
              {skill.name}
            </span>
          ))}
        </div>
      </div>

      <div
        style={{
          marginTop: 'auto',
          paddingTop: 12,
          borderTop: '1px solid var(--border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem', color: 'var(--text-light)' }}>
          <Clock size={14} />
          <span>{(student.availability || ['Flexible']).slice(0, 2).join(', ')}</span>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          {onMessage && !isGuest && (
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => onMessage(student)}
            >
              <MessageSquare size={15} /> Chat
            </button>
          )}
          {onProposeExchange && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => onProposeExchange(student, matchInfo)}
            >
              <ArrowRightLeft size={15} /> {isGuest ? 'Sign in to Swap' : 'Propose Swap'}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
