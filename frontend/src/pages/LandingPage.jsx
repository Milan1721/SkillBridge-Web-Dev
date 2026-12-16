import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Building2,
  Repeat,
  BookOpen,
  ArrowRight,
  Users,
  CheckCircle2,
  Zap,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function LandingPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [colleges, setColleges] = useState([]);
  const [demoAccounts, setDemoAccounts] = useState([]);
  const [loggingInEmail, setLoggingInEmail] = useState('');

  useEffect(() => {
    if (user) {
      navigate('/dashboard', { replace: true });
      return;
    }

    api
      .get('/users/colleges')
      .then((res) => setColleges(res.data.colleges || []))
      .catch(() => {});

    api
      .get('/auth/demo-accounts')
      .then((res) => setDemoAccounts(res.data.accounts || []))
      .catch(() => {});
  }, [user, navigate]);

  const handleQuickDemoLogin = async (email) => {
    setLoggingInEmail(email);
    try {
      await login(email, 'password123');
      navigate('/dashboard');
    } catch {
      setLoggingInEmail('');
    }
  };

  return (
    <div>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="badge badge-primary" style={{ padding: '6px 14px', fontSize: '0.82rem' }}>
              <Sparkles size={14} /> AI-Powered Multi-College Skill Exchange
            </span>
            <h1 className="hero-title">
              Teach What You Know. <span className="gradient-text">Learn Across Campuses.</span>
            </h1>
            <p style={{ fontSize: '1.08rem', color: 'var(--text-muted)', maxWidth: 560, marginBottom: 28 }}>
              SkillBridge connects students across colleges to swap skills, find ideal learning partners
              through AI smart matching, and collaborate with structured 4-week study roadmaps.
            </p>

            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 28 }}>
              <Link to="/auth?mode=register" className="btn btn-primary">
                Create Student Profile <ArrowRight size={17} />
              </Link>
              <Link to="/explore" className="btn btn-outline">
                Browse Multi-College Peers
              </Link>
            </div>

            <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <CheckCircle2 size={16} color="var(--secondary)" /> Smart Bidirectional Matching
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <CheckCircle2 size={16} color="var(--secondary)" /> AI 4-Week Study Roadmaps
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <CheckCircle2 size={16} color="var(--secondary)" /> Real-Time Peer Chat
              </span>
            </div>
          </div>

          <div className="card" style={{ padding: 24, boxShadow: 'var(--shadow-lg)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <h3 style={{ fontSize: '1.08rem' }}>Live AI Swap Preview</h3>
              <span className="match-score-pill">96% Match</span>
            </div>

            <div
              style={{
                background: 'var(--surface-muted)',
                borderRadius: 'var(--radius-md)',
                padding: 14,
                marginBottom: 14,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: '0.88rem' }}>
                <strong>Aarav S. • IIT Delhi</strong>
                <span className="badge badge-primary">Offers React.js</span>
              </div>
              <div style={{ textAlign: 'center', color: 'var(--primary)', fontWeight: 600, fontSize: '0.82rem', margin: '6px 0' }}>
                ⇄ Cross-College Skill Swap ⇄
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontSize: '0.88rem' }}>
                <strong>Diya N. • NIT Trichy</strong>
                <span className="badge badge-teal">Offers Figma UI/UX</span>
              </div>
            </div>

            <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginBottom: 16 }}>
              <strong style={{ color: 'var(--text)' }}>AI Insight:</strong> Mutual two-way swap with shared
              weekend availability and cross-campus diversity synergy.
            </div>

            <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14 }}>
              <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-light)', marginBottom: 10 }}>
                INSTANT 1-CLICK DEMO LOGIN
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {demoAccounts.slice(0, 3).map((acc) => (
                  <button
                    key={acc._id}
                    type="button"
                    className="btn btn-outline btn-sm"
                    style={{ justifyContent: 'space-between', width: '100%' }}
                    onClick={() => handleQuickDemoLogin(acc.email)}
                    disabled={Boolean(loggingInEmail)}
                  >
                    <span>
                      <strong>{acc.name}</strong> ({acc.college})
                    </span>
                    <span style={{ color: 'var(--primary)' }}>
                      {loggingInEmail === acc.email ? 'Signing in...' : 'Enter Demo →'}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="page" style={{ minHeight: 'auto', paddingBottom: 48 }}>
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: 640, margin: '0 auto 36px' }}>
            <h2 style={{ fontSize: '1.85rem', marginBottom: 10 }}>How SkillBridge Works</h2>
            <p style={{ color: 'var(--text-muted)' }}>
              Built on the MERN stack with an intelligent matching engine designed for peer-to-peer campus learning.
            </p>
          </div>

          <div className="grid-3" style={{ marginBottom: 48 }}>
            <div className="card">
              <div className="brand-icon" style={{ marginBottom: 14 }}>
                <Users size={20} />
              </div>
              <h3 style={{ fontSize: '1.1rem', marginBottom: 8 }}>1. Build Your Skill Profile</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
                List your college, department, skills you can mentor others in, and skills you want to master next.
              </p>
            </div>

            <div className="card">
              <div className="brand-icon" style={{ marginBottom: 14, background: 'linear-gradient(135deg, #0d9488, #0284c7)' }}>
                <Zap size={20} />
              </div>
              <h3 style={{ fontSize: '1.1rem', marginBottom: 8 }}>2. AI Smart Partner Matching</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
                Our matching algorithm scores skill complementarity, cross-college synergy, and schedule overlap.
              </p>
            </div>

            <div className="card">
              <div className="brand-icon" style={{ marginBottom: 14, background: 'linear-gradient(135deg, #ea580c, #db2777)' }}>
                <BookOpen size={20} />
              </div>
              <h3 style={{ fontSize: '1.1rem', marginBottom: 8 }}>3. Swap & Track with Roadmaps</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
                Launch exchanges with auto-generated 4-week roadmaps, session notes, live chat, and peer reviews.
              </p>
            </div>
          </div>

          {colleges.length > 0 && (
            <div className="card" style={{ background: 'linear-gradient(135deg, #ffffff, #f8fafc)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 18 }}>
                <div>
                  <h3 style={{ fontSize: '1.25rem' }}>Participating College Network</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                    Students actively teaching and learning across campuses
                  </p>
                </div>
                <Link to="/explore" className="btn btn-outline btn-sm">
                  <Repeat size={15} /> Explore All Peers
                </Link>
              </div>
              <div className="grid-3">
                {colleges.map((col) => (
                  <div
                    key={col.name}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '12px 14px',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--border)',
                      background: '#fff',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <Building2 size={18} color="var(--primary)" />
                      <strong style={{ fontSize: '0.92rem' }}>{col.name}</strong>
                    </div>
                    <span className="badge badge-neutral">{col.studentCount} peer(s)</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
