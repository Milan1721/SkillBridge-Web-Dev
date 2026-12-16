import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  X,
  CheckCircle2,
  Sparkles,
  BookOpen,
  Link as LinkIcon,
  Star,
  MessageSquare,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function ExchangesPage() {
  const { user, refreshUser } = useAuth();
  const [exchanges, setExchanges] = useState([]);
  const [tab, setTab] = useState('all');
  const [expandedId, setExpandedId] = useState(null);
  const [noteInput, setNoteInput] = useState({});
  const [resourceInput, setResourceInput] = useState({});
  const [reviewInput, setReviewInput] = useState({});
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');

  const fetchExchanges = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/exchanges');
      const list = data.exchanges || [];
      setExchanges(list);
      if (list.length > 0 && !expandedId) {
        setExpandedId(list[0]._id);
      }
    } catch {
      setExchanges([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExchanges();
  }, []);

  const updateExchangeInState = (updated) => {
    setExchanges((prev) => prev.map((ex) => (ex._id === updated._id ? updated : ex)));
  };

  const handleStatusChange = async (id, status) => {
    try {
      const { data } = await api.patch(`/exchanges/${id}/status`, { status });
      updateExchangeInState(data.exchange);
      setFeedback(`Exchange marked as ${status}.`);
      refreshUser();
    } catch (err) {
      setFeedback(err.response?.data?.message || 'Status update failed.');
    }
  };

  const handleAddNote = async (e, id) => {
    e.preventDefault();
    const content = noteInput[id];
    if (!content?.trim()) return;
    try {
      const { data } = await api.post(`/exchanges/${id}/notes`, { content });
      updateExchangeInState(data.exchange);
      setNoteInput((prev) => ({ ...prev, [id]: '' }));
    } catch (err) {
      setFeedback(err.response?.data?.message || 'Could not add note.');
    }
  };

  const handleAddResource = async (e, id) => {
    e.preventDefault();
    const resObj = resourceInput[id] || {};
    if (!resObj.title?.trim() || !resObj.url?.trim()) return;
    try {
      const { data } = await api.post(`/exchanges/${id}/resources`, resObj);
      updateExchangeInState(data.exchange);
      setResourceInput((prev) => ({ ...prev, [id]: { title: '', url: '' } }));
    } catch (err) {
      setFeedback(err.response?.data?.message || 'Could not add resource.');
    }
  };

  const handleSubmitReview = async (e, id) => {
    e.preventDefault();
    const rev = reviewInput[id] || { rating: 5, comment: '' };
    try {
      const { data } = await api.post(`/exchanges/${id}/review`, rev);
      updateExchangeInState(data.exchange);
      setFeedback('Review submitted!');
      refreshUser();
    } catch (err) {
      setFeedback(err.response?.data?.message || 'Could not submit review.');
    }
  };

  const filtered = exchanges.filter((ex) => {
    const isIncoming = String(ex.recipient?._id) === String(user?._id);
    if (tab === 'incoming') return ex.status === 'pending' && isIncoming;
    if (tab === 'outgoing') return ex.status === 'pending' && !isIncoming;
    if (tab === 'active') return ex.status === 'accepted';
    if (tab === 'completed') return ex.status === 'completed';
    return true;
  });

  const statusBadge = (status) => {
    const map = {
      pending: 'badge-warning',
      accepted: 'badge-primary',
      completed: 'badge-success',
      declined: 'badge-danger',
      cancelled: 'badge-neutral',
    };
    return map[status] || 'badge-neutral';
  };

  return (
    <div className="page">
      <div className="container">
        <div style={{ marginBottom: 20 }}>
          <h1 style={{ fontSize: '1.85rem' }}>Skill Exchanges & Study Workspaces</h1>
          <p style={{ color: 'var(--text-muted)', marginTop: 4 }}>
            Manage incoming requests, follow AI-generated 4-week roadmaps, log session notes, and exchange reviews.
          </p>
        </div>

        {feedback && <div className="alert alert-success">{feedback}</div>}

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 22 }}>
          {[
            { key: 'all', label: `All (${exchanges.length})` },
            {
              key: 'incoming',
              label: `Incoming Pending (${
                exchanges.filter(
                  (e) => e.status === 'pending' && String(e.recipient?._id) === String(user?._id)
                ).length
              })`,
            },
            {
              key: 'outgoing',
              label: `Sent Pending (${
                exchanges.filter(
                  (e) => e.status === 'pending' && String(e.sender?._id) === String(user?._id)
                ).length
              })`,
            },
            {
              key: 'active',
              label: `Active (${exchanges.filter((e) => e.status === 'accepted').length})`,
            },
            {
              key: 'completed',
              label: `Completed (${exchanges.filter((e) => e.status === 'completed').length})`,
            },
          ].map((t) => (
            <button
              key={t.key}
              type="button"
              className={`btn btn-sm ${tab === t.key ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setTab(t.key)}
            >
              {t.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="card">Loading your exchanges...</div>
        ) : filtered.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 40 }}>
            <h3>No exchanges in this view</h3>
            <p style={{ color: 'var(--text-muted)', marginTop: 6, marginBottom: 16 }}>
              Head over to AI Matches to propose a skill swap with a peer from another college.
            </p>
            <Link to="/matches" className="btn btn-primary btn-sm">
              Discover AI Matches
            </Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {filtered.map((ex) => {
              const isSender = String(ex.sender?._id) === String(user?._id);
              const partner = isSender ? ex.recipient : ex.sender;
              const isExpanded = expandedId === ex._id;
              const alreadyReviewed = (ex.reviews || []).some(
                (r) => String(r.reviewer) === String(user?._id)
              );

              return (
                <div key={ex._id} className="card">
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      flexWrap: 'wrap',
                      gap: 14,
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                        <h3 style={{ fontSize: '1.15rem' }}>
                          {isSender ? `To: ${partner?.name}` : `From: ${partner?.name}`}
                        </h3>
                        <span className="badge badge-neutral">{partner?.college}</span>
                        <span className={`badge ${statusBadge(ex.status)}`} style={{ textTransform: 'capitalize' }}>
                          {ex.status}
                        </span>
                        <span className="badge badge-teal">{ex.exchangeType}</span>
                      </div>

                      <div style={{ marginTop: 8, fontSize: '0.94rem' }}>
                        <span className="skill-chip offer" style={{ marginRight: 8 }}>
                          {ex.sender?.name?.split(' ')[0]} teaches: {ex.skillOfferedBySender}
                        </span>
                        <span className="skill-chip want">
                          {ex.recipient?.name?.split(' ')[0]} teaches: {ex.skillRequestedFromRecipient}
                        </span>
                      </div>

                      {ex.message && (
                        <p style={{ marginTop: 10, fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                          “{ex.message}”
                        </p>
                      )}
                      <div style={{ marginTop: 6, fontSize: '0.82rem', color: 'var(--text-light)' }}>
                        Schedule: {ex.proposedSchedule}
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <Link
                        to={`/messages?partner=${partner?._id}`}
                        className="btn btn-outline btn-sm"
                      >
                        <MessageSquare size={15} /> Chat
                      </Link>

                      {ex.status === 'pending' && !isSender && (
                        <>
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => handleStatusChange(ex._id, 'accepted')}
                          >
                            <Check size={15} /> Accept
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => handleStatusChange(ex._id, 'declined')}
                          >
                            <X size={15} /> Decline
                          </button>
                        </>
                      )}

                      {ex.status === 'pending' && isSender && (
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => handleStatusChange(ex._id, 'cancelled')}
                        >
                          Cancel Request
                        </button>
                      )}

                      {ex.status === 'accepted' && (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleStatusChange(ex._id, 'completed')}
                        >
                          <CheckCircle2 size={15} /> Mark Completed (+30 Credits)
                        </button>
                      )}

                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => setExpandedId(isExpanded ? null : ex._id)}
                      >
                        {isExpanded ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
                        Workspace
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div
                      style={{
                        marginTop: 18,
                        paddingTop: 18,
                        borderTop: '1px solid var(--border)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 18,
                      }}
                    >
                      {ex.aiRoadmap?.weeks?.length > 0 && (
                        <div
                          style={{
                            background: 'linear-gradient(135deg, #eef2ff, #f8fafc)',
                            border: '1px solid #c7d2fe',
                            borderRadius: 'var(--radius-md)',
                            padding: 16,
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                            <Sparkles size={17} color="var(--primary)" />
                            <h4 style={{ fontSize: '1rem' }}>AI 4-Week Study Roadmap</h4>
                          </div>
                          <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: 12 }}>
                            {ex.aiRoadmap.summary}
                          </p>
                          <div className="grid-2">
                            {ex.aiRoadmap.weeks.map((w) => (
                              <div
                                key={w.week}
                                style={{
                                  background: '#fff',
                                  padding: 12,
                                  borderRadius: 'var(--radius-sm)',
                                  border: '1px solid var(--border)',
                                }}
                              >
                                <strong style={{ fontSize: '0.88rem' }}>
                                  Week {w.week}: {w.title}
                                </strong>
                                <ul style={{ margin: '6px 0 0 18px', padding: 0, fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                                  {w.tasks.map((t, idx) => (
                                    <li key={idx}>{t}</li>
                                  ))}
                                </ul>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="grid-2">
                        <div>
                          <h4 style={{ fontSize: '0.96rem', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
                            <BookOpen size={16} color="var(--primary)" /> Session Notes
                          </h4>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 10 }}>
                            {(ex.sessionNotes || []).length === 0 ? (
                              <p style={{ fontSize: '0.85rem', color: 'var(--text-light)' }}>
                                No session notes yet. Log what you covered together!
                              </p>
                            ) : (
                              ex.sessionNotes.map((n, i) => (
                                <div
                                  key={i}
                                  style={{
                                    background: 'var(--surface-muted)',
                                    padding: '8px 12px',
                                    borderRadius: 'var(--radius-sm)',
                                    fontSize: '0.85rem',
                                  }}
                                >
                                  <strong>{n.authorName}:</strong> {n.content}
                                </div>
                              ))
                            )}
                          </div>
                          <form onSubmit={(e) => handleAddNote(e, ex._id)} style={{ display: 'flex', gap: 8 }}>
                            <input
                              className="form-control"
                              placeholder="Add a session note..."
                              value={noteInput[ex._id] || ''}
                              onChange={(e) =>
                                setNoteInput((prev) => ({ ...prev, [ex._id]: e.target.value }))
                              }
                            />
                            <button type="submit" className="btn btn-outline btn-sm">
                              Add
                            </button>
                          </form>
                        </div>

                        <div>
                          <h4 style={{ fontSize: '0.96rem', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
                            <LinkIcon size={16} color="var(--secondary)" /> Shared Resources
                          </h4>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 10 }}>
                            {(ex.sharedResources || []).length === 0 ? (
                              <p style={{ fontSize: '0.85rem', color: 'var(--text-light)' }}>
                                Share helpful docs, GitHub repos, or Figma links.
                              </p>
                            ) : (
                              ex.sharedResources.map((r, i) => (
                                <a
                                  key={i}
                                  href={r.url}
                                  target="_blank"
                                  rel="noreferrer"
                                  style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    padding: '8px 12px',
                                    borderRadius: 'var(--radius-sm)',
                                    border: '1px solid var(--border)',
                                    fontSize: '0.85rem',
                                    color: 'var(--primary)',
                                  }}
                                >
                                  <span>{r.title}</span>
                                  <span style={{ color: 'var(--text-light)' }}>by {r.addedBy}</span>
                                </a>
                              ))
                            )}
                          </div>
                          <form
                            onSubmit={(e) => handleAddResource(e, ex._id)}
                            style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}
                          >
                            <input
                              className="form-control"
                              style={{ flex: 1, minWidth: 120 }}
                              placeholder="Resource title"
                              value={resourceInput[ex._id]?.title || ''}
                              onChange={(e) =>
                                setResourceInput((prev) => ({
                                  ...prev,
                                  [ex._id]: { ...(prev[ex._id] || {}), title: e.target.value },
                                }))
                              }
                            />
                            <input
                              className="form-control"
                              style={{ flex: 1, minWidth: 140 }}
                              placeholder="https://..."
                              value={resourceInput[ex._id]?.url || ''}
                              onChange={(e) =>
                                setResourceInput((prev) => ({
                                  ...prev,
                                  [ex._id]: { ...(prev[ex._id] || {}), url: e.target.value },
                                }))
                              }
                            />
                            <button type="submit" className="btn btn-outline btn-sm">
                              Share
                            </button>
                          </form>
                        </div>
                      </div>

                      {ex.status === 'completed' && (
                        <div
                          style={{
                            padding: 14,
                            background: '#fffbeb',
                            border: '1px solid #fde68a',
                            borderRadius: 'var(--radius-md)',
                          }}
                        >
                          <h4 style={{ fontSize: '0.96rem', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                            <Star size={16} color="#d97706" fill="#d97706" /> Peer Reviews
                          </h4>
                          {(ex.reviews || []).map((rev, i) => (
                            <div key={i} style={{ fontSize: '0.86rem', marginBottom: 6 }}>
                              <strong>{rev.reviewerName}</strong> rated <strong>{rev.rating}/5</strong>:{' '}
                              {rev.comment}
                            </div>
                          ))}
                          {!alreadyReviewed && (
                            <form
                              onSubmit={(e) => handleSubmitReview(e, ex._id)}
                              style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}
                            >
                              <select
                                className="form-control"
                                style={{ width: 110 }}
                                value={reviewInput[ex._id]?.rating || 5}
                                onChange={(e) =>
                                  setReviewInput((prev) => ({
                                    ...prev,
                                    [ex._id]: { ...(prev[ex._id] || {}), rating: Number(e.target.value) },
                                  }))
                                }
                              >
                                <option value={5}>5 ★</option>
                                <option value={4}>4 ★</option>
                                <option value={3}>3 ★</option>
                                <option value={2}>2 ★</option>
                                <option value={1}>1 ★</option>
                              </select>
                              <input
                                className="form-control"
                                style={{ flex: 1, minWidth: 200 }}
                                placeholder={`Leave feedback for ${partner?.name}...`}
                                value={reviewInput[ex._id]?.comment || ''}
                                onChange={(e) =>
                                  setReviewInput((prev) => ({
                                    ...prev,
                                    [ex._id]: { ...(prev[ex._id] || {}), comment: e.target.value },
                                  }))
                                }
                              />
                              <button type="submit" className="btn btn-primary btn-sm">
                                Submit Review
                              </button>
                            </form>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
