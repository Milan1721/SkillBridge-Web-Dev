import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Sparkles, UserPlus, LogIn } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const SKILL_CATEGORIES = [
  'Web Development',
  'AI & Data Science',
  'Mobile Development',
  'UI/UX Design',
  'Cloud & DevOps',
  'Core CS & DSA',
  'Cybersecurity',
  'Languages & Soft Skills',
  'Other',
];

export default function AuthPage() {
  const [searchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') === 'register' ? 'register' : 'login';
  const [mode, setMode] = useState(initialMode);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const [demoAccounts, setDemoAccounts] = useState([]);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    college: '',
    department: 'Computer Science',
    yearOfStudy: '2nd Year',
    bio: '',
    offerSkillName: '',
    offerCategory: 'Web Development',
    offerLevel: 'Intermediate',
    wantSkillName: '',
    wantCategory: 'AI & Data Science',
  });

  useEffect(() => {
    api
      .get('/auth/demo-accounts')
      .then((res) => setDemoAccounts(res.data.accounts || []))
      .catch(() => {});
  }, []);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(form.email, form.password);
      } else {
        await register({
          name: form.name,
          email: form.email,
          password: form.password,
          college: form.college,
          department: form.department,
          yearOfStudy: form.yearOfStudy,
          bio: form.bio,
          skillsOffered: form.offerSkillName.trim()
            ? [
                {
                  name: form.offerSkillName.trim(),
                  category: form.offerCategory,
                  level: form.offerLevel,
                },
              ]
            : [],
          skillsWanted: form.wantSkillName.trim()
            ? [
                {
                  name: form.wantSkillName.trim(),
                  category: form.wantCategory,
                  targetLevel: 'Intermediate',
                },
              ]
            : [],
        });
      }
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed. Please check your details.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async (email) => {
    setError('');
    setSubmitting(true);
    try {
      await login(email, 'password123');
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Demo login failed.');
      setSubmitting(false);
    }
  };

  return (
    <div className="page">
      <div className="container" style={{ maxWidth: 940 }}>
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <div className="card">
            <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
              <button
                type="button"
                className={`btn ${mode === 'login' ? 'btn-primary' : 'btn-outline'}`}
                style={{ flex: 1 }}
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
              >
                <LogIn size={16} /> Sign In
              </button>
              <button
                type="button"
                className={`btn ${mode === 'register' ? 'btn-primary' : 'btn-outline'}`}
                style={{ flex: 1 }}
                onClick={() => {
                  setMode('register');
                  setError('');
                }}
              >
                <UserPlus size={16} /> Register
              </button>
            </div>

            {error && <div className="alert alert-error">{error}</div>}

            <form onSubmit={handleSubmit}>
              {mode === 'register' && (
                <>
                  <div className="form-group">
                    <label className="form-label">Full Name</label>
                    <input
                      className="form-control"
                      name="name"
                      placeholder="e.g. Priya Patel"
                      value={form.name}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="grid-2">
                    <div className="form-group">
                      <label className="form-label">College / University</label>
                      <input
                        className="form-control"
                        name="college"
                        placeholder="e.g. NIT Surathkal"
                        value={form.college}
                        onChange={handleChange}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Year of Study</label>
                      <select
                        className="form-control"
                        name="yearOfStudy"
                        value={form.yearOfStudy}
                        onChange={handleChange}
                      >
                        <option>1st Year</option>
                        <option>2nd Year</option>
                        <option>3rd Year</option>
                        <option>4th Year</option>
                        <option>Postgraduate</option>
                      </select>
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Department / Major</label>
                    <input
                      className="form-control"
                      name="department"
                      value={form.department}
                      onChange={handleChange}
                    />
                  </div>
                </>
              )}

              <div className="form-group">
                <label className="form-label">College Email</label>
                <input
                  type="email"
                  className="form-control"
                  name="email"
                  placeholder="student@college.edu"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Password</label>
                <input
                  type="password"
                  className="form-control"
                  name="password"
                  placeholder="Minimum 6 characters"
                  value={form.password}
                  onChange={handleChange}
                  minLength={6}
                  required
                />
              </div>

              {mode === 'register' && (
                <>
                  <div className="grid-2">
                    <div className="form-group">
                      <label className="form-label">Primary Skill You Teach</label>
                      <input
                        className="form-control"
                        name="offerSkillName"
                        placeholder="e.g. React.js"
                        value={form.offerSkillName}
                        onChange={handleChange}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Category</label>
                      <select
                        className="form-control"
                        name="offerCategory"
                        value={form.offerCategory}
                        onChange={handleChange}
                      >
                        {SKILL_CATEGORIES.map((c) => (
                          <option key={c}>{c}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid-2">
                    <div className="form-group">
                      <label className="form-label">Skill You Want to Learn</label>
                      <input
                        className="form-control"
                        name="wantSkillName"
                        placeholder="e.g. Machine Learning"
                        value={form.wantSkillName}
                        onChange={handleChange}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Category</label>
                      <select
                        className="form-control"
                        name="wantCategory"
                        value={form.wantCategory}
                        onChange={handleChange}
                      >
                        {SKILL_CATEGORIES.map((c) => (
                          <option key={c}>{c}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </>
              )}

              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%' }}
                disabled={submitting}
              >
                {submitting
                  ? 'Please wait...'
                  : mode === 'login'
                  ? 'Sign In to SkillBridge'
                  : 'Create Student Account'}
              </button>
            </form>
          </div>

          <div className="card" style={{ background: 'linear-gradient(135deg, #eef2ff, #f0fdfa)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <Sparkles size={19} color="var(--primary)" />
              <h3 style={{ fontSize: '1.15rem' }}>Quick Demo Student Accounts</h3>
            </div>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: 16 }}>
              Explore multi-college AI matching, active exchanges, and real-time chat right away using
              any seeded campus profile (password: <code>password123</code>).
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {demoAccounts.map((acc) => (
                <button
                  key={acc._id}
                  type="button"
                  onClick={() => handleDemoLogin(acc.email)}
                  disabled={submitting}
                  className="card"
                  style={{
                    textAlign: 'left',
                    padding: '12px 14px',
                    cursor: 'pointer',
                    borderRadius: 'var(--radius-md)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong>{acc.name}</strong>
                    <span className="badge badge-primary">{acc.college}</span>
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 4 }}>
                    Teaches: {(acc.skillsOffered || []).map((s) => s.name).slice(0, 2).join(', ')}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--secondary)', marginTop: 2 }}>
                    Wants: {(acc.skillsWanted || []).map((s) => s.name).slice(0, 2).join(', ')}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
