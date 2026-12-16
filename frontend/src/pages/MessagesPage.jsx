import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { io } from 'socket.io-client';
import { Send, MessageSquare } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function MessagesPage() {
  const { user, token } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const activePartnerId = searchParams.get('partner') || '';

  const [conversations, setConversations] = useState([]);
  const [allPeers, setAllPeers] = useState([]);
  const [activePartner, setActivePartner] = useState(null);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);

  const messagesEndRef = useRef(null);

  const loadConversations = async () => {
    try {
      const [convRes, peerRes] = await Promise.all([
        api.get('/messages/conversations'),
        api.get('/users'),
      ]);
      const convs = convRes.data.conversations || [];
      setConversations(convs);
      setAllPeers(peerRes.data.users || []);

      if (!activePartnerId && convs.length > 0) {
        setSearchParams({ partner: convs[0].partner._id }, { replace: true });
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadConversations();
  }, []);

  useEffect(() => {
    if (!activePartnerId) return;
    api
      .get(`/messages/${activePartnerId}`)
      .then((res) => {
        setActivePartner(res.data.partner);
        setMessages(res.data.messages || []);
      })
      .catch(() => {});
  }, [activePartnerId]);

  useEffect(() => {
    if (!token) return;
    const socket = io('/', { auth: { token } });
    socket.on('new_message', ({ message, senderId }) => {
      if (senderId === activePartnerId) {
        setMessages((prev) => [...prev, message]);
      }
      loadConversations();
    });
    return () => socket.disconnect();
  }, [token, activePartnerId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!draft.trim() || !activePartnerId) return;
    setSending(true);
    try {
      const { data } = await api.post(`/messages/${activePartnerId}`, { content: draft });
      setMessages((prev) => [...prev, data.message]);
      setDraft('');
      loadConversations();
    } finally {
      setSending(false);
    }
  };

  const convIds = new Set(conversations.map((c) => String(c.partner._id)));
  const extraPeers = allPeers.filter((p) => !convIds.has(String(p._id)));

  return (
    <div className="page">
      <div className="container">
        <div style={{ marginBottom: 18 }}>
          <h1 style={{ fontSize: '1.75rem' }}>Peer Messages</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
            Coordinate schedules, share links, and chat in real time with learning partners across colleges.
          </p>
        </div>

        <div className="chat-layout">
          <aside className="card chat-sidebar">
            <div style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--text-light)', padding: '6px 8px' }}>
              RECENT CHATS
            </div>
            {conversations.map((c) => {
              const isSelected = String(c.partner._id) === activePartnerId;
              return (
                <button
                  key={c.partner._id}
                  type="button"
                  onClick={() => setSearchParams({ partner: c.partner._id })}
                  style={{
                    textAlign: 'left',
                    padding: '10px 12px',
                    borderRadius: 'var(--radius-sm)',
                    border: 'none',
                    background: isSelected ? 'var(--primary-soft)' : 'transparent',
                    cursor: 'pointer',
                    marginBottom: 4,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong style={{ fontSize: '0.92rem', color: isSelected ? 'var(--primary)' : 'var(--text)' }}>
                      {c.partner.name}
                    </strong>
                    {c.unreadCount > 0 && (
                      <span className="badge badge-primary">{c.unreadCount}</span>
                    )}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-light)' }}>{c.partner.college}</div>
                  <div
                    style={{
                      fontSize: '0.8rem',
                      color: 'var(--text-muted)',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      marginTop: 2,
                    }}
                  >
                    {c.lastMessage}
                  </div>
                </button>
              );
            })}

            {extraPeers.length > 0 && (
              <>
                <div style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--text-light)', padding: '12px 8px 6px' }}>
                  START NEW CHAT
                </div>
                {extraPeers.map((p) => {
                  const isSelected = String(p._id) === activePartnerId;
                  return (
                    <button
                      key={p._id}
                      type="button"
                      onClick={() => setSearchParams({ partner: p._id })}
                      style={{
                        textAlign: 'left',
                        padding: '8px 12px',
                        borderRadius: 'var(--radius-sm)',
                        border: 'none',
                        background: isSelected ? 'var(--primary-soft)' : 'transparent',
                        cursor: 'pointer',
                        marginBottom: 4,
                      }}
                    >
                      <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{p.name}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-light)' }}>{p.college}</div>
                    </button>
                  );
                })}
              </>
            )}
          </aside>

          <section className="card chat-window">
            {activePartner ? (
              <>
                <div
                  style={{
                    padding: '14px 20px',
                    borderBottom: '1px solid var(--border)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <div>
                    <h3 style={{ fontSize: '1.05rem' }}>{activePartner.name}</h3>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      {activePartner.college} • {activePartner.department}
                    </div>
                  </div>
                </div>

                <div className="chat-messages">
                  {messages.length === 0 ? (
                    <div style={{ textAlign: 'center', margin: 'auto', color: 'var(--text-light)' }}>
                      <MessageSquare size={28} style={{ marginBottom: 8, opacity: 0.5 }} />
                      <p>Say hello to {activePartner.name.split(' ')[0]} and plan your skill swap!</p>
                    </div>
                  ) : (
                    messages.map((m) => {
                      const isMine = String(m.sender) === String(user?._id);
                      return (
                        <div key={m._id} className={`chat-bubble ${isMine ? 'mine' : 'theirs'}`}>
                          <div>{m.content}</div>
                          <div
                            style={{
                              fontSize: '0.7rem',
                              opacity: 0.7,
                              marginTop: 4,
                              textAlign: isMine ? 'right' : 'left',
                            }}
                          >
                            {new Date(m.createdAt).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </div>
                        </div>
                      );
                    })
                  )}
                  <div ref={messagesEndRef} />
                </div>

                <form
                  onSubmit={handleSend}
                  style={{
                    padding: 14,
                    borderTop: '1px solid var(--border)',
                    display: 'flex',
                    gap: 10,
                    background: '#fff',
                  }}
                >
                  <input
                    className="form-control"
                    placeholder={`Message ${activePartner.name.split(' ')[0]}...`}
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                  />
                  <button type="submit" className="btn btn-primary" disabled={sending || !draft.trim()}>
                    <Send size={16} /> Send
                  </button>
                </form>
              </>
            ) : (
              <div style={{ margin: 'auto', textAlign: 'center', padding: 40, color: 'var(--text-light)' }}>
                Select a student from the left sidebar to begin chatting.
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
