import { useState } from 'react';
import { Plus, Trash2, Save } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = [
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

const AVAILABILITY_SLOTS = [
  'Weekday Mornings',
  'Weekday Evenings',
  'Late Evenings',
  'Weekends',
];

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    college: user?.college || '',
    department: user?.department || '',
    yearOfStudy: user?.yearOfStudy || '2nd Year',
    bio: user?.bio || '',
    availability: user?.availability || [],
    links: user?.links || { github: '', linkedin: '', portfolio: '' },
    skillsOffered: user?.skillsOffered || [],
    skillsWanted: user?.skillsWanted || [],
  });

  const [newOffer, setNewOffer] = useState({
    name: '',
    category: 'Web Development',
    level: 'Intermediate',
    description: '',
  });
  const [newWant, setNewWant] = useState({
    name: '',
    category: 'AI & Data Science',
    targetLevel: 'Intermediate',
  });
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');

  const toggleAvailability = (slot) => {
    setForm((prev) => {
      const exists = prev.availability.includes(slot);
      return {
        ...prev,
        availability: exists
          ? prev.availability.filter((a) => a !== slot)
          : [...prev.availability, slot],
      };
    });
  };

  const addOfferedSkill = () => {
    if (!newOffer.name.trim()) return;
    setForm((prev) => ({
      ...prev,
      skillsOffered: [...prev.skillsOffered, { ...newOffer, name: newOffer.name.trim() }],
    }));
    setNewOffer({ name: '', category: 'Web Development', level: 'Intermediate', description: '' });
  };

  const removeOfferedSkill = (index) => {
    setForm((prev) => ({
      ...prev,
      skillsOffered: prev.skillsOffered.filter((_, idx) => idx !== index),
    }));
  };

  const addWantedSkill = () => {
    if (!newWant.name.trim()) return;
    setForm((prev) => ({
      ...prev,
      skillsWanted: [...prev.skillsWanted, { ...newWant, name: newWant.name.trim() }],
    }));
    setNewWant({ name: '', category: 'AI & Data Science', targetLevel: 'Intermediate' });
  };

  const removeWantedSkill = (index) => {
    setForm((prev) => ({
      ...prev,
      skillsWanted: prev.skillsWanted.filter((_, idx) => idx !== index),
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback('');
    try {
      const { data } = await api.put('/users/profile', form);
      setUser(data.user);
      setFeedback('Profile and skills saved! AI Match scores have been updated.');
    } catch (err) {
      setFeedback(err.response?.data?.message || 'Could not save profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page">
      <div className="container" style={{ maxWidth: 920 }}>
        <div style={{ marginBottom: 20 }}>
          <h1 style={{ fontSize: '1.85rem' }}>Student Profile & Skills</h1>
          <p style={{ color: 'var(--text-muted)', marginTop: 4 }}>
            Keep your offered and wanted skills up to date for sharper AI partner matching.
          </p>
        </div>

        {feedback && <div className="alert alert-success">{feedback}</div>}

        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <div className="card">
            <h3 style={{ fontSize: '1.15rem', marginBottom: 16 }}>Academic & Personal Info</h3>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  className="form-control"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">College / University</label>
                <input
                  className="form-control"
                  value={form.college}
                  onChange={(e) => setForm({ ...form, college: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Department</label>
                <input
                  className="form-control"
                  value={form.department}
                  onChange={(e) => setForm({ ...form, department: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Year of Study</label>
                <select
                  className="form-control"
                  value={form.yearOfStudy}
                  onChange={(e) => setForm({ ...form, yearOfStudy: e.target.value })}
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
              <label className="form-label">Bio</label>
              <textarea
                className="form-control"
                rows={3}
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Preferred Session Availability</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {AVAILABILITY_SLOTS.map((slot) => {
                  const selected = form.availability.includes(slot);
                  return (
                    <button
                      key={slot}
                      type="button"
                      className={`btn btn-sm ${selected ? 'btn-primary' : 'btn-outline'}`}
                      onClick={() => toggleAvailability(slot)}
                    >
                      {slot}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="card">
            <h3 style={{ fontSize: '1.15rem', marginBottom: 14 }}>Skills You Can Teach</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
              {form.skillsOffered.map((s, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '10px 14px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid #c7d2fe',
                    background: '#eef2ff',
                  }}
                >
                  <div>
                    <strong>{s.name}</strong>{' '}
                    <span className="badge badge-primary" style={{ marginLeft: 6 }}>
                      {s.level}
                    </span>{' '}
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginLeft: 6 }}>
                      {s.category}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => removeOfferedSkill(idx)}
                  >
                    <Trash2 size={16} color="var(--danger)" />
                  </button>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <input
                className="form-control"
                style={{ flex: 2, minWidth: 160 }}
                placeholder="Skill name (e.g. Node.js)"
                value={newOffer.name}
                onChange={(e) => setNewOffer({ ...newOffer, name: e.target.value })}
              />
              <select
                className="form-control"
                style={{ flex: 1, minWidth: 150 }}
                value={newOffer.category}
                onChange={(e) => setNewOffer({ ...newOffer, category: e.target.value })}
              >
                {CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
              <select
                className="form-control"
                style={{ width: 140 }}
                value={newOffer.level}
                onChange={(e) => setNewOffer({ ...newOffer, level: e.target.value })}
              >
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Advanced</option>
                <option>Expert</option>
              </select>
              <button type="button" className="btn btn-outline" onClick={addOfferedSkill}>
                <Plus size={16} /> Add
              </button>
            </div>
          </div>

          <div className="card">
            <h3 style={{ fontSize: '1.15rem', marginBottom: 14 }}>Skills You Want to Learn</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
              {form.skillsWanted.map((s, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '10px 14px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid #99f6e4',
                    background: '#f0fdfa',
                  }}
                >
                  <div>
                    <strong>{s.name}</strong>{' '}
                    <span className="badge badge-teal" style={{ marginLeft: 6 }}>
                      Target: {s.targetLevel}
                    </span>{' '}
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginLeft: 6 }}>
                      {s.category}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => removeWantedSkill(idx)}
                  >
                    <Trash2 size={16} color="var(--danger)" />
                  </button>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <input
                className="form-control"
                style={{ flex: 2, minWidth: 160 }}
                placeholder="Skill to learn (e.g. Figma)"
                value={newWant.name}
                onChange={(e) => setNewWant({ ...newWant, name: e.target.value })}
              />
              <select
                className="form-control"
                style={{ flex: 1, minWidth: 150 }}
                value={newWant.category}
                onChange={(e) => setNewWant({ ...newWant, category: e.target.value })}
              >
                {CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
              <select
                className="form-control"
                style={{ width: 140 }}
                value={newWant.targetLevel}
                onChange={(e) => setNewWant({ ...newWant, targetLevel: e.target.value })}
              >
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Advanced</option>
              </select>
              <button type="button" className="btn btn-outline" onClick={addWantedSkill}>
                <Plus size={16} /> Add
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              <Save size={17} /> {saving ? 'Saving Profile...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
