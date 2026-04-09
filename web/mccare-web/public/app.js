// ═══════════════════════════════════
//  STATE
// ═══════════════════════════════════
const API = '';
let currentUser = null;
let currentFamilyId = null;
let regStep = 1;
let companions = [];
let _currentFamilyData = null;
let _alertFamilyId = null;

// ═══════════════════════════════════
//  NAVIGATION
// ═══════════════════════════════════
document.querySelectorAll('.nav-item').forEach(el => {
  el.addEventListener('click', () => showPage(el.dataset.page));
});

function showPage(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  const pg = document.getElementById('page-' + page);
  if (pg) pg.classList.add('active');
  const nav = document.querySelector(`.nav-item[data-page="${page}"]`);
  if (nav) nav.classList.add('active');
  if (page === 'dashboard') loadDashboard();
  if (page === 'families') loadFamilies();
  if (page === 'waiting') loadWaiting();
  if (page === 'alerts') loadAlerts();
  if (page === 'announcements') loadAnnouncements();
}

// ═══════════════════════════════════
//  AUTH
// ═══════════════════════════════════
function togglePassword() {
  const input = document.getElementById('loginPassword');
  const icon = document.querySelector('.toggle-pw');
  if (input.type === 'password') {
    input.type = 'text';
    if (icon) icon.textContent = 'visibility_off';
  } else {
    input.type = 'password';
    if (icon) icon.textContent = 'visibility';
  }
}

function handleLogin() {
  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;
  const errEl = document.getElementById('loginError');
  if (!email || !password) {
    errEl.textContent = 'Por favor ingresa tu correo y contraseña.';
    errEl.style.display = 'block';
    return;
  }
  const auth = window._firebaseAuth;
  if (!auth) {
    currentUser = { name: 'Admin', email };
    document.getElementById('loginPage').style.display = 'none';
    document.getElementById('app').style.display = 'flex';
    updateSidebarUser();
    loadDashboard();
    return;
  }
  window._signIn(auth, email, password)
    .then(cred => {
      currentUser = { name: cred.user.email.split('@')[0], email: cred.user.email };
      errEl.style.display = 'none';
      document.getElementById('loginPage').style.display = 'none';
      document.getElementById('app').style.display = 'flex';
      loadUserProfile(cred.user.email);
      loadDashboard();
    })
    .catch(() => {
      errEl.textContent = 'Correo o contraseña incorrectos.';
      errEl.style.display = 'block';
    });
}

function handleForgotPassword() {
  const email = document.getElementById('loginEmail').value;
  const errEl = document.getElementById('loginError');
  if (!email) {
    errEl.textContent = 'Ingresa tu correo primero.';
    errEl.style.display = 'block';
    return;
  }
  window._resetPassword(window._firebaseAuth, email)
    .then(() => {
      errEl.style.color = '#4CAF50';
      errEl.textContent = 'Se envió un correo para restablecer tu contraseña.';
      errEl.style.display = 'block';
    })
    .catch(() => {
      errEl.style.color = '#C62828';
      errEl.textContent = 'No se encontró una cuenta con ese correo.';
      errEl.style.display = 'block';
    });
}

function handleLogout() {
  if (window._firebaseAuth) window._firebaseAuth.signOut();
  document.getElementById('app').style.display = 'none';
  document.getElementById('loginPage').style.display = 'flex';
  currentUser = null;
}

// ═══════════════════════════════════
//  DASHBOARD
// ═══════════════════════════════════
async function loadDashboard() {
  document.getElementById('dashTime').textContent = 'Hoy, ' + new Date().toLocaleTimeString('es-MX',{hour:'2-digit',minute:'2-digit'});
  const db = window._firebaseDb;
  if (!db) return;
  const snap = await window._getDocs(window._collection(db, 'families'));
  const all = snap.docs.map(d => ({id: d.id, ...d.data()}));
  const active = all.filter(f => f.status === 'active');
  const pending = all.filter(f => f.status === 'pending');
  const critical = active.filter(f => f.vulnerabilityIndex >= 8);
  document.getElementById('statFamilies').textContent = active.length;
  document.getElementById('statOccupancy').textContent = (active.length / 50 * 100).toFixed(1) + '%';
  document.getElementById('statWellness').textContent = '7.2/10';
  document.getElementById('statWaiting').textContent = pending.length + ' fam.';
  document.getElementById('impactFamilies').textContent = all.length;
  document.getElementById('impactNights').textContent = (active.length * 30).toLocaleString();
  document.getElementById('impactSat').textContent = '89%';
  const banner = document.getElementById('alertBannerDash');
  if (critical.length > 0) {
    banner.innerHTML = `<div class="alert-banner critical">
      <div class="icon-circle" style="background:#FFCDD2;color:var(--red)"><span class="material-icons-outlined">warning</span></div>
      <div><strong>Atención requerida</strong><br><span>Hay ${critical.length} familia(s) en estado crítico que requieren intervención inmediata.</span></div>
    </div>`;
  } else { banner.innerHTML = ''; }
}

// ═══════════════════════════════════
//  FAMILIES
// ═══════════════════════════════════
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('familySearch').addEventListener('input', loadFamilies);
});

async function loadFamilies() {
  const db = window._firebaseDb;
  if (!db) return;
  const snap = await window._getDocs(window._collection(db, 'families'));
  let list = snap.docs.map(d => ({id: d.id, ...d.data()}));
  const search = document.getElementById('familySearch').value.toLowerCase();
  const status = document.getElementById('familyStatusFilter').value;
  if (status !== 'all') list = list.filter(f => f.status === status);
  if (search) list = list.filter(f =>
    (f.familyName||'').toLowerCase().includes(search) ||
    (f.childName||'').toLowerCase().includes(search) ||
    (f.caregiverName||'').toLowerCase().includes(search)
  );
  list.sort((a,b) => b.vulnerabilityIndex - a.vulnerabilityIndex);
  document.getElementById('familiesCount').textContent = list.length + ' familias encontradas';
  document.getElementById('familiesList').innerHTML = list.length
    ? list.map(f => familyCardHTML(f)).join('')
    : '<p style="color:var(--text2);text-align:center;padding:40px">No se encontraron familias.</p>';
}

function familyCardHTML(f) {
  const vuln = f.vulnerabilityIndex ?? '—';
  const vc = typeof f.vulnerabilityIndex === 'number' ? vulnClass(f.vulnerabilityIndex) : 'vuln-stable';
  const statusTag = f.status === 'active' ? '<span class="tag tag-active">Activa</span>' :
    f.status === 'pending' ? '<span class="tag tag-pending">Pendiente</span>' :
    '<span class="tag tag-rejected">Rechazada</span>';
  const labelTag = f.vulnerabilityIndex >= 8 ? '<span class="tag tag-critical">Crítico</span>' :
    f.vulnerabilityIndex >= 6 ? '<span class="tag tag-attention">Requiere atención</span>' : '';
  return `<div class="card family-card" onclick="showFamilyDetail('${f.id}')">
    <div class="vuln-circle ${vc}">${vuln}<small>Vulnerabilidad</small></div>
    <div class="info">
      <div style="display:flex;justify-content:space-between;align-items:center">
        <div><h3>${f.familyName || '—'}</h3><span class="sub">Cuidador: ${f.caregiverName || '—'}</span></div>
        <div class="tags">${statusTag} ${labelTag}</div>
      </div>
      <div class="details">
        <div class="detail"><label>Niño en tratamiento</label><span>${f.childName || '—'}</span></div>
        <div class="detail"><label>Diagnóstico</label><span>${f.diagnosis || '—'}</span></div>
        <div class="detail"><label>Fecha de ingreso</label><span>${f.admissionDate ? formatDate(f.admissionDate) : 'Pendiente'}</span></div>
        <div class="detail"><label>Habitación</label><span>${f.roomNumber || 'Sin asignar'}</span></div>
      </div>
    </div>
  </div>`;
}

function vulnClass(v) {
  if (v >= 8) return 'vuln-critical';
  if (v >= 6) return 'vuln-attention';
  if (v >= 4) return 'vuln-stable';
  return 'vuln-good';
}

// ═══════════════════════════════════
//  FAMILY DETAIL
// ═══════════════════════════════════
async function showFamilyDetail(id) {
  const db = window._firebaseDb;
  if (!db) return;
  const snap = await window._getDoc(window._doc(db, 'families', id));
  if (!snap.exists()) return;
  const f = {id: snap.id, ...snap.data()};
  currentFamilyId = id;

  document.getElementById('detailFamilyName').textContent = f.familyName;
  document.getElementById('detailId').textContent = 'ID: ' + f.id;
  const statusTag = f.status==='active'?'<span class="tag tag-active">Activa</span>':
    f.status==='pending'?'<span class="tag tag-pending">Pendiente</span>':'<span class="tag tag-rejected">Rechazada</span>';
  document.getElementById('detailTags').innerHTML = statusTag;

  const days = f.admissionDate ? Math.floor((Date.now() - new Date(f.admissionDate).getTime()) / 86400000) : 0;
  document.getElementById('detailMetrics').innerHTML = `
    <div class="metric-box"><span class="label">Vulnerabilidad</span><span class="val red">${f.vulnerabilityIndex}</span></div>
    <div class="metric-box"><span class="label">Estado emocional</span><span class="val">${f.vulnerabilityIndex>=8?'🔴 Crítico':'🟡 Atención'}</span></div>
    <div class="metric-box"><span class="label">Días en casa</span><span class="val">${days}</span></div>
    <div class="metric-box"><span class="label">Habitación</span><span class="val">${f.roomNumber||'—'}</span></div>`;

  const socioLabels = {1:'Alto',2:'Medio-alto',3:'Medio',4:'Medio-bajo',5:'Bajo'};
  const supportLabels = {fuerte:'Fuerte',moderada:'Moderada',debil:'Débil',ninguna:'Ninguna'};

  document.getElementById('tab-general').innerHTML = `<div class="info-grid">
    <div class="card info-section">
      <h4>👤 Cuidador Principal</h4>
      <div class="info-row"><label>Nombre</label><span>${f.caregiverName}</span></div>
      <div class="info-row"><label>Teléfono</label><span>${f.caregiverPhone}</span></div>
      <div class="info-row"><label>Email</label><span>${f.caregiverEmail}</span></div>
    </div>
    <div class="card info-section">
      <h4>👶 Niño en Tratamiento</h4>
      <div class="info-row"><label>Nombre</label><span>${f.childName}</span></div>
      <div class="info-row"><label>Edad</label><span>${f.childAge} años</span></div>
      <div class="info-row"><label>Diagnóstico</label><span>${f.diagnosis}</span></div>
    </div>
  </div>
  ${f.status==='pending'?`<div class="form-actions" style="margin-top:20px">
    <button class="btn btn-danger btn-sm" onclick="rejectFamily('${f.id}')">Rechazar</button>
    <button class="btn btn-success" onclick="openAcceptModal('${f.id}')">✅ Aceptar Familia</button>
  </div>`:''}`;

  document.getElementById('tab-social').innerHTML = `<div class="card">
    <h3>Evaluación Socioeconómica</h3>
    <div class="eval-badges" style="margin-top:16px">
      <div class="eval-badge"><label>💰 Nivel Socioeconómico</label><span class="tag tag-critical">${socioLabels[f.socioeconomicLevel]||'—'}</span></div>
      <div class="eval-badge"><label>👥 Red de Apoyo</label><span class="tag tag-attention">${supportLabels[f.supportNetwork]||'—'}</span></div>
    </div>
    <div class="vuln-banner ${f.vulnerabilityIndex>=8?'high':''}">
      <span class="material-icons-outlined">warning</span>
      <div><strong>Índice de Vulnerabilidad: ${f.vulnerabilityIndex}/10</strong></div>
    </div>
  </div>`;

  const events = [];
  if (f.admissionDate) events.push({text:'Ingreso',date:f.admissionDate,color:'var(--blue)'});
  if (f.registrationDate) events.push({text:'Registro en plataforma',date:f.registrationDate,color:'var(--green)'});
  document.getElementById('tab-history').innerHTML = `<div class="card"><h3>Historial</h3>
    ${events.map(e=>`<div class="timeline-item" style="margin-top:12px">
      <div class="timeline-dot" style="background:${e.color}"></div>
      <div class="content"><p>${e.text}</p><small>${formatDate(e.date)}</small></div>
    </div>`).join('')}
  </div>`;

  const notes = f.notes || [];
  document.getElementById('tab-notes').innerHTML = `<div class="card">
    <h3>Notas del caso</h3>
    ${notes.map(n=>`<div style="border-bottom:1px solid var(--border);padding:12px 0">
      <p style="font-size:14px">${n.content}</p>
      <small style="color:var(--text2)">${n.author} — ${formatDate(n.createdAt)}</small>
    </div>`).join('')}
    <div style="margin-top:16px">
      <textarea id="newNote" placeholder="Agregar nota..." style="width:100%;padding:10px;border:1px solid var(--border);border-radius:10px;font-family:inherit;min-height:60px;resize:vertical"></textarea>
      <button class="btn btn-primary btn-sm" style="margin-top:8px" onclick="addNote('${f.id}')">Agregar nota</button>
    </div>
  </div>`;

  document.querySelectorAll('#detailTabs .tab').forEach((t,i) => t.classList.toggle('active',i===0));
  document.querySelectorAll('#page-familyDetail .tab-content').forEach((t,i) => t.classList.toggle('active',i===0));
  showPage('familyDetail');
}

function switchTab(el) {
  document.querySelectorAll('#detailTabs .tab').forEach(t => t.classList.remove('active'));
  el.classList.add('active');
  document.querySelectorAll('#page-familyDetail .tab-content').forEach(t => t.classList.remove('active'));
  document.getElementById('tab-' + el.dataset.tab).classList.add('active');
}

async function addNote(id) {
  const content = document.getElementById('newNote').value;
  if (!content) return;
  const db = window._firebaseDb;
  const snap = await window._getDoc(window._doc(db, 'families', id));
  const notes = snap.data().notes || [];
  notes.push({content, author: currentUser?.name || 'Admin', createdAt: new Date().toISOString()});
  await window._updateDoc(window._doc(db, 'families', id), { notes });
  showFamilyDetail(id);
}

// ═══════════════════════════════════
//  WAITING LIST
// ═══════════════════════════════════
async function loadWaiting() {
  const db = window._firebaseDb;
  if (!db) return;
  const snap = await window._getDocs(window._collection(db, 'families'));
  const pending = snap.docs.map(d => ({id:d.id,...d.data()}))
    .filter(f => f.status === 'pending')
    .sort((a,b) => b.vulnerabilityIndex - a.vulnerabilityIndex);
  const el = document.getElementById('waitingList');
  if (!pending.length) {
    el.innerHTML = '<div class="card" style="text-align:center;padding:40px;color:var(--text2)"><span class="material-icons-outlined" style="font-size:48px;color:var(--text3)">hourglass_empty</span><p style="margin-top:12px">No hay familias en lista de espera</p></div>';
    return;
  }
  el.innerHTML = pending.map((f,i) => `<div class="card family-card" style="margin-bottom:12px">
    <div style="font-size:20px;font-weight:700;color:var(--text2);width:32px;text-align:center">#${i+1}</div>
    <div class="vuln-circle ${vulnClass(f.vulnerabilityIndex)}">${f.vulnerabilityIndex}<small>Vuln.</small></div>
    <div class="info" style="flex:1">
      <h3>${f.familyName}</h3>
      <span class="sub">${f.childName}, ${f.childAge} años — ${f.diagnosis}</span>
      <div style="margin-top:4px;font-size:12px;color:var(--text2)">Origen: ${f.originCity||''}, ${f.originState||''} (${f.distanceKm||0} km)</div>
    </div>
    <div style="display:flex;gap:8px">
      <button class="btn btn-danger btn-sm" onclick="event.stopPropagation();rejectFamily('${f.id}')">Rechazar</button>
      <button class="btn btn-success btn-sm" onclick="event.stopPropagation();openAcceptModal('${f.id}')">Aceptar</button>
    </div>
  </div>`).join('');
}

// ═══════════════════════════════════
//  ACCEPT / REJECT
// ═══════════════════════════════════
async function openAcceptModal(id) {
  currentFamilyId = id;
  const db = window._firebaseDb;
  const snap = await window._getDoc(window._doc(db, 'families', id));
  _currentFamilyData = {id: snap.id, ...snap.data()};
  document.getElementById('acceptFamilyName').textContent = _currentFamilyData.familyName;
  document.getElementById('acceptRoom').value = '';
  document.getElementById('acceptModal').classList.add('open');
}

async function confirmAccept() {
  const room = document.getElementById('acceptRoom').value;
  if (!room) { alert('Ingresa un número de habitación'); return; }
  const f = _currentFamilyData;
  const password = generatePassword();
  const appEmail = `familia.${f.caregiverPhone?.replace(/\D/g,'') || Date.now()}@mccare.app`;
  const db = window._firebaseDb;
  await window._updateDoc(window._doc(db, 'families', currentFamilyId), {
    status: 'active', roomNumber: room,
    admissionDate: new Date().toISOString(), appEmail, appPassword: password,
    memberSince: new Date().toLocaleDateString('es-MX',{month:'long',year:'numeric'})
  });
  closeModal('acceptModal');
  document.getElementById('credsContent').innerHTML = `
    <p>📱 <strong>Teléfono:</strong> ${f.caregiverPhone}</p>
    <p>📧 <strong>Email:</strong> ${appEmail}</p>
    <p>🔑 <strong>Contraseña:</strong> ${password}</p>
    <p>🏠 <strong>Habitación:</strong> ${room}</p>`;
  document.getElementById('credsModal').classList.add('open');
  loadWaiting();
  loadDashboard();
}

async function rejectFamily(id) {
  if (!confirm('¿Estás segura de rechazar esta solicitud?')) return;
  const db = window._firebaseDb;
  await window._updateDoc(window._doc(db, 'families', id), { status: 'rejected' });
  loadFamilies();
  loadWaiting();
}

function closeModal(id) { document.getElementById(id).classList.remove('open'); }

function generatePassword() {
  const c = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
  let p = '';
  for (let i = 0; i < 8; i++) p += c[Math.floor(Math.random() * c.length)];
  return p;
}

// ═══════════════════════════════════
//  APPOINTMENTS & ACTIVITIES
// ═══════════════════════════════════
function openAppointmentModal(id, name) {
  _alertFamilyId = id;
  document.getElementById('appointmentFamilyName').textContent = 'Familia: ' + name;
  document.getElementById('apptPsychologist').value = '';
  document.getElementById('apptDate').value = '';
  document.getElementById('apptTime').value = '';
  document.getElementById('apptNotes').value = '';
  document.getElementById('appointmentModal').classList.add('open');
}

async function saveAppointment() {
  const psychologist = document.getElementById('apptPsychologist').value;
  const date = document.getElementById('apptDate').value;
  const time = document.getElementById('apptTime').value;
  const notes = document.getElementById('apptNotes').value;
  if (!psychologist || !date || !time) { alert('Completa psicólogo, fecha y hora'); return; }
  const db = window._firebaseDb;
  const snap = await window._getDoc(window._doc(db, 'families', _alertFamilyId));
  const appointments = snap.data().appointments || [];
  appointments.push({ psychologist, date, time, notes, createdAt: new Date().toISOString() });
  await window._updateDoc(window._doc(db, 'families', _alertFamilyId), { appointments });
  closeModal('appointmentModal');
  alert('✅ Cita agendada correctamente.');
}

function openActivitiesModal(id, name) {
  _alertFamilyId = id;
  document.getElementById('activitiesFamilyName').textContent = 'Familia: ' + name;
  document.getElementById('activityNote').value = '';
  const acts = ['Dibujo y pintura','Lectura','Música','Manualidades','Juegos de mesa','Yoga infantil','Jardinería','Cocina','Cine','Escritura creativa','Baile','Rompecabezas'];
  document.getElementById('activitiesList').innerHTML = acts.map(a =>
    `<label style="display:flex;align-items:center;gap:6px;padding:6px 12px;border:1.5px solid var(--border);border-radius:20px;cursor:pointer;font-size:13px">
      <input type="checkbox" value="${a}" style="accent-color:#1976D2"> ${a}
    </label>`
  ).join('');
  document.getElementById('activitiesModal').classList.add('open');
}

async function saveActivities() {
  const selected = [...document.querySelectorAll('#activitiesList input[type=checkbox]:checked')].map(c => c.value);
  const note = document.getElementById('activityNote').value;
  if (!selected.length && !note) { alert('Selecciona al menos una actividad o escribe una nota'); return; }
  const db = window._firebaseDb;
  const snap = await window._getDoc(window._doc(db, 'families', _alertFamilyId));
  const recommendations = snap.data().recommendations || [];
  recommendations.push({ activities: selected, note, createdAt: new Date().toISOString() });
  await window._updateDoc(window._doc(db, 'families', _alertFamilyId), { recommendations });
  closeModal('activitiesModal');
  alert('✅ Actividades recomendadas guardadas.');
}

// ═══════════════════════════════════
//  ALERTS
// ═══════════════════════════════════
async function loadAlerts() {
  const db = window._firebaseDb;
  if (!db) return;
  const snap = await window._getDocs(window._collection(db, 'families'));
  const active = snap.docs.map(d => ({id:d.id,...d.data()})).filter(f => f.status === 'active');
  const alerts = [];
  active.forEach(f => {
    if (f.vulnerabilityIndex >= 8) alerts.push({type:'critical',family:f.familyName,msg:`Índice crítico: ${f.vulnerabilityIndex}/10`,id:f.id});
    else if (f.vulnerabilityIndex >= 6) alerts.push({type:'stress',family:f.familyName,msg:`Requiere seguimiento: ${f.vulnerabilityIndex}/10`,id:f.id});
  });
  const el = document.getElementById('alertsList');
  if (!alerts.length) {
    el.innerHTML = '<div class="card" style="text-align:center;padding:40px;color:var(--text2)"><span class="material-icons-outlined" style="font-size:48px;color:var(--green)">check_circle</span><p style="margin-top:12px">No hay alertas activas</p></div>';
    return;
  }
  el.innerHTML = alerts.map(a => `<div class="alert-item ${a.type}">
    <div class="icon-circle" style="width:36px;height:36px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:${a.type==='critical'?'#FFCDD2':'#FFE0B2'};color:${a.type==='critical'?'var(--red)':'var(--orange)'}">
      <span class="material-icons-outlined" style="font-size:18px">${a.type==='critical'?'warning':'info'}</span>
    </div>
    <div class="content" onclick="showFamilyDetail('${a.id}')" style="flex:1;cursor:pointer"><strong>${a.family}</strong><p>${a.msg}</p></div>
    <div style="display:flex;gap:8px;flex-shrink:0">
      <button class="btn btn-sm" style="background:#7B1FA2;color:#fff" onclick="openAppointmentModal('${a.id}','${a.family}')">
        <span class="material-icons-outlined" style="font-size:15px">psychology</span> Cita psicólogo
      </button>
      <button class="btn btn-sm" style="background:#1976D2;color:#fff" onclick="openActivitiesModal('${a.id}','${a.family}')">
        <span class="material-icons-outlined" style="font-size:15px">sports_esports</span> Recomendar actividad
      </button>
    </div>
  </div>`).join('');
}

// ═══════════════════════════════════
//  REGISTRATION
// ═══════════════════════════════════
function regNextStep(step) {
  if (step === 2 && regStep === 1) {
    if (!document.getElementById('regChildName').value || !document.getElementById('regChildAge').value ||
        !document.getElementById('regDiagnosis').value || !document.getElementById('regSeverity').value) {
      alert('Por favor completa los campos obligatorios del niño'); return;
    }
  }
  if (step === 3 && regStep === 2) {
    if (!document.getElementById('regCaregiverName').value || !document.getElementById('regPhone').value) {
      alert('Por favor completa nombre y teléfono del cuidador'); return;
    }
  }
  if (step === 4 && regStep === 3) {
    if (!document.getElementById('regSocioeconomic').value || !document.getElementById('regSupport').value) {
      alert('Por favor completa la evaluación social'); return;
    }
    buildSummary();
  }
  regStep = step;
  document.querySelectorAll('.form-step').forEach(s => s.style.display = 'none');
  document.getElementById('regStep' + step).style.display = 'block';
  document.querySelectorAll('#regSteps .step').forEach(s => {
    const n = parseInt(s.dataset.step);
    s.classList.remove('active','done');
    if (n === step) s.classList.add('active');
    if (n < step) s.classList.add('done');
  });
}

function buildSummary() {
  const childName = document.getElementById('regChildName').value;
  const childAge = document.getElementById('regChildAge').value;
  const diagnosis = document.getElementById('regDiagnosis').value;
  const severity = document.getElementById('regSeverity').value;
  const caregiver = document.getElementById('regCaregiverName').value;
  const phone = document.getElementById('regPhone').value;
  const state = document.getElementById('regState').value;
  const city = document.getElementById('regCity').value;
  const socio = document.getElementById('regSocioeconomic').value;
  const support = document.getElementById('regSupport').value;
  const socioLabels = {1:'Alto',2:'Medio-alto',3:'Medio',4:'Medio-bajo',5:'Bajo'};
  const distKm = parseFloat(document.getElementById('distanceResult').dataset.km || 0);
  const vuln = calcVulnPreview({
    distanceKm: distKm, socioeconomicLevel: parseInt(socio), supportNetwork: support,
    diagnosisSeverity: severity, treatmentMonths: parseInt(document.getElementById('regTreatmentMonths').value || 6),
    childAge: parseInt(childAge), isSingleParent: document.getElementById('regSingleParent').value === 'true'
  });
  document.getElementById('regSummary').innerHTML = `
    <div class="info-grid" style="margin-bottom:16px">
      <div class="card info-section">
        <h4>👶 Niño</h4>
        <div class="info-row"><label>Nombre</label><span>${childName}</span></div>
        <div class="info-row"><label>Edad</label><span>${childAge} años</span></div>
        <div class="info-row"><label>Diagnóstico</label><span>${diagnosis} (${severity})</span></div>
      </div>
      <div class="card info-section">
        <h4>👨‍👩‍👧 Cuidador</h4>
        <div class="info-row"><label>Nombre</label><span>${caregiver}</span></div>
        <div class="info-row"><label>Teléfono</label><span>${phone}</span></div>
        <div class="info-row"><label>Origen</label><span>${city}, ${state}</span></div>
      </div>
    </div>
    <div class="card" style="background:${vuln>=8?'#FFEBEE':'#FFF3E0'}">
      <strong>Índice de Vulnerabilidad calculado: ${vuln}/10</strong>
      <p style="font-size:13px;margin-top:4px">${vuln>=8?'Crítico — Prioridad alta':vuln>=6?'Requiere atención':'Estable'}</p>
    </div>`;
}

function calcVulnPreview(f) {
  let score = 0;
  const dist = f.distanceKm || 0;
  score += (dist > 500 ? 1 : dist > 200 ? 0.7 : dist > 100 ? 0.4 : 0.1) * 1.5;
  score += ((f.socioeconomicLevel || 3) / 5) * 2;
  const supportMap = {ninguna:1, debil:0.8, moderada:0.4, fuerte:0.1};
  score += (supportMap[f.supportNetwork] || 0.5) * 1.5;
  const sevMap = {critico:1, grave:0.8, moderado:0.5, leve:0.2};
  score += (sevMap[f.diagnosisSeverity] || 0.5) * 2;
  const months = f.treatmentMonths || 6;
  score += (months > 18 ? 1 : months > 12 ? 0.7 : months > 6 ? 0.4 : 0.2) * 1;
  const age = f.childAge || 8;
  score += (age < 3 ? 1 : age < 6 ? 0.8 : age < 10 ? 0.5 : 0.3) * 1;
  score += (f.isSingleParent ? 1 : 0.2) * 1;
  return Math.min(10, Math.round(score * 10) / 10);
}

async function submitRegistration() {
  const distKm = parseFloat(document.getElementById('distanceResult').dataset.km || 0);
  const newFamily = {
    childName: document.getElementById('regChildName').value,
    childAge: parseInt(document.getElementById('regChildAge').value),
    diagnosis: document.getElementById('regDiagnosis').value,
    diagnosisSeverity: document.getElementById('regSeverity').value,
    treatmentType: document.getElementById('regTreatmentType').value,
    treatmentMonths: parseInt(document.getElementById('regTreatmentMonths').value || 6),
    hospitalName: document.getElementById('regHospital').value,
    caregiverName: document.getElementById('regCaregiverName').value,
    caregiverPhone: document.getElementById('regPhone').value,
    caregiverEmail: document.getElementById('regEmail').value,
    caregiverRelation: document.getElementById('regRelation').value,
    originState: document.getElementById('regState').value,
    originCity: document.getElementById('regCity').value,
    originZipCode: document.getElementById('regZipCode').value,
    distanceKm: distKm, socioeconomicLevel: parseInt(document.getElementById('regSocioeconomic').value),
    supportNetwork: document.getElementById('regSupport').value,
    isSingleParent: document.getElementById('regSingleParent').value === 'true',
    numberOfDependents: parseInt(document.getElementById('regDependents').value || 1),
    hasInsurance: document.getElementById('regInsurance').value === 'true',
    insuranceType: document.getElementById('regInsuranceType').value,
    additionalNotes: document.getElementById('regNotes').value,
    companions: [...companions], status: 'pending', roomNumber: '',
    admissionDate: null, registrationDate: new Date().toISOString(), memberSince: '', notes: []
  };
  newFamily.familyName = 'Familia ' + (newFamily.caregiverName?.split(' ')[0] || '');
  newFamily.vulnerabilityIndex = calcVulnPreview(newFamily);
  newFamily.vulnerabilityLabel = newFamily.vulnerabilityIndex>=8?'Crítico':newFamily.vulnerabilityIndex>=6?'Requiere atención':'Estable';
  const db = window._firebaseDb;
  if (db) await window._addDoc(window._collection(db, 'families'), newFamily);
  document.querySelectorAll('#page-register input, #page-register select, #page-register textarea').forEach(el => {
    if (el.tagName === 'SELECT') el.selectedIndex = 0; else el.value = '';
  });
  companions = [];
  document.getElementById('companionsList').innerHTML = '';
  document.getElementById('distanceResult').style.display = 'none';
  regNextStep(1);
  alert('✅ Familia registrada.\nÍndice de vulnerabilidad: ' + newFamily.vulnerabilityIndex + '/10');
  showPage('waiting');
}

// ─── ZIP CODE ───
async function lookupZipCode(zip) {
  if (zip.length < 5) return;
  const stateMap = {
    '01':'Ciudad de México','02':'Ciudad de México','03':'Ciudad de México','04':'Ciudad de México',
    '05':'Ciudad de México','06':'Ciudad de México','07':'Ciudad de México','08':'Ciudad de México',
    '09':'Ciudad de México','20':'Aguascalientes','21':'Baja California','22':'Baja California',
    '23':'Baja California Sur','24':'Campeche','25':'Coahuila','26':'Coahuila','27':'Coahuila',
    '28':'Colima','29':'Chiapas','30':'Chiapas','31':'Chihuahua','32':'Chihuahua','33':'Chihuahua',
    '34':'Durango','35':'Durango','36':'Guanajuato','37':'Guanajuato','38':'Guanajuato',
    '39':'Guerrero','40':'Guerrero','41':'Guerrero','42':'Hidalgo','43':'Hidalgo',
    '44':'Jalisco','45':'Jalisco','46':'Jalisco','47':'Jalisco','48':'Jalisco','49':'Jalisco',
    '50':'Estado de México','51':'Estado de México','52':'Estado de México','53':'Estado de México',
    '54':'Estado de México','55':'Estado de México','56':'Estado de México','57':'Estado de México',
    '58':'Michoacán','59':'Michoacán','60':'Michoacán','61':'Michoacán',
    '62':'Morelos','63':'Nayarit','64':'Nuevo León','65':'Nuevo León','66':'Nuevo León','67':'Nuevo León',
    '68':'Oaxaca','69':'Oaxaca','70':'Oaxaca','71':'Oaxaca',
    '72':'Puebla','73':'Puebla','74':'Puebla','75':'Puebla',
    '76':'Querétaro','77':'Quintana Roo','78':'San Luis Potosí','79':'San Luis Potosí',
    '80':'Sinaloa','81':'Sinaloa','82':'Sinaloa','83':'Sonora','84':'Sonora','85':'Sonora',
    '86':'Tabasco','87':'Tamaulipas','88':'Tamaulipas','89':'Tamaulipas',
    '90':'Tlaxcala','91':'Veracruz','92':'Veracruz','93':'Veracruz','94':'Veracruz',
    '95':'Veracruz','96':'Veracruz','97':'Yucatán','98':'Zacatecas','99':'Zacatecas'
  };
  const coords = {
    'Aguascalientes':{lat:21.88,lng:-102.29},'Baja California':{lat:32.62,lng:-115.45},
    'Baja California Sur':{lat:24.14,lng:-110.31},'Campeche':{lat:19.84,lng:-90.53},
    'Coahuila':{lat:25.42,lng:-100.99},'Colima':{lat:19.24,lng:-103.72},
    'Chiapas':{lat:16.75,lng:-93.12},'Chihuahua':{lat:28.63,lng:-106.09},
    'Ciudad de México':{lat:19.43,lng:-99.13},'Durango':{lat:24.02,lng:-104.67},
    'Estado de México':{lat:19.29,lng:-99.65},'Guanajuato':{lat:21.02,lng:-101.26},
    'Guerrero':{lat:17.55,lng:-99.50},'Hidalgo':{lat:20.09,lng:-98.76},
    'Jalisco':{lat:20.67,lng:-103.35},'Michoacán':{lat:19.70,lng:-101.19},
    'Morelos':{lat:18.92,lng:-99.23},'Nayarit':{lat:21.50,lng:-104.90},
    'Nuevo León':{lat:25.67,lng:-100.31},'Oaxaca':{lat:17.07,lng:-96.72},
    'Puebla':{lat:19.04,lng:-98.20},'Querétaro':{lat:20.59,lng:-100.39},
    'Quintana Roo':{lat:21.16,lng:-86.85},'San Luis Potosí':{lat:22.15,lng:-100.98},
    'Sinaloa':{lat:24.81,lng:-107.39},'Sonora':{lat:29.07,lng:-110.96},
    'Tabasco':{lat:17.99,lng:-92.93},'Tamaulipas':{lat:23.73,lng:-99.15},
    'Tlaxcala':{lat:19.32,lng:-98.24},'Veracruz':{lat:19.18,lng:-96.14},
    'Yucatán':{lat:20.97,lng:-89.62},'Zacatecas':{lat:22.77,lng:-102.58}
  };
  const prefix = zip.substring(0, 2);
  const state = stateMap[prefix] || '';
  if (!state) return;
  document.getElementById('regState').value = state;
  document.getElementById('regCity').value = state;
  const casaRonald = {lat:19.43, lng:-99.13};
  const origin = coords[state];
  if (origin) {
    const dist = haversine(origin.lat, origin.lng, casaRonald.lat, casaRonald.lng);
    const distEl = document.getElementById('distanceResult');
    distEl.style.display = 'flex';
    distEl.dataset.km = dist;
    document.getElementById('distanceText').textContent = `Distancia estimada a Casa Ronald McDonald CDMX: ${dist} km`;
  }
}

function haversine(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = (lat2-lat1)*Math.PI/180;
  const dLon = (lon2-lon1)*Math.PI/180;
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLon/2)**2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)));
}

// ─── COMPANIONS ───
function addCompanion() {
  companions.push({name:'', relation:'', age:''});
  renderCompanions();
}

function renderCompanions() {
  document.getElementById('companionsList').innerHTML = companions.map((c,i) => `
    <div class="companion-card">
      <span class="material-icons-outlined remove" onclick="removeCompanion(${i})">close</span>
      <div class="form-grid three">
        <div class="form-group"><label>Nombre</label><input value="${c.name}" onchange="companions[${i}].name=this.value" placeholder="Nombre"></div>
        <div class="form-group"><label>Relación</label><input value="${c.relation}" onchange="companions[${i}].relation=this.value" placeholder="Ej: Abuela"></div>
        <div class="form-group"><label>Edad</label><input type="number" value="${c.age}" onchange="companions[${i}].age=this.value" placeholder="Edad"></div>
      </div>
    </div>`).join('');
}

function removeCompanion(i) { companions.splice(i, 1); renderCompanions(); }

// ═══════════════════════════════════
//  HELPERS
// ═══════════════════════════════════
function formatDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('es-MX', {day:'numeric',month:'short',year:'numeric'});
}

// ═══════════════════════════════════
//  ANNOUNCEMENTS
// ═══════════════════════════════════
function openAnnouncementModal() {
  document.getElementById('annTitle').value = '';
  document.getElementById('annDescription').value = '';
  document.getElementById('annImage').value = '';
  document.getElementById('annImagePreview').style.display = 'none';
  document.getElementById('announcementModal').classList.add('open');
}

function previewAnnImage(input) {
  const file = input.files[0];
  if (!file) return;
  if (file.size > 900 * 1024) {
    alert('La imagen es muy grande. Usa una imagen menor a 900KB.');
    input.value = '';
    return;
  }
  const reader = new FileReader();
  reader.onload = e => {
    const preview = document.getElementById('annImagePreview');
    preview.src = e.target.result;
    preview.style.display = 'block';
  };
  reader.readAsDataURL(file);
}

async function saveAnnouncement() {
  const title = document.getElementById('annTitle').value.trim();
  if (!title) { alert('El título es obligatorio'); return; }
  const description = document.getElementById('annDescription').value.trim();
  const imageFile = document.getElementById('annImage').files[0];
  const db = window._firebaseDb;
  let imageBase64 = null;

  if (imageFile) {
    imageBase64 = await new Promise(resolve => {
      const reader = new FileReader();
      reader.onload = e => resolve(e.target.result);
      reader.readAsDataURL(imageFile);
    });
  }

  await window._addDoc(window._collection(db, 'announcements'), {
    title, description, imageBase64,
    createdAt: new Date().toISOString(),
    createdBy: currentUser?.email || 'admin'
  });

  closeModal('announcementModal');
  loadAnnouncements();
}

async function loadAnnouncements() {
  const db = window._firebaseDb;
  if (!db) return;
  const snap = await window._getDocs(window._collection(db, 'announcements'));
  const list = snap.docs.map(d => ({id: d.id, ...d.data()}))
    .sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));

  const el = document.getElementById('announcementsList');
  if (!list.length) {
    el.innerHTML = '<div class="card" style="text-align:center;padding:40px;color:var(--text2)"><span class="material-icons-outlined" style="font-size:48px;color:var(--text3)">campaign</span><p style="margin-top:12px">No hay anuncios publicados aún</p></div>';
    return;
  }
  el.innerHTML = list.map(a => `
    <div class="card" style="margin-bottom:12px">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:8px">
        <div>
          <h3 style="font-size:16px;font-weight:700">${a.title}</h3>
          <small style="color:var(--text2)">${formatDate(a.createdAt)} · ${a.createdBy}</small>
        </div>
        <button class="btn btn-danger btn-sm" onclick="deleteAnnouncement('${a.id}')">
          <span class="material-icons-outlined" style="font-size:15px">delete</span>
        </button>
      </div>
      ${a.description ? `<p style="font-size:14px;color:var(--text2);margin-bottom:10px">${a.description}</p>` : ''}
      ${a.imageBase64 ? `<img src="${a.imageBase64}" style="max-width:100%;border-radius:10px;max-height:300px;object-fit:contain">` : ''}
    </div>`).join('');
}

async function deleteAnnouncement(id) {
  if (!confirm('¿Eliminar este anuncio?')) return;
  const db = window._firebaseDb;
  await window._deleteDoc(window._doc(db, 'announcements', id));
  loadAnnouncements();
}

// ═══════════════════════════════════
//  PROFILE
// ═══════════════════════════════════
function updateSidebarUser() {
  const name = currentUser?.displayName || currentUser?.name || currentUser?.email?.split('@')[0] || '—';
  const email = currentUser?.email || '—';
  const initials = name.split(' ').map(w => w[0]).join('').substring(0,2).toUpperCase();
  document.getElementById('userName').textContent = currentUser?.displayName || name;
  document.getElementById('userEmail').textContent = email;
  document.getElementById('userAvatar').textContent = initials;
}

async function loadUserProfile(email) {
  const db = window._firebaseDb;
  if (!db) { updateSidebarUser(); return; }
  try {
    const snap = await window._getDoc(window._doc(db, 'socialWorkers', email));
    if (snap.exists()) {
      const data = snap.data();
      currentUser.displayName = data.name || currentUser.name;
      currentUser.role = data.role || '';
    }
  } catch(e) {}
  updateSidebarUser();
}

function openProfileModal() {
  document.getElementById('profileName').value = currentUser?.displayName || currentUser?.name || '';
  document.getElementById('profileRole').value = currentUser?.role || '';
  document.getElementById('profileEmail').value = currentUser?.email || '';
  document.getElementById('profileModal').classList.add('open');
}

async function saveProfile() {
  const name = document.getElementById('profileName').value.trim();
  const role = document.getElementById('profileRole').value.trim();
  const email = currentUser?.email;
  if (!name) { alert('Ingresa tu nombre'); return; }
  const db = window._firebaseDb;
  await window._setDoc(window._doc(db, 'socialWorkers', email), { name, role, email }, { merge: true });
  currentUser.displayName = name;
  currentUser.role = role;
  updateSidebarUser();
  closeModal('profileModal');
}

// ─── Init ───
loadDashboard();
