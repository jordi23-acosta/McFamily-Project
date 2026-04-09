const express = require('express');
const router = express.Router();
const { db } = require('../../config/firebase');

router.get('/', async (req, res) => {
  try {
    const familiesSnap = await db.collection('families').where('status', '==', 'active').get();
    const families = familiesSnap.docs.map(d => ({ id: d.id, ...d.data() }));
    const alerts = [];

    for (const f of families) {
      if ((f.vulnerabilityIndex || 0) >= 8) {
        alerts.push({ type: 'critical', familyId: f.id, familyName: f.familyName,
          message: `Índice de vulnerabilidad crítico: ${f.vulnerabilityIndex}`, date: new Date().toISOString() });
      }
      // Check latest checkin for stress
      const checkinSnap = await db.collection('checkins')
        .where('familyId', '==', f.id).orderBy('timestamp', 'desc').limit(1).get();
      if (!checkinSnap.empty) {
        const c = checkinSnap.docs[0].data();
        if ((c.stressScore || 0) >= 8) {
          alerts.push({ type: 'stress', familyId: f.id, familyName: f.familyName,
            message: `Nivel de estrés elevado: ${c.stressScore}/10`, date: c.date?.toDate?.()?.toISOString() || new Date().toISOString() });
        }
      }
    }

    alerts.sort((a, b) => (a.type === 'critical' ? -1 : 1));
    res.json(alerts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
