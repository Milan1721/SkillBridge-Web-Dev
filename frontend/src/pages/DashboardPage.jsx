import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Repeat,
  Coins,
  Star,
  ArrowRight,
  Clock,
  CheckCircle2,
  Building2,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import StudentCard from '../components/StudentCard';
import ExchangeModal from '../components/ExchangeModal';

export default function DashboardPage() {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [matches, setMatches] = useState([]);
  const [exchanges, setExchanges] = useState([]);
  const [colleges, setColleges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalTarget, setModalTarget] = useState(null);
  const [toast, setToast] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [matchRes, exRes, colRes] = await Promise.all([
        api.get('/matches'),
        api.get('/exchanges'),
        api.get('/users/colleges'),
      ]);
      setMatches(matchRes.data.matches || []);
      setExchanges(exRes.data.exchanges || []);
      setColleges(colRes.data.colleges || []);
    } catch {
      // handled gracefully
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const pendingIncoming = exchanges.filter(
    (ex) => ex.status === 'pending' && String(ex.recipient?._id) === String(user?._id)
  );
  const activeExchanges = exchanges.filter((ex) => ex.status === 'accepted');

  const handleExchangeSuccess = () => {
    setModalTarget(null);
    setToast('Skill exchange proposal sent with an AI 4-week roadmap!');
    loadData();
  };

  return (
    <div className="page">
      <div className="container">
        <div
          className="card"
          style={{
            background: 'linear-gradient(135deg, #4f46e5, #6366f1 55%, #0d9488)',
            color: '#fff',
            marginBottom: 24,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 20,
          }}
        >
          <div>
            <span className="badge" style={{ background: 'rgba(255,255,255,0.18)', color: '#fff', marginBottom: 10 }}>
              <Building2 size={14} /> {user?.college} • {user?.yearOfStudy}
            </span>
            <h1 style={{ fontSize: '1.75rem', marginBottom: 6 }}>
              Welcome back, {user?.name?.split(' ')[0]}!
            </h1>
            <p style={{ opacity: 0.9, fontSize: '0.95rem', maxWidth: 600 }}>
              You have {matches.filter((m) => m.matchType === 'Two-Way Swap').length} high-synergy two-way
              swap matches across {colleges.length} participating colleges.
            </p>
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Link to="/matches" className="btn" style={{ background: '#fff', color: 'var(--primary)' }}>
              <Sparkles size={16} /> View All AI Matches
            </Link>
            <Link
              to="/profile"
              className="btn"
              style={{ background: 'rgba(255,255,255,0.16)', color: '#fff', borderColor: 'rgba(255,255,255,0.3)' }}
            >
              Update Skills
            </Link>
          </div>
        </div>

        {toast && <div className="alert alert-success">{toast}</div>}

        <div className="grid-4" style={{ marginBottom: 28 }}>
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.86rem' }}>Skill Credits</span>
              <Coins size={18} color="#d97706" />
            </div>
            <div style={{ fontSize: '1.65rem', fontWeight: 800 }}>{user?.skillCredits ?? 120}</div>
          </div>

          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.86rem' }}>Active Swaps</span>
              <Repeat size={18} color="var(--primary)" />
            </div>
            <div style={{ fontSize: '1.65rem', fontWeight: 800 }}>{activeExchanges.length}</div>
          </div>

          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.86rem' }}>Pending Requests</span>
              <Clock size={18} color="var(--accent)" />
            </div>
            <div style={{ fontSize: '1.65rem', fontWeight: 800 }}>{pendingIncoming.length}</div>
          </div>

          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.86rem' }}>Peer Rating</span>
              <Star size={18} color="#eab308" fill="#eab308" />
            </div>
            <div style={{ fontSize: '1.65rem', fontWeight: 800 }}>
              {(user?.rating ?? 5).toFixed(1)} <span style={{ fontSize: '0.9rem', fontWeight: 500, color: 'var(--text-muted)' }}>({user?.exchangesCompleted || 0} done)</span>
            </div>
          </div>
        </div>

        {pendingIncoming.length > 0 && (
          <div className="card" style={{ marginBottom: 28, borderColor: '#fde68a', background: '#fffbeb' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
              <div>
                <h3 style={{ fontSize: '1.08rem', color: '#92400e' }}>
                  You have {pendingIncoming.length} incoming skill exchange request(s)!
                </h3>
                <p style={{ fontSize: '0.88rem', color: '#b45309', marginTop: 4 }}>
                  From {pendingIncoming.map((r) => `${r.sender?.name} (${r.sender?.college})`).join(', ')}
                </p>
              </div>
              <Link to="/exchanges" className="btn btn-primary btn-sm">
                Review Requests <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div>
            <h2 style={{ fontSize: '1.35rem' }}>Top AI Partner Recommendations</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Matched based on bidirectional skill complementarity and cross-college synergy
            </p>
          </div>
          <Link to="/matches" className="btn btn-outline btn-sm">
            See All Matches <ArrowRight size={15} />
          </Link>
        </div>

        {loading ? (
          <div className="card">Computing AI partner matches...</div>
        ) : (
          <div className="grid-3" style={{ marginBottom: 28 }}>
            {matches.slice(0, 3).map((m) => (
              <StudentCard
                key={m.student._id}
                student={m.student}
                matchInfo={m}
                onMessage={(student) => navigate(`/messages?partner=${student._id}`)}
                onProposeExchange={(student, info) => setModalTarget({ student, matchInfo: info })}
              />
            ))}
          </div>
        )}

        {activeExchanges.length > 0 && (
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3 style={{ fontSize: '1.15rem' }}>Active Learning Sessions</h3>
              <Link to="/exchanges" className="btn btn-ghost btn-sm">
                Open Workspace <ArrowRight size={15} />
              </Link>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {activeExchanges.map((ex) => {
                const isSender = String(ex.sender?._id) === String(user?._id);
                const partner = isSender ? ex.recipient : ex.sender;
                return (
                  <div
                    key={ex._id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: 10,
                      padding: '12px 14px',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--border)',
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <CheckCircle2 size={16} color="var(--success)" />
                        <strong>{partner?.name}</strong>
                        <span className="badge badge-neutral">{partner?.college}</span>
                      </div>
                      <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginTop: 4 }}>
                        {ex.skillOfferedBySender} ⇄ {ex.skillRequestedFromRecipient} • {ex.proposedSchedule}
                      </div>
                    </div>
                    <Link to="/exchanges" className="btn btn-outline btn-sm">
                      Open Roadmap & Notes
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {modalTarget && (
          <ExchangeModal
            partner={modalTarget.student}
            matchInfo={modalTarget.matchInfo}
            onClose={() => setModalTarget(null)}
            onSuccess={() => {
              handleExchangeSuccess();
              refreshUser();
            }}
          />
        )}
      </div>
    </div>
  );
}
