const express = require('express');
const router = express.Router();
const { db, auth } = require('../../config/firebase');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'mccare-secret-key-2026';

// Social worker login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const snapshot = await db.collection('socialWorkers')
      .where('email', '==', email).limit(1).get();

    if (snapshot.empty) return res.status(401).json({ error: 'Credenciales inválidas' });

    const worker = snapshot.docs[0];
    const data = worker.data();
    const valid = await bcrypt.compare(password, data.passwordHash);
    if (!valid) return res.status(401).json({ error: 'Credenciales inválidas' });

    const token = jwt.sign(
      { id: worker.id, email: data.email, name: data.name, role: data.role },
      JWT_SECRET, { expiresIn: '8h' }
    );

    res.json({ token, user: { id: worker.id, name: data.name, email: data.email, role: data.role } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create initial social worker (setup endpoint)
router.post('/setup', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const hash = await bcrypt.hash(password, 10);
    const docRef = await db.collection('socialWorkers').add({
      name, email, passwordHash: hash, role: role || 'social_worker', createdAt: new Date()
    });
    res.json({ id: docRef.id, message: 'Cuenta creada exitosamente' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
