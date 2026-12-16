import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Building2 } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import StudentCard from '../components/StudentCard';
import ExchangeModal from '../components/ExchangeModal';

const CATEGORIES = [
  'All',
  'Web Development',
  'AI & Data Science',
  'Mobile Development',
  'UI/UX Design',
  'Cloud & DevOps',
  'Core CS & DSA',
  'Cybersecurity',
  'Languages & Soft Skills',
];

export default function ExplorePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [colleges, setColleges] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedCollege, setSelectedCollege] = useState('All');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [modalTarget, setModalTarget] = useState(null);
  const [toast, setToast] = useState('');

  useEffect(() => {
    api
      .get('/users/colleges')
      .then((res) => setColleges(res.data.colleges || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(true);
      api
        .get('/users', {
          params: {
            search,
            college: selectedCollege,
            category: selectedCategory,
          },
        })
        .then((res) => setStudents(res.data.users || []))
        .catch(() => setStudents([]))
        .finally(() => setLoading(false));
    }, 200);

    return () => clearTimeout(timer);
  }, [search, selectedCollege, selectedCategory]);

  const handlePropose = (student) => {
    if (!user) {
      navigate('/auth');
      return;
    }
    setModalTarget({ student });
  };

  return (
    <div className="page">
      <div className="container">
        <div style={{ marginBottom: 22 }}>
          <h1 style={{ fontSize: '1.85rem' }}>Multi-College Student Directory</h1>
          <p style={{ color: 'var(--text-muted)', marginTop: 4 }}>
            Discover mentors and peers across partner campuses by skill, college, or domain.
          </p>
        </div>

        {toast && <div className="alert alert-success">{toast}</div>}

        <div className="card" style={{ marginBottom: 22, padding: 18 }}>
          <div className="grid-2" style={{ marginBottom: 14 }}>
            <div style={{ position: 'relative' }}>
              <Search
                size={17}
                style={{ position: 'absolute', left: 12, top: 12, color: 'var(--text-light)' }}
              />
              <input
                className="form-control"
                style={{ paddingLeft: 38 }}
                placeholder="Search by skill (e.g. React, ML, Figma), student name, or college..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div style={{ position: 'relative' }}>
              <Building2
                size={17}
                style={{ position: 'absolute', left: 12, top: 12, color: 'var(--text-light)' }}
              />
              <select
                className="form-control"
                style={{ paddingLeft: 38 }}
                value={selectedCollege}
                onChange={(e) => setSelectedCollege(e.target.value)}
              >
                <option value="All">All Colleges ({colleges.length})</option>
                {colleges.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name} ({c.studentCount})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`btn btn-sm ${selectedCategory === cat ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="card">Loading campus directory...</div>
        ) : students.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 40 }}>
            <h3>No students matched your search</h3>
            <p style={{ color: 'var(--text-muted)', marginTop: 6 }}>
              Try clearing filters or searching for another skill keyword.
            </p>
          </div>
        ) : (
          <div className="grid-3">
            {students.map((student) => (
              <StudentCard
                key={student._id}
                student={student}
                isGuest={!user}
                onMessage={(s) => navigate(`/messages?partner=${s._id}`)}
                onProposeExchange={handlePropose}
              />
            ))}
          </div>
        )}

        {modalTarget && (
          <ExchangeModal
            partner={modalTarget.student}
            onClose={() => setModalTarget(null)}
            onSuccess={() => {
              setModalTarget(null);
              setToast('Exchange proposal sent successfully!');
            }}
          />
        )}
      </div>
    </div>
  );
}
