const express = require('express');
const router = express.Router();
const { db, auth } = require('../../config/firebase');
const { calculateVulnerability, getVulnerabilityLabel } = require('../utils/vulnerability');

// GET all families (sorted by vulnerability desc)
router.get('/', async (req, res) => {
  try {
    const { status, search } = req.query;
    let query = db.collection('families');

    if (status && status !== 'all') {
      query = query.where('status', '==', status);
    }

    const snapshot = await query.get();
    let families = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

    if (search) {
      const s = search.toLowerCase();
      families = families.filter(f =>
        (f.familyName || '').toLowerCase().includes(s) ||
        (f.childName || '').toLowerCase().includes(s) ||
        (f.caregiverName || '').toLowerCase().includes(s)
      );
    }

    // Sort by vulnerability desc
    families.sort((a, b) => (b.vulnerabilityIndex || 0) - (a.vulnerabilityIndex || 0));

    res.json(families);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET single family
router.get('/:id', async (req, res) => {
  try {
    const doc = await db.collection('families').doc(req.params.id).get();
    if (!doc.exists) return res.status(404).json({ error: 'Familia no encontrada' });
    res.json({ id: doc.id, ...doc.data() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET waiting list (pending families sorted by vulnerability)
router.get('/queue/waiting', async (req, res) => {
  try {
    const snapshot = await db.collection('families').where('status', '==', 'pending').get();
    let families = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    families.sort((a, b) => (b.vulnerabilityIndex || 0) - (a.vulnerabilityIndex || 0));
    res.json(families);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST register new family (Step 1: child info, Step 2: caregiver info)
router.post('/register', async (req, res) => {
  try {
    const {
      // Child info
      childName, childAge, diagnosis, diagnosisSeverity, treatmentType,
      treatmentMonths, hospitalName,
      // Caregiver info
      caregiverName, caregiverPhone, caregiverEmail, caregiverRelation,
      // Location info
      originState, originCity, originZipCode, distanceKm,
      // Social evaluation
      socioeconomicLevel, supportNetwork, isSingleParent,
      numberOfDependents, hasInsurance, insuranceType,
      // Additional
      additionalNotes, companions
    } = req.body;

    // Calculate vulnerability
    const vulnData = {
      distanceKm: distanceKm || 0,
      socioeconomicLevel: socioeconomicLevel || 3,
      supportNetwork: supportNetwork || 'moderada',
      diagnosisSeverity: diagnosisSeverity || 'moderado',
      treatmentMonths: treatmentMonths || 6,
      childAge: childAge || 8,
      isSingleParent: isSingleParent || false
    };

    const vulnerabilityIndex = calculateVulnerability(vulnData);
    const vulnerabilityLabel = getVulnerabilityLabel(vulnerabilityIndex);

    const familyData = {
      // Child
      childName, childAge: Number(childAge), diagnosis, diagnosisSeverity,
      treatmentType, treatmentMonths: Number(treatmentMonths) || 0, hospitalName,
      // Caregiver
      caregiverName, caregiverPhone, caregiverEmail,
      caregiverRelation: caregiverRelation || 'madre',
      familyName: `Familia ${caregiverName?.split(' ')[0] || ''}`,
      // Location
      originState, originCity, originZipCode, distanceKm: Number(distanceKm) || 0,
      // Social
      socioeconomicLevel: Number(socioeconomicLevel) || 3,
      supportNetwork: supportNetwork || 'moderada',
      isSingleParent: isSingleParent || false,
      numberOfDependents: Number(numberOfDependents) || 1,
      hasInsurance: hasInsurance || false, insuranceType: insuranceType || '',
      // Companions
      companions: companions || [],
      // Vulnerability
      vulnerabilityIndex, vulnerabilityLabel,
      // Status
      status: 'pending', // pending -> active -> discharged
      roomNumber: '',
      admissionDate: null,
      registrationDate: new Date().toISOString(),
      additionalNotes: additionalNotes || '',
      // App credentials (generated on accept)
      appEmail: '', appPassword: '',
      memberSince: ''
    };

    const docRef = await db.collection('families').add(familyData);

    res.json({
      id: docRef.id,
      vulnerabilityIndex,
      vulnerabilityLabel,
      message: 'Familia registrada exitosamente. Pendiente de aprobación.'
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST accept family - creates app account and assigns room
router.post('/:id/accept', async (req, res) => {
  try {
    const { roomNumber } = req.body;
    const familyDoc = await db.collection('families').doc(req.params.id).get();
    if (!familyDoc.exists) return res.status(404).json({ error: 'Familia no encontrada' });

    const family = familyDoc.data();

    // Generate app credentials
    const appEmail = `familia.${family.caregiverPhone?.replace(/\D/g, '') || Date.now()}@mccare.app`;
    const appPassword = generatePassword();

    // Create Firebase Auth account for the family (mobile app)
    let uid;
    try {
      const userRecord = await auth.createUser({
        email: appEmail,
        password: appPassword,
        displayName: family.familyName
      });
      uid = userRecord.uid;
    } catch (authErr) {
      // If user already exists, get their uid
      if (authErr.code === 'auth/email-already-exists') {
        const existing = await auth.getUserByEmail(appEmail);
        uid = existing.uid;
        await auth.updateUser(uid, { password: appPassword });
      } else {
        throw authErr;
      }
    }

    const now = new Date();
    const memberSince = now.toLocaleDateString('es-MX', { month: 'long', year: 'numeric' });

    // Update family document
    await db.collection('families').doc(req.params.id).update({
      status: 'active',
      roomNumber: roomNumber || '',
      admissionDate: now.toISOString(),
      appEmail,
      appPassword, // Store temporarily; in production use secure method
      memberSince,
      acceptedAt: now.toISOString()
    });

    // Also create the family profile in the 'families' collection that the mobile app reads
    // (using the Firebase Auth UID as document ID, matching the mobile app's expectation)
    await db.collection('families').doc(uid).set({
      familyName: family.familyName,
      caregiverName: family.caregiverName,
      childName: family.childName,
      childAge: family.childAge,
      diagnosis: family.diagnosis,
      roomNumber: roomNumber || '',
      admissionDate: admin_timestamp(now),
      phone: family.caregiverPhone,
      email: appEmail,
      memberSince,
      photoUrl: null
    }, { merge: true });

    res.json({
      message: 'Familia aceptada exitosamente',
      credentials: {
        phone: family.caregiverPhone,
        email: appEmail,
        password: appPassword
      },
      roomNumber
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST reject family
router.post('/:id/reject', async (req, res) => {
  try {
    const { reason } = req.body;
    await db.collection('families').doc(req.params.id).update({
      status: 'rejected',
      rejectionReason: reason || '',
      rejectedAt: new Date().toISOString()
    });
    res.json({ message: 'Solicitud rechazada' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT update family
router.put('/:id', async (req, res) => {
  try {
    await db.collection('families').doc(req.params.id).update(req.body);
    res.json({ message: 'Familia actualizada' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST add note to family
router.post('/:id/notes', async (req, res) => {
  try {
    const { content, author } = req.body;
    const note = { content, author, createdAt: new Date().toISOString() };
    const doc = await db.collection('families').doc(req.params.id).get();
    const notes = doc.data().notes || [];
    notes.push(note);
    await db.collection('families').doc(req.params.id).update({ notes });
    res.json({ message: 'Nota agregada', note });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Helpers
function generatePassword() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
  let pass = '';
  for (let i = 0; i < 8; i++) pass += chars[Math.floor(Math.random() * chars.length)];
  return pass;
}

function admin_timestamp(date) {
  const admin = require('firebase-admin');
  return admin.firestore.Timestamp.fromDate(date);
}

module.exports = router;
