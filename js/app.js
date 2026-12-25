let currentPage = 'home';
let currentSubjectId = null;
let adminTab = 'announcements';

// ================= TIMER & ANTI-CHEAT STATE =================
const TWENTY_MINUTES_SEC = 20 * 60;
const timerState = {
  mode: 'pomodoro', // 'pomodoro' | 'open'
  isBreak: false,
  running: false,
  displaySeconds: 25 * 60,
  elapsedActiveSeconds: 0,
  unsavedSeconds: 0,
  recordedMinutesThisSession: 0,
  secondsSinceLastCheck: 0,
  lastInteractionAt: Date.now(),
  intervalId: null
};

let focusCountdownId = null;
let focusRemaining = 60;
let focusModalOpen = false;

// ================= AUDIO STATE =================
const audioState = {
  activePreset: null,
  trackLabel: '',
  customUrl: '',
  customSrc: '',
  audioCtx: null,
  noiseNode: null,
  gainNode: null
};

// ================= NAVIGATION =================
function navigateTo(page, subjectId = null, pushHash = true) {
  currentPage = page;
  currentSubjectId = subjectId;
  if (pushHash) {
    const targetHash = page === 'subject' && subjectId ? `#/subject/${subjectId}` : `#/${page}`;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
  }
  renderApp();
  closeMobileMenu();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function syncFromHash() {
  const hash = window.location.hash.replace(/^#\/?/, '');
  if (!hash || hash === 'home') {
    navigateTo('home', null, false);
    return;
  }
  if (hash.startsWith('subject/')) {
    navigateTo('subject', hash.slice('subject/'.length), false);
    return;
  }
  const validPages = ['study', 'leaderboard', 'announcements', 'complaints', 'account', 'admin'];
  if (validPages.includes(hash)) {
    navigateTo(hash, null, false);
  }
}

function openSubjectPage(subjectId) {
  navigateTo('subject', subjectId);
}

function scrollToSubjects() {
  const el = document.getElementById('subjects-section');
  if (el) el.scrollIntoView({ behavior: 'smooth' });
}

function renderApp() {
  const root = document.getElementById('app-root');
  if (currentPage === 'home') {
    root.innerHTML = renderHomePage();
  } else if (currentPage === 'subject') {
    root.innerHTML = renderSubjectDetailPage(currentSubjectId);
  } else if (currentPage === 'study') {
    root.innerHTML = renderStudyPage();
  } else if (currentPage === 'leaderboard') {
    root.innerHTML = renderLeaderboardPage();
  } else if (currentPage === 'announcements') {
    root.innerHTML = renderAnnouncementsPage();
  } else if (currentPage === 'complaints') {
    root.innerHTML = renderComplaintsPage();
  } else if (currentPage === 'account') {
    root.innerHTML = renderAccountPage();
  } else if (currentPage === 'admin') {
    root.innerHTML = renderAdminPage();
  }

  updateNavbarState();
  updateNotificationBadge();
}

function updateNavbarState() {
  const activeKey = currentPage === 'subject' ? 'home' : currentPage;
  document.querySelectorAll('.nav-btn, .mobile-nav-btn, .nav-action-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.page === activeKey);
  });

  const user = getCurrentUser();
  const label = document.getElementById('nav-account-label');
  if (label) {
    label.textContent = user ? user.name.split(' ')[0] : 'حسابي';
  }
}

function toggleMobileMenu() {
  const nav = document.getElementById('mobile-nav');
  nav.hidden = !nav.hidden;
}

function closeMobileMenu() {
  const nav = document.getElementById('mobile-nav');
  if (nav) nav.hidden = true;
}

// ================= NOTIFICATIONS =================
function updateNotificationBadge() {
  const unreadCount = appState.announcements.filter(a => !a.read).length;
  const badge = document.getElementById('notif-badge');
  if (unreadCount > 0) {
    badge.textContent = unreadCount;
    badge.hidden = false;
  } else {
    badge.hidden = true;
  }

  const list = document.getElementById('notif-list');
  if (list) {
    list.innerHTML = appState.announcements.slice(0, 5).map(a => `
      <div class="notif-item ${a.read ? '' : 'unread'}" onclick="openAnnouncementFromBell('${a.id}')">
        <div class="notif-item-title">${escapeHtml(a.title)}</div>
        <div class="notif-item-meta">${escapeHtml(a.publisher)} • ${escapeHtml(a.date)}</div>
      </div>
    `).join('') || '<div class="notif-item"><span class="text-muted">لا توجد إشعارات</span></div>';
  }
}

function toggleNotifications(event) {
  event.stopPropagation();
  const dd = document.getElementById('notif-dropdown');
  dd.hidden = !dd.hidden;
}

function closeNotifications() {
  const dd = document.getElementById('notif-dropdown');
  if (dd) dd.hidden = true;
}

function openAnnouncementFromBell(id) {
  const ann = appState.announcements.find(a => a.id === id);
  if (ann) ann.read = true;
  saveState();
  closeNotifications();
  navigateTo('announcements');
}

function markAllNotificationsRead() {
  appState.announcements.forEach(a => { a.read = true; });
  saveState();
  updateNotificationBadge();
}

// ================= HANDOUTS =================
function previewSubjectHandout(subjectId, handoutId) {
  const subj = appState.subjects.find(s => s.id === subjectId);
  const handout = subj?.handouts.find(h => h.id === handoutId);
  if (subj && handout) openPdfPreview(handout, subj.name);
}

function downloadSubjectHandout(subjectId, handoutId) {
  const subj = appState.subjects.find(s => s.id === subjectId);
  const handout = subj?.handouts.find(h => h.id === handoutId);
  if (subj && handout) downloadHandoutPdf(handout, subj.name);
}

// ================= STUDY TIMER & FOCUS CHECK =================
function formatClock(totalSecs) {
  const s = Math.max(0, Math.floor(totalSecs));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  const pad = n => String(n).padStart(2, '0');
  return hrs > 0 ? `${pad(hrs)}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
}

function switchTimerMode(mode) {
  if (timerState.running) pauseStudyTimer();
  timerState.mode = mode;
  timerState.isBreak = false;
  timerState.displaySeconds = mode === 'pomodoro' ? 25 * 60 : 0;
  if (currentPage === 'study') renderApp();
}

function startStudyTimer() {
  if (timerState.running) return;
  timerState.running = true;
  timerState.lastInteractionAt = Date.now();

  timerState.intervalId = setInterval(() => {
    if (focusModalOpen) return;

    if (timerState.mode === 'pomodoro') {
      if (timerState.displaySeconds > 0) {
        timerState.displaySeconds--;
      } else {
        timerState.isBreak = !timerState.isBreak;
        timerState.displaySeconds = timerState.isBreak ? 5 * 60 : 25 * 60;
        showToast(timerState.isBreak ? 'انتهى وقت التركيز! خذ استراحة 5 دقائق.' : 'انتهت الاستراحة! لنعد للدراسة.');
      }
    } else {
      timerState.displaySeconds++;
    }

    // Count active study time (excluding pomodoro break)
    if (!timerState.isBreak) {
      timerState.elapsedActiveSeconds++;
      timerState.unsavedSeconds++;
      timerState.secondsSinceLastCheck++;

      if (timerState.unsavedSeconds >= 60) {
        commitStudyMinutes(1);
        timerState.unsavedSeconds -= 60;
      }

      const idleSeconds = (Date.now() - timerState.lastInteractionAt) / 1000;
      if (timerState.secondsSinceLastCheck >= TWENTY_MINUTES_SEC || idleSeconds >= TWENTY_MINUTES_SEC) {
        triggerFocusCheck();
      }
    }

    updateTimerDom();
  }, 1000);

  if (currentPage === 'study') renderApp();
}

function pauseStudyTimer() {
  timerState.running = false;
  clearInterval(timerState.intervalId);
  timerState.intervalId = null;
  if (currentPage === 'study') renderApp();
}

function resetStudyTimer() {
  pauseStudyTimer();
  timerState.isBreak = false;
  timerState.displaySeconds = timerState.mode === 'pomodoro' ? 25 * 60 : 0;
  timerState.unsavedSeconds = 0;
  timerState.secondsSinceLastCheck = 0;
  if (currentPage === 'study') renderApp();
}

function commitStudyMinutes(mins) {
  if (mins <= 0) return;
  timerState.recordedMinutesThisSession += mins;
  const user = getCurrentUser();
  if (user) {
    user.studyMinutes += mins;
    saveState();
  }
}

function saveCurrentSessionNow() {
  const wholeMins = Math.floor(timerState.unsavedSeconds / 60);
  if (wholeMins >= 1) {
    commitStudyMinutes(wholeMins);
    timerState.unsavedSeconds -= wholeMins * 60;
    showToast(`تم حفظ ${wholeMins} دقيقة في سجل دراستك!`);
  } else if (timerState.unsavedSeconds >= 10 && getCurrentUser()) {
    // Allow saving if they studied at least a bit and clicked save explicitly
    commitStudyMinutes(1);
    timerState.unsavedSeconds = 0;
    showToast('تم حفظ دقيقة دراسية في حسابك!');
  } else {
    showToast(getCurrentUser() ? 'تم تحديث جلسة الدراسة.' : 'سجّل دخولك أولاً لحفظ الوقت في حسابك.');
  }
  if (currentPage === 'study') renderApp();
}

function updateTimerDom() {
  const clockEl = document.getElementById('timer-clock');
  const minsEl = document.getElementById('session-recorded-mins');
  if (clockEl) clockEl.textContent = formatClock(timerState.displaySeconds);
  if (minsEl) minsEl.textContent = `${timerState.recordedMinutesThisSession} دقيقة`;
}

// Track user activity to reset inactivity clock
['mousemove', 'keydown', 'touchstart', 'click', 'scroll'].forEach(evt => {
  window.addEventListener(evt, () => {
    timerState.lastInteractionAt = Date.now();
  }, { passive: true });
});

function triggerFocusCheck() {
  if (focusModalOpen) return;
  focusModalOpen = true;
  focusRemaining = 60;
  const modal = document.getElementById('focus-check-modal');
  const countEl = document.getElementById('focus-countdown');
  countEl.textContent = focusRemaining;
  modal.hidden = false;

  clearInterval(focusCountdownId);
  focusCountdownId = setInterval(() => {
    focusRemaining--;
    countEl.textContent = focusRemaining;
    if (focusRemaining <= 0) {
      failFocusCheck();
    }
  }, 1000);
}

function confirmFocusCheck() {
  clearInterval(focusCountdownId);
  focusModalOpen = false;
  timerState.secondsSinceLastCheck = 0;
  timerState.lastInteractionAt = Date.now();
  document.getElementById('focus-check-modal').hidden = true;
  showToast('ممتاز! تم تأكيد تواجدك، واصل الدراسة.');
}

function failFocusCheck() {
  clearInterval(focusCountdownId);
  focusModalOpen = false;
  document.getElementById('focus-check-modal').hidden = true;
  // Discard unconfirmed seconds & stop timer
  timerState.unsavedSeconds = 0;
  timerState.secondsSinceLastCheck = 0;
  pauseStudyTimer();
  showToast('تم إيقاف المؤقت تلقائياً لعدم تأكيد التواجد خلال دقيقة واحدة.');
}

// ================= BUILT-IN AUDIO PLAYER =================
function toggleAmbientPreset(presetKey, label) {
  stopAmbientPreset(true);
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioContext();
    const bufferSize = 2 * ctx.sampleRate;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = buffer.getChannelData(0);

    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      if (presetKey === 'rain') {
        output[i] = (lastOut + 0.04 * white) / 1.04;
        lastOut = output[i];
        output[i] *= 2.5;
      } else if (presetKey === 'focus') {
        output[i] = Math.sin(2 * Math.PI * 174 * (i / ctx.sampleRate)) * 0.08 + white * 0.03;
      } else {
        output[i] = white * 0.08;
      }
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const gain = ctx.createGain();
    gain.gain.value = 0.25;

    source.connect(gain);
    gain.connect(ctx.destination);
    source.start();

    audioState.audioCtx = ctx;
    audioState.noiseNode = source;
    audioState.gainNode = gain;
    audioState.activePreset = presetKey;
    audioState.trackLabel = label;
    if (currentPage === 'study') renderApp();
  } catch (e) {
    showToast('تعذر تشغيل الصوت المدمج في هذا المتصفح.');
  }
}

function stopAmbientPreset(silent = false) {
  if (audioState.noiseNode) {
    try { audioState.noiseNode.stop(); } catch (_) {}
  }
  if (audioState.audioCtx) {
    try { audioState.audioCtx.close(); } catch (_) {}
  }
  audioState.noiseNode = null;
  audioState.audioCtx = null;
  audioState.activePreset = null;
  if (!silent && currentPage === 'study') renderApp();
}

function handleAudioFileUpload(event) {
  const file = event.target.files[0];
  if (!file) return;
  stopAmbientPreset(true);
  const url = URL.createObjectURL(file);
  audioState.customSrc = url;
  audioState.trackLabel = file.name;
  if (currentPage === 'study') {
    renderApp();
    const audioEl = document.getElementById('study-audio-el');
    if (audioEl) audioEl.play().catch(() => {});
  }
}

function handleAudioUrlSubmit(event) {
  event.preventDefault();
  const urlInput = document.getElementById('audio-url-input');
  const url = urlInput.value.trim();
  if (!url) return;
  stopAmbientPreset(true);
  audioState.customUrl = url;
  audioState.customSrc = url;
  audioState.trackLabel = 'رابط صوتي مخصص';
  if (currentPage === 'study') {
    renderApp();
    const audioEl = document.getElementById('study-audio-el');
    if (audioEl) audioEl.play().catch(() => {});
  }
}

// ================= AUTH & COMPLAINTS =================
function handleStudentLogin(event) {
  event.preventDefault();
  const username = document.getElementById('login-username').value.trim();
  const password = document.getElementById('login-password').value;
  const student = appState.students.find(s => s.username.toLowerCase() === username.toLowerCase() && s.password === password);
  if (!student) {
    showToast('اسم المستخدم أو كلمة المرور غير صحيحة.');
    return;
  }
  appState.currentUserId = student.id;
  saveState();
  showToast(`أهلاً بعودتك، ${student.name}!`);
  renderApp();
}

function handleStudentRegister(event) {
  event.preventDefault();
  const name = document.getElementById('reg-name').value.trim();
  const username = document.getElementById('reg-username').value.trim();
  const gender = document.getElementById('reg-gender').value;
  const password = document.getElementById('reg-password').value;

  if (appState.students.some(s => s.username.toLowerCase() === username.toLowerCase())) {
    showToast('اسم المستخدم مسجل مسبقاً، اختر اسماً آخر.');
    return;
  }

  const newStudent = {
    id: 'stu-' + Date.now(),
    name,
    username,
    password,
    gender,
    studyMinutes: 0
  };
  appState.students.push(newStudent);
  appState.currentUserId = newStudent.id;
  saveState();
  showToast('تم إنشاء حسابك بنجاح! يمكنك الآن بدء السشن الدراسي.');
  renderApp();
}

function logoutStudent() {
  appState.currentUserId = null;
  saveState();
  showToast('تم تسجيل الخروج.');
  renderApp();
}

function handleComplaintSubmit(event) {
  event.preventDefault();
  const senderName = document.getElementById('cmp-name').value.trim();
  const type = document.getElementById('cmp-type').value;
  const title = document.getElementById('cmp-title').value.trim();
  const message = document.getElementById('cmp-message').value.trim();

  appState.complaints.unshift({
    id: 'cmp-' + Date.now(),
    senderName,
    type,
    title,
    message,
    date: new Date().toISOString().slice(0, 16).replace('T', ' '),
    status: 'جديد'
  });
  saveState();
  event.target.reset();
  showToast('تم إرسال رسالتك إلى إدارة المنصة بنجاح!');
}

// ================= ADMIN DASHBOARD =================
function handleAdminLogin(event) {
  event.preventDefault();
  const pin = document.getElementById('admin-pin-input').value.trim();
  if (pin === 'ammar2026') {
    appState.isAdminLoggedIn = true;
    saveState();
    showToast('تم الدخول إلى لوحة تحكم المدير.');
    renderApp();
  } else {
    showToast('رمز المدير غير صحيح.');
  }
}

function logoutAdmin() {
  appState.isAdminLoggedIn = false;
  saveState();
  renderApp();
}

function switchAdminTab(tab) {
  adminTab = tab;
  renderApp();
}

function handleAdminPublishAnnouncement(event) {
  event.preventDefault();
  const title = document.getElementById('ann-title').value.trim();
  const publisher = document.getElementById('ann-publisher').value.trim();
  const body = document.getElementById('ann-body').value.trim();

  appState.announcements.unshift({
    id: 'ann-' + Date.now(),
    title,
    publisher,
    body,
    date: new Date().toISOString().slice(0, 16).replace('T', ' '),
    read: false
  });
  saveState();
  event.target.reset();
  updateNotificationBadge();
  showToast('تم نشر التبليغ بنجاح وسيظهر للجميع فوراً!');
}

function handleAdminAddSubject(event) {
  event.preventDefault();
  const name = document.getElementById('new-subj-name').value.trim();
  const icon = document.getElementById('new-subj-icon').value.trim() || '📘';
  const description = document.getElementById('new-subj-desc').value.trim();

  appState.subjects.push({
    id: 'subj-' + Date.now(),
    name,
    icon,
    description,
    handouts: []
  });
  saveState();
  showToast(`تمت إضافة مادة "${name}" بنجاح.`);
  renderApp();
}

function handleAdminRenameSubject(id) {
  const subj = appState.subjects.find(s => s.id === id);
  if (!subj) return;
  const newName = prompt('أدخل الاسم الجديد للمادة:', subj.name);
  if (newName && newName.trim()) {
    subj.name = newName.trim();
    saveState();
    showToast('تم تحديث اسم المادة.');
    renderApp();
  }
}

function handleAdminDeleteSubject(id) {
  if (!confirm('هل أنت متأكد من حذف هذه المادة وجميع ملازمها؟')) return;
  appState.subjects = appState.subjects.filter(s => s.id !== id);
  saveState();
  showToast('تم حذف المادة.');
  renderApp();
}

function handleAdminAddHandout(event) {
  event.preventDefault();
  const subjId = document.getElementById('handout-subject').value;
  const title = document.getElementById('handout-title').value.trim();
  const description = document.getElementById('handout-desc').value.trim();
  const fileInput = document.getElementById('handout-file');
  const subj = appState.subjects.find(s => s.id === subjId);
  if (!subj) return;

  const finalizeAdd = (fileUrl = null) => {
    subj.handouts.push({
      id: 'h-' + Date.now(),
      title,
      description: description || 'ملزمة دراسية PDF',
      pages: Math.floor(Math.random() * 15) + 12,
      fileUrl
    });
    saveState();
    showToast(`تمت إضافة "${title}" إلى مادة ${subj.name}!`);
    renderApp();
  };

  if (fileInput.files && fileInput.files[0]) {
    const reader = new FileReader();
    reader.onload = () => finalizeAdd(reader.result);
    reader.readAsDataURL(fileInput.files[0]);
  } else {
    finalizeAdd(null);
  }
}

function deleteComplaint(id) {
  appState.complaints = appState.complaints.filter(c => c.id !== id);
  saveState();
  renderApp();
}

// ================= AI ASSISTANT =================
function toggleAIChat() {
  const drawer = document.getElementById('ai-drawer');
  drawer.hidden = !drawer.hidden;
  const msgs = document.getElementById('ai-messages');
  if (!drawer.hidden && msgs.children.length === 0) {
    appendAIMessage('مرحباً بك في منصة HASSAN MOHAMMED! أنا مساعدك الدراسي الذكي. اسألني في أي مادة (رياضيات، طبيعيات، كهرباء، حاسوب، إنكليزي...) وسأساعدك فوراً.', 'bot');
  }
}

function sendQuickPrompt(text) {
  const input = document.getElementById('ai-input');
  input.value = text;
  handleAIChatSubmit({ preventDefault: () => {} });
}

function handleAIChatSubmit(event) {
  event.preventDefault();
  const input = document.getElementById('ai-input');
  const text = input.value.trim();
  if (!text) return;

  appendAIMessage(text, 'user');
  input.value = '';

  setTimeout(() => {
    appendAIMessage(generateAIResponse(text), 'bot');
  }, 350);
}

function appendAIMessage(text, sender) {
  const msgs = document.getElementById('ai-messages');
  const div = document.createElement('div');
  div.className = `ai-msg ${sender}`;
  div.textContent = text;
  msgs.appendChild(div);
  msgs.scrollTop = msgs.scrollHeight;
}

function generateAIResponse(query) {
  const q = query.toLowerCase();
  if (q.includes('كهرباء') || q.includes('أوم')) {
    return 'في مادة الكهرباء: قانون أوم الأساسي هو V = I × R (الجهد يساوي التيار × المقاومة). في ربط التوالي يكون التيار متساوياً، أما في التوازي فيكون الجهد متساوياً. يمكنك مراجعة ملزمة أساسيات الدوائر الكهربائية في الرئيسية!';
  }
  if (q.includes('رياضيات') || q.includes('تفاضل') || q.includes('معادلة')) {
    return 'نصيحة ذهبية للرياضيات: ابدأ بفهم القواعد الأساسية في الملزمة أولاً، ثم حل 5 أمثلة بيدك دون النظر للحل. استخدم مؤقت بومودورو في صفحة "السشن الدراسي" لتقسيم التمارين إلى جلسات 25 دقيقة.';
  }
  if (q.includes('حاسوب') || q.includes('ثنائي') || q.includes('تجميع')) {
    return 'في مواد الحاسوب: تذكّر أن النظام الثنائي يعتمد على الأساس 2 (0 و1)، ولتحويل أي رقم عشري إلى ثنائي نقسمه على 2 ونأخذ الباقي من الأسفل للأعلى. كما يمكنك تحميل ملازم مبادئ الحاسوب وتجميع الحاسوب من الصفحة الرئيسية.';
  }
  if (q.includes('وقت') || q.includes('تركيز') || q.includes('جدول')) {
    return 'أفضل طريقة لتنظيم وقتك هي تقسيم الدراسة إلى جلسات 25 دقيقة تركيز + 5 دقائق راحة عبر صفحة "السشن الدراسي" في منصتنا، مع إبعاد الهاتف وتفعيل صوتيات التركيز الهادئة.';
  }
  return 'سؤال رائع! أنصحك بمراجعة الملزمة المخصصة لهذه المادة من الصفحة الرئيسية، وإذا احتجت شرحاً أعمق أو ملخصاً إضافياً يمكنك أيضاً إرسال طلب عبر صفحة "الشكاوى والمقترحات" وسيوفره لك المدرسون.';
}

// ================= TOAST & INIT =================
function showToast(message) {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3500);
}

document.addEventListener('click', (e) => {
  const wrapper = document.querySelector('.notif-wrapper');
  if (wrapper && !wrapper.contains(e.target)) {
    closeNotifications();
  }
});

window.addEventListener('hashchange', syncFromHash);

document.addEventListener('DOMContentLoaded', () => {
  syncFromHash();
});
