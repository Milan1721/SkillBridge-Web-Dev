const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const skillOfferedSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: [
        'Web Development',
        'AI & Data Science',
        'Mobile Development',
        'UI/UX Design',
        'Cloud & DevOps',
        'Core CS & DSA',
        'Cybersecurity',
        'Languages & Soft Skills',
        'Other',
      ],
      default: 'Other',
    },
    level: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert'],
      default: 'Intermediate',
    },
    description: { type: String, default: '', trim: true },
  },
  { _id: true }
);

const skillWantedSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: [
        'Web Development',
        'AI & Data Science',
        'Mobile Development',
        'UI/UX Design',
        'Cloud & DevOps',
        'Core CS & DSA',
        'Cybersecurity',
        'Languages & Soft Skills',
        'Other',
      ],
      default: 'Other',
    },
    targetLevel: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Intermediate',
    },
  },
  { _id: true }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6, select: false },
    college: { type: String, required: true, trim: true },
    department: { type: String, default: 'Computer Science', trim: true },
    yearOfStudy: {
      type: String,
      enum: ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Postgraduate'],
      default: '2nd Year',
    },
    bio: { type: String, default: '', maxlength: 500 },
    avatarColor: { type: String, default: '#4f46e5' },
    availability: {
      type: [String],
      default: ['Weekends', 'Weekday Evenings'],
    },
    links: {
      github: { type: String, default: '' },
      linkedin: { type: String, default: '' },
      portfolio: { type: String, default: '' },
    },
    skillsOffered: { type: [skillOfferedSchema], default: [] },
    skillsWanted: { type: [skillWantedSchema], default: [] },
    skillCredits: { type: Number, default: 120 },
    exchangesCompleted: { type: Number, default: 0 },
    rating: { type: Number, default: 5.0 },
    reviewCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

module.exports = mongoose.model('User', userSchema);
