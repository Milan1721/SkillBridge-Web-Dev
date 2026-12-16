import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, SlidersHorizontal } from 'lucide-react';
import api from '../services/api';
import StudentCard from '../components/StudentCard';
import ExchangeModal from '../components/ExchangeModal';

export default function MatchesPage() {
  const navigate = useNavigate();
  const [matches, setMatches] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);

  const [matchType, setMatchType] = useState('All');
  const [crossCollegeOnly, setCrossCollegeOnly] = useState(false);
  const [minScore, setMinScore] = useState(0);

  const [modalTarget, setModalTarget] = useState(null);
  const [toast, setToast] = useState('');

  const fetchMatches = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/matches', {
        params: {
          matchType,
          crossCollegeOnly,
          minScore,
        },
      });
      setMatches(data.matches || []);
      setMeta(data.meta || null);
    } catch {
      setMatches([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMatches();
  }, [matchType, crossCollegeOnly, minScore]);

  return (
    <div className="page">
      <div className="container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 16, marginBottom: 22 }}>
          <div>
            <span className="badge badge-primary" style={{ marginBottom: 8 }}>
              <Sparkles size={13} /> Smart AI Partner Matching
            </span>
            <h1 style={{ fontSize: '1.85rem' }}>Your Best Multi-College Skill Matches</h1>
            <p style={{ color: 'var(--text-muted)', marginTop: 4 }}>
              Ranked by bidirectional skill overlap, semantic domain similarity, cross-campus diversity, and schedule alignment.
            </p>
          </div>
          {meta && (
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <span className="badge badge-teal">{meta.twoWaySwaps} Two-Way Swaps</span>
              <span className="badge badge-neutral">{meta.crossCollegeMatches} Cross-College</span>
            </div>
          )}
        </div>

        {toast && <div className="alert alert-success">{toast}</div>}

        <div className="card" style={{ marginBottom: 24, padding: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 600, fontSize: '0.9rem' }}>
              <SlidersHorizontal size={16} /> Filters:
            </div>

            <select
              className="form-control"
              style={{ width: 'auto', minWidth: 170 }}
              value={matchType}
              onChange={(e) => setMatchType(e.target.value)}
            >
              <option value="All">All Match Types</option>
              <option value="Two-Way Swap">Two-Way Swap</option>
              <option value="Mentor Match">Mentor Match</option>
              <option value="Learner Match">Learner Match</option>
            </select>

            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: '0.9rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={crossCollegeOnly}
                onChange={(e) => setCrossCollegeOnly(e.target.checked)}
              />
              Cross-College Only
            </label>

            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 10, fontSize: '0.9rem' }}>
              Min Match Score: <strong>{minScore}%</strong>
              <input
                type="range"
                min={0}
                max={85}
                step={5}
                value={minScore}
                onChange={(e) => setMinScore(Number(e.target.value))}
              />
            </label>
          </div>
        </div>

        {loading ? (
          <div className="card">Analyzing skills across campuses...</div>
        ) : matches.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 40 }}>
            <h3>No matches meet the selected filters</h3>
            <p style={{ color: 'var(--text-muted)', marginTop: 6 }}>
              Try lowering the minimum score filter or adding more skills to your profile.
            </p>
          </div>
        ) : (
          <div className="grid-3">
            {matches.map((m) => (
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

        {modalTarget && (
          <ExchangeModal
            partner={modalTarget.student}
            matchInfo={modalTarget.matchInfo}
            onClose={() => setModalTarget(null)}
            onSuccess={() => {
              setModalTarget(null);
              setToast('Skill exchange request sent! View it on the Exchanges page.');
            }}
          />
        )}
      </div>
    </div>
  );
}
