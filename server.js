const express = require('express');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, 'data');
const UPLOAD_DIR = path.join(__dirname, 'uploads');
[DATA_DIR, UPLOAD_DIR].forEach(p => fs.mkdirSync(p, { recursive: true }));

const DB_FILE = path.join(DATA_DIR, 'store.json');
const readStore = () => JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
const writeStore = data => fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));

if (!fs.existsSync(DB_FILE)) {
  const adminHash = bcrypt.hashSync('Admin@123', 10);
  const studentHash = bcrypt.hashSync('Student@123', 10);
  writeStore({
    users: [
      { id: 1, name: 'ScholarTrack Administrator', email: 'admin@scholartrack.com', password: adminHash, role: 'admin', createdAt: new Date().toISOString() },
      { id: 2, name: 'Alex Student', email: 'student@example.com', password: studentHash, role: 'student', createdAt: new Date().toISOString() }
    ],
    scholarships: [
      { id: 1, title: 'Academic Excellence Grant', provider: 'ScholarTrack Foundation', amount: 25000, level: 'College', deadline: '2027-03-31', gpa: 90, description: 'For dedicated students with strong academic performance and community involvement.', requirements: 'Latest grades, certificate of enrollment, valid ID' },
      { id: 2, title: 'Future Leaders Scholarship', provider: 'Youth Development Council', amount: 15000, level: 'College', deadline: '2027-04-15', gpa: 85, description: 'Supports students who demonstrate leadership, service, and financial need.', requirements: 'Latest grades, proof of income, recommendation letter' },
      { id: 3, title: 'STEM Innovators Award', provider: 'Innovation Partners', amount: 30000, level: 'College', deadline: '2027-05-20', gpa: 88, description: 'For students pursuing science, technology, engineering, or mathematics.', requirements: 'Latest grades, enrollment form, short essay' }
    ],
    applications: [],
    nextUserId: 3,
    nextScholarshipId: 4,
    nextApplicationId: 1
  });
}

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(session({
  secret: process.env.SESSION_SECRET || 'change-this-scholartrack-session-secret',
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', maxAge: 1000 * 60 * 60 * 8 }
}));
app.use('/uploads', express.static(UPLOAD_DIR));
app.use(express.static(path.join(__dirname, 'public')));

const storage = multer.diskStorage({
  destination: (_, __, cb) => cb(null, UPLOAD_DIR),
  filename: (_, file, cb) => cb(null, `${Date.now()}-${crypto.randomBytes(5).toString('hex')}${path.extname(file.originalname).slice(0, 10)}`)
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_, file, cb) => {
    const ok = /\.(pdf|png|jpg|jpeg)$/i.test(file.originalname);
    cb(ok ? null : new Error('Only PDF, PNG, JPG, and JPEG files are allowed.'), ok);
  }
});

function auth(req, res, next) {
  if (!req.session.user) return res.status(401).json({ error: 'Please sign in to continue.' });
  next();
}
function admin(req, res, next) {
  if (!req.session.user || req.session.user.role !== 'admin') return res.status(403).json({ error: 'Administrator access required.' });
  next();
}
function publicUser(user) {
  const { password, ...safe } = user;
  return safe;
}

app.get('/api/me', (req, res) => res.json({ user: req.session.user || null }));
app.post('/api/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password || password.length < 8 || !/[A-Z]/.test(password) || !/[0-9]/.test(password) || !/[^A-Za-z0-9]/.test(password)) {
    return res.status(400).json({ error: 'Complete all fields. Password must be 8+ characters with an uppercase letter, number, and special character.' });
  }
  const store = readStore();
  if (store.users.some(u => u.email.toLowerCase() === email.toLowerCase())) return res.status(409).json({ error: 'An account with this email already exists.' });
  const user = { id: store.nextUserId++, name: name.trim(), email: email.toLowerCase().trim(), password: await bcrypt.hash(password, 10), role: 'student', createdAt: new Date().toISOString() };
  store.users.push(user); writeStore(store);
  req.session.user = publicUser(user);
  res.json({ user: req.session.user });
});
app.post('/api/login', async (req, res) => {
  const store = readStore();
  const user = store.users.find(u => u.email.toLowerCase() === String(req.body.email || '').toLowerCase());
  if (!user || !(await bcrypt.compare(req.body.password || '', user.password))) return res.status(401).json({ error: 'Incorrect email or password.' });
  req.session.user = publicUser(user);
  res.json({ user: req.session.user });
});
app.post('/api/logout', (req, res) => req.session.destroy(() => res.json({ ok: true })));

app.get('/api/scholarships', (_, res) => {
  const store = readStore();
  res.json(store.scholarships.sort((a,b) => new Date(a.deadline) - new Date(b.deadline)));
});
app.post('/api/scholarships', admin, (req, res) => {
  const { title, provider, amount, level, deadline, gpa, description, requirements } = req.body;
  if (!title || !provider || !amount || !deadline || !description) return res.status(400).json({ error: 'Please complete the required scholarship fields.' });
  const store = readStore();
  const item = { id: store.nextScholarshipId++, title, provider, amount: Number(amount), level: level || 'College', deadline, gpa: Number(gpa || 0), description, requirements: requirements || 'Contact the scholarship provider for details.' };
  store.scholarships.push(item); writeStore(store); res.status(201).json(item);
});
app.delete('/api/scholarships/:id', admin, (req, res) => {
  const store = readStore(); const id = Number(req.params.id);
  store.scholarships = store.scholarships.filter(s => s.id !== id);
  writeStore(store); res.json({ ok: true });
});

app.get('/api/applications', auth, (req, res) => {
  const store = readStore();
  const apps = req.session.user.role === 'admin' ? store.applications : store.applications.filter(a => a.userId === req.session.user.id);
  res.json(apps.map(a => ({ ...a, student: store.users.find(u => u.id === a.userId)?.name || 'Unknown student', email: store.users.find(u => u.id === a.userId)?.email || '' })));
});
app.post('/api/applications', auth, upload.array('documents', 5), (req, res) => {
  if (req.session.user.role !== 'student') return res.status(403).json({ error: 'Only student accounts can apply.' });
  const store = readStore();
  const scholarship = store.scholarships.find(s => s.id === Number(req.body.scholarshipId));
  if (!scholarship) return res.status(404).json({ error: 'Scholarship not found.' });
  if (new Date(scholarship.deadline) < new Date(new Date().toDateString())) return res.status(400).json({ error: 'The application deadline has passed.' });
  if (store.applications.some(a => a.userId === req.session.user.id && a.scholarshipId === scholarship.id)) return res.status(409).json({ error: 'You have already applied for this scholarship.' });
  const docs = (req.files || []).map(f => ({ name: f.originalname, url: `/uploads/${f.filename}` }));
  const application = {
    id: store.nextApplicationId++, userId: req.session.user.id, scholarshipId: scholarship.id,
    scholarshipTitle: scholarship.title, studentName: req.body.studentName || req.session.user.name,
    course: req.body.course || '', yearLevel: req.body.yearLevel || '', gpa: Number(req.body.gpa || 0),
    status: 'Pending', adminNote: '', documents: docs, submittedAt: new Date().toISOString()
  };
  store.applications.push(application); writeStore(store); res.status(201).json(application);
});
app.patch('/api/applications/:id/status', admin, (req, res) => {
  const allowed = ['Pending', 'Under Review', 'Approved', 'Rejected'];
  if (!allowed.includes(req.body.status)) return res.status(400).json({ error: 'Invalid application status.' });
  const store = readStore(); const item = store.applications.find(a => a.id === Number(req.params.id));
  if (!item) return res.status(404).json({ error: 'Application not found.' });
  item.status = req.body.status; item.adminNote = String(req.body.adminNote || '').slice(0, 500);
  item.reviewedAt = new Date().toISOString(); writeStore(store); res.json(item);
});

app.get('/api/dashboard', auth, (req, res) => {
  const store = readStore();
  const apps = req.session.user.role === 'admin' ? store.applications : store.applications.filter(a => a.userId === req.session.user.id);
  res.json({
    scholarships: store.scholarships.length, applications: apps.length,
    pending: apps.filter(a => a.status === 'Pending' || a.status === 'Under Review').length,
    approved: apps.filter(a => a.status === 'Approved').length,
    rejected: apps.filter(a => a.status === 'Rejected').length,
    students: store.users.filter(u => u.role === 'student').length
  });
});

app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) return res.status(400).json({ error: err.code === 'LIMIT_FILE_SIZE' ? 'Each file must be 5 MB or smaller.' : err.message });
  if (err) return res.status(400).json({ error: err.message || 'Something went wrong.' });
  next();
});
app.get('*', (_, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
app.listen(PORT, () => console.log(`ScholarTrack is running at http://localhost:${PORT}`));
