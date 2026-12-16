import { useState, useEffect } from 'react';
import { X, Sparkles, Send } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function ExchangeModal({ partner, matchInfo, onClose, onSuccess }) {
  const { user } = useAuth();
  const [skillOfferedBySender, setSkillOfferedBySender] = useState(
    matchInfo?.youTeach || user?.skillsOffered?.[0]?.name || ''
  );
  const [skillRequestedFromRecipient, setSkillRequestedFromRecipient] = useState(
    matchInfo?.youLearn || partner?.skillsOffered?.[0]?.name || ''
  );
  const [exchangeType, setExchangeType] = useState(
    matchInfo?.matchType === 'Mentor Match' ? 'Mentorship' : 'Two-Way Swap'
  );
  const [proposedSchedule, setProposedSchedule] = useState('Weekends, 6:00 PM IST (1 hr)');
  const [message, setMessage] = useState('');
  const [roadmapPreview, setRoadmapPreview] = useState(null);
  const [loadingRoadmap, setLoadingRoadmap] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!partner) return;
    setMessage(
      `Hi ${partner.name.split(' ')[0]}! I'm from ${user?.college}. I'd love to exchange ${
        matchInfo?.youTeach || user?.skillsOffered?.[0]?.name || 'my skills'
      } for ${matchInfo?.youLearn || partner.skillsOffered?.[0]?.name || 'your expertise'}.`
    );
  }, [partner, matchInfo, user]);

  const handlePreviewRoadmap = async () => {
    setLoadingRoadmap(true);
    setError('');
    try {
      const { data } = await api.post('/matches/roadmap', {
        partnerId: partner._id,
        skillA: skillOfferedBySender,
        skillB: skillRequestedFromRecipient,
        exchangeType,
      });
      setRoadmapPreview(data.roadmap);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not generate AI roadmap preview.');
    } finally {
      setLoadingRoadmap(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const { data } = await api.post('/exchanges', {
        recipientId: partner._id,
        skillOfferedBySender,
        skillRequestedFromRecipient,
        exchangeType,
        proposedSchedule,
        message,
      });
      onSuccess(data.exchange);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send exchange request.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!partner) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
          <div>
            <h2 style={{ fontSize: '1.3rem' }}>Propose Skill Exchange</h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginTop: 4 }}>
              Partnering with <strong>{partner.name}</strong> ({partner.college})
            </p>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Skill You Will Teach</label>
              <input
                className="form-control"
                value={skillOfferedBySender}
                onChange={(e) => setSkillOfferedBySender(e.target.value)}
                list="my-offered-skills"
                required
              />
              <datalist id="my-offered-skills">
                {(user?.skillsOffered || []).map((s, idx) => (
                  <option key={idx} value={s.name} />
                ))}
              </datalist>
            </div>

            <div className="form-group">
              <label className="form-label">Skill You Want to Learn</label>
              <input
                className="form-control"
                value={skillRequestedFromRecipient}
                onChange={(e) => setSkillRequestedFromRecipient(e.target.value)}
                list="partner-offered-skills"
                required
              />
              <datalist id="partner-offered-skills">
                {(partner.skillsOffered || []).map((s, idx) => (
                  <option key={idx} value={s.name} />
                ))}
              </datalist>
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Exchange Format</label>
              <select
                className="form-control"
                value={exchangeType}
                onChange={(e) => setExchangeType(e.target.value)}
              >
                <option value="Two-Way Swap">Two-Way Skill Swap</option>
                <option value="Mentorship">Guided Mentorship</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Proposed Schedule</label>
              <input
                className="form-control"
                value={proposedSchedule}
                onChange={(e) => setProposedSchedule(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Introductory Message</label>
            <textarea
              className="form-control"
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>

          <div style={{ marginBottom: 18 }}>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={handlePreviewRoadmap}
              disabled={loadingRoadmap}
            >
              <Sparkles size={15} />
              {loadingRoadmap ? 'Generating AI Roadmap...' : 'Preview AI 4-Week Study Roadmap'}
            </button>

            {roadmapPreview && (
              <div
                style={{
                  marginTop: 12,
                  padding: 14,
                  background: '#f8fafc',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-md)',
                }}
              >
                <p style={{ fontSize: '0.86rem', fontWeight: 600, marginBottom: 8 }}>
                  {roadmapPreview.summary}
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {roadmapPreview.weeks.map((w) => (
                    <div key={w.week} style={{ fontSize: '0.82rem' }}>
                      <strong>
                        Week {w.week}: {w.title}
                      </strong>
                      <ul style={{ margin: '4px 0 0 18px', padding: 0, color: 'var(--text-muted)' }}>
                        {w.tasks.map((t, i) => (
                          <li key={i}>{t}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              <Send size={16} />
              {submitting ? 'Sending Request...' : 'Send Exchange Request'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
