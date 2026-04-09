const admin = require('firebase-admin');
const path = require('path');
const fs = require('fs');

const keyPath = path.join(__dirname, 'serviceAccountKey.json');

if (fs.existsSync(keyPath)) {
  const serviceAccount = require(keyPath);
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
  });
} else {
  console.warn('⚠️  No se encontró serviceAccountKey.json');
  console.warn('   Descárgalo desde Firebase Console > Configuración > Cuentas de servicio');
  console.warn('   Guárdalo en: config/serviceAccountKey.json');
  console.warn('');
  console.warn('   Iniciando en MODO DEMO (sin Firebase real)...');
  console.warn('');
  // Initialize without credentials for demo mode
  admin.initializeApp({ projectId: 'mccare-demo' });
}

const db = admin.firestore();
const auth = admin.auth();

module.exports = { admin, db, auth };