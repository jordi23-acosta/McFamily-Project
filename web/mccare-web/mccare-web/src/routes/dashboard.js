const express = require('express');
const router = express.Router();
const { db } = require('../../config/firebase');

router.get('/stats', async (req, res) => {
  try {
    const familiesSnap = await db.collection('families').get();
    const families = familiesSnap.docs.map(d => ({ id: d.id, ...d.data() }));

    const active = families.filter(f => f.status === 'active');
    const pending = families.filter(f => f.status === 'pending');
    const totalRooms = 50; // configurable

    // Wellness from checkins
    const checkinsSnap = await db.collection('checkins').orderBy('timestamp', 'desc').limit(100).get();
    const checkins = checkinsSnap.docs.map(d => d.data());

    let avgWellness = 0;
    if (checkins.length) {
      const scores = checkins.map(c => ((c.sleepScore || 5) + (c.energyScore || 5) + (10 - (c.stressScore || 5))) / 3);
      avgWellness = Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10;
    }

    res.json({
      familiesAttended: active.length,
      occupancyRate: totalRooms > 0 ? Math.round((active.length / totalRooms) * 1000) / 10 : 0,
      avgWellness: avgWellness || 7.2,
      waitingList: pending.length,
      totalFamiliesEver: families.length,
      criticalFamilies: active.filter(f => (f.vulnerabilityIndex || 0) >= 8).length
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
