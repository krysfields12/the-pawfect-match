import express from 'express';
import pool from './db/index.js';
import cors from 'cors';
import admin from 'firebase-admin';
import { getAuth } from 'firebase-admin/auth';

const base64 = process.env.FIREBASE_SERVICE_ACCOUNT_BASE64;

if (!base64) {
  throw new Error("Missing FIREBASE_SERVICE_ACCOUNT_BASE64 env variable");
}

const jsonString = Buffer.from(base64, 'base64').toString('utf8');
const serviceAccount = JSON.parse(jsonString);

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});


const firestore = admin.firestore();

// Verifies the Firebase ID token sent as "Authorization: Bearer <token>".
// The UID comes from the verified token, never from a client-supplied header.
const requireAuth = async (req, res, next) => {
  const header = req.header('authorization') || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Missing auth token' });

  try {
    const decoded = await getAuth().verifyIdToken(token);
    req.uid = decoded.uid;
    next();
  } catch (err) {
    console.error('Token verification failed:', err.code || err.message);
    res.status(401).json({ error: 'Invalid or expired token' });
  }
};

const isAdminUid = async (uid) => {
  const roleDoc = await firestore.collection('roles').doc(uid).get();
  return roleDoc.exists && roleDoc.data().role === 'admin';
};

// Use after requireAuth.
const requireAdmin = async (req, res, next) => {
  try {
    if (await isAdminUid(req.uid)) return next();
    res.status(403).json({ isAdmin: false, error: 'Access denied: Admins only' });
  } catch (err) {
    console.error('Admin check failed:', err);
    res.status(500).json({ isAdmin: false, error: 'Server error' });
  }
};

const app = express();
app.use(cors());
app.use(express.json());

// Test DB connection
const testConnection = async () => {
  try {
    const res = await pool.query('SELECT 1+1 AS result');
    console.log('DB Connected. Result:', res.rows[0].result);
  } catch (err) {
    console.error('DB Connection failed:', err);
  }
};
testConnection();

// DB Info
const dbInfo = await pool.query('SELECT current_database(), inet_server_addr(), inet_server_port();');
console.log('REALLY connected to:');
console.log('Database:', dbInfo.rows[0].current_database);
console.log('Host:', dbInfo.rows[0].inet_server_addr);
console.log('Port:', dbInfo.rows[0].inet_server_port);

app.get('/api/admin-check', requireAuth, async (req, res) => {
  try {
    if (await isAdminUid(req.uid)) return res.status(200).json({ isAdmin: true });
    return res.status(403).json({ isAdmin: false, error: 'Not an admin' });
  } catch (err) {
    console.error('Admin check failed:', err);
    return res.status(500).json({ isAdmin: false, error: 'Server error' });
  }
});

app.get('/api/admin/users', requireAuth, requireAdmin, async (req, res) => {
  try {
    const result = await getAuth().listUsers();
    res.json(result.users.map(user => ({
      id: user.uid,
      email: user.email,
      displayName: user.displayName
    })));
  } catch (err) {
    console.error('Failed to get users:', err);
    res.status(500).json({ message: 'Failed to get users' });
  }
});

app.put('/api/admin/users/:id', requireAuth, requireAdmin, async (req, res) => {
  const { displayName } = req.body;
  try {
    await getAuth().updateUser(req.params.id, { displayName });
    res.json({ message: 'User updated' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to update user' });
  }
});


app.post('/api/set-role', requireAuth, requireAdmin, async (req, res) => {
  const { targetUid, role } = req.body;
  if (!targetUid || !role) {
    return res.status(400).json({ error: 'Missing targetUid or role' });
  }
  if (!['admin', 'user'].includes(role)) {
    return res.status(400).json({ error: 'Invalid role' });
  }

  try {
    await firestore.collection('roles').doc(targetUid).set({ role });
    res.json({ message: `Role set to ${role} for UID ${targetUid}` });
  } catch (err) {
    console.error('Error setting role:', err);
    res.status(500).json({ error: 'Failed to set role' });
  }
});

app.delete('/api/delete-user/:uid', requireAuth, requireAdmin, async (req, res) => {
  const { uid } = req.params;

  try {
    await admin.auth().deleteUser(uid);
    res.json({ message: `User ${uid} deleted.` });
  } catch (err) {
    console.error('Error deleting user:', err);
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

// CRUD API: Dog Breeds
app.get('/api/dog-breeds', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM dog_breeds');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

app.get('/api/dog-breeds/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('SELECT * FROM dog_breeds WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Dog breed not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

app.put('/api/dog-breeds/:id', requireAuth, requireAdmin, async (req, res) => {
  const { id } = req.params;
  const { name, temperament, life_span, weight, height } = req.body;
  try {
    const result = await pool.query(
      'UPDATE dog_breeds SET name = $1, temperament = $2, life_span = $3, weight = $4, height = $5 WHERE id = $6 RETURNING *',
      [name, temperament, life_span, weight, height, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Dog breed not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

app.post('/api/dog-breeds', requireAuth, requireAdmin, async (req, res) => {
  const { name, temperament, life_span, weight, height } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO dog_breeds (name, temperament, life_span, weight, height) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [name, temperament, life_span, weight, height]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

app.delete('/api/dog-breeds/:id', requireAuth, requireAdmin, async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query(
      'DELETE FROM dog_breeds WHERE id = $1 RETURNING *',
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Dog breed not found' });
    }
    res.json({ message: 'Dog breed deleted', breed: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

// Matches
app.post('/api/matches', requireAuth, async (req, res) => {
  const userId = req.uid;
  const { breedId } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO matches (user_id, breed_id) VALUES ($1, $2) RETURNING *',
      [userId, breedId]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Error saving match:', err);
    res.status(500).json({ error: 'Failed to save match' });
  }
});

app.get('/api/matches/:userId', requireAuth, async (req, res) => {
  const { userId } = req.params;
  if (userId !== req.uid) return res.status(403).json({ error: 'Not your matches' });
  try {
    const result = await pool.query(
      'SELECT * FROM matches WHERE user_id = $1 ORDER BY matched_at DESC',
      [userId]
    );
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching matches:', err);
    res.status(500).json({ error: 'Failed to retrieve matches' });
  }
});

// Root Route
app.get('/', (req, res) => {
  res.send('Hello');
});

// Start Server
const PORT = process.env.PORT || 8080;
const startServer = async () => {
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}!~`);
  });
};
startServer();


