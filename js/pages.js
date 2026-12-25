function renderHomePage() {
  const user = getCurrentUser();
  return `
    <section class="page-section" id="page-home">
      <div class="hero-section">
        <div class="hero-content">
          <h1>مرحباً بك في منصة HASSAN MOHAMMED التعليمية</h1>
          <p>
            بيئتك الدراسية المتكاملة للوصول إلى جميع الملازم الدراسية، تنظيم جلسات المذاكرة الذكية،
            ومتابعة تفوقك مع أبطال الدراسة.
          </p>
          <div class="hero-actions">
            <button class="btn btn-hero-primary" onclick="scrollToSubjects()">
              تصفح المواد الدراسية
            </button>
            ${user
              ? `<button class="btn btn-hero-secondary" onclick="navigateTo('study')">ابدأ السشن الدراسي</button>`
              : `<button class="btn btn-hero-secondary" onclick="navigateTo('account')">إنشاء حساب</button>`
            }
          </div>
        </div>
      </div>

      <div class="section-heading" id="subjects-section">
        <h2>المواد الدراسية (${appState.subjects.length})</h2>
        <span class="text-muted" style="font-size:0.88rem;">اضغط على المادة لعرض ملازم PDF</span>
      </div>

      <div class="subjects-grid">
        ${appState.subjects.map(subj => `
          <article class="subject-card" onclick="openSubjectPage('${subj.id}')" role="button" tabindex="0">
            <div class="subject-top">
              <div class="subject-icon">${escapeHtml(subj.icon)}</div>
              <div class="subject-info">
                <h3>${escapeHtml(subj.name)}</h3>
                <p>${escapeHtml(subj.description)}</p>
              </div>
            </div>
            <div class="subject-footer">
              <span class="handout-count">${subj.handouts.length} ملازم PDF</span>
              <span class="subject-open">عرض الملازم ←</span>
            </div>
          </article>
        `).join('')}
      </div>
    </section>
  `;
}

function renderSubjectDetailPage(subjectId) {
  const subj = appState.subjects.find(s => s.id === subjectId);
  if (!subj) {
    return `
      <section class="page-section">
        <div class="card" style="text-align:center; padding:3rem 1rem;">
          <h2>المادة غير موجودة</h2>
          <button class="btn btn-primary" style="margin-top:1rem;" onclick="navigateTo('home')">العودة للرئيسية</button>
        </div>
      </section>
    `;
  }

  return `
    <section class="page-section" id="page-subject-detail">
      <div class="page-header">
        <div style="display:flex; align-items:center; gap:0.85rem;">
          <div class="subject-icon" style="width:54px; height:54px; font-size:1.6rem;">${escapeHtml(subj.icon)}</div>
          <div>
            <h1>${escapeHtml(subj.name)}</h1>
            <p>${escapeHtml(subj.description)}</p>
          </div>
        </div>
        <button class="btn btn-outline" onclick="navigateTo('home')">→ العودة إلى المواد</button>
      </div>

      <div class="handouts-list">
        ${subj.handouts.length === 0
          ? `<div class="card"><p class="text-muted">لا توجد ملازم مضافة لهذه المادة حالياً.</p></div>`
          : subj.handouts.map(h => `
            <div class="handout-item">
              <div class="handout-meta">
                <div class="pdf-badge">PDF</div>
                <div>
                  <h3 style="font-size:1rem; font-weight:800; color:var(--indigo-950);">${escapeHtml(h.title)}</h3>
                  <p style="font-size:0.85rem; color:var(--text-secondary);">${escapeHtml(h.description || 'ملزمة دراسية بصيغة PDF')} • ${h.pages || 15} صفحة</p>
                </div>
              </div>
              <div class="handout-actions">
                <button class="btn btn-outline btn-sm" onclick="previewSubjectHandout('${subj.id}', '${h.id}')">معاينة</button>
                <button class="btn btn-primary btn-sm" onclick="downloadSubjectHandout('${subj.id}', '${h.id}')">تحميل</button>
              </div>
            </div>
          `).join('')
        }
      </div>
    </section>
  `;
}

function renderStudyPage() {
  const user = getCurrentUser();
  const mode = timerState.mode;
  const formattedClock = formatClock(timerState.displaySeconds);
  const phaseLabel = mode === 'pomodoro'
    ? (timerState.isBreak ? 'استراحة قصيرة' : 'تركيز بومودورو (25 دقيقة)')
    : 'مؤقت مفتوح (تصاعدي)';

  return `
    <section class="page-section" id="page-study">
      <div class="page-header">
        <div>
          <h1>السشن الدراسي (غرفة الدراسة)</h1>
          <p>ركّز في دراستك مع مؤقت ذكي، مشغل صوتيات مدمج، ونظام فحص التواجد.</p>
        </div>
        ${user
          ? `<div class="stat-pill card" style="padding:0.5rem 1rem;">الطالب: <strong>${escapeHtml(user.name)}</strong> • إجمالي وقتك: <strong>${formatArabicStudyTime(user.studyMinutes)}</strong></div>`
          : `<button class="btn btn-purple btn-sm" onclick="navigateTo('account')">سجّل دخولك لحفظ وقت الدراسة</button>`
        }
      </div>

      <div class="study-grid">
        <!-- Timer Card -->
        <div class="card timer-card">
          <div class="timer-tabs">
            <button class="timer-tab ${mode === 'pomodoro' ? 'active' : ''}" onclick="switchTimerMode('pomodoro')">بومودورو (Pomodoro)</button>
            <button class="timer-tab ${mode === 'open' ? 'active' : ''}" onclick="switchTimerMode('open')">مؤقت مفتوح</button>
          </div>

          <div class="timer-display-ring ${timerState.running ? 'running' : ''}" id="timer-ring">
            <div class="timer-clock" id="timer-clock">${formattedClock}</div>
            <div class="timer-phase" id="timer-phase">${phaseLabel}</div>
          </div>

          <div class="timer-controls">
            ${timerState.running
              ? `<button class="btn btn-purple" onclick="pauseStudyTimer()">إيقاف مؤقت</button>`
              : `<button class="btn btn-primary" onclick="startStudyTimer()">بدء الدراسة</button>`
            }
            <button class="btn btn-outline" onclick="resetStudyTimer()">إعادة ضبط</button>
            <button class="btn btn-teal" onclick="saveCurrentSessionNow()">حفظ الوقت الآن</button>
          </div>

          <div class="session-stats-bar">
            <span class="stat-pill">الوقت المحتسب في الجلسة: <strong id="session-recorded-mins">${timerState.recordedMinutesThisSession} دقيقة</strong></span>
            <span class="stat-pill">حالة التسجيل: <strong>${user ? 'تلقائي في حسابك' : 'وضع الضيف'}</strong></span>
          </div>

          <div class="focus-info-banner">
            <span>🛡️ نظام فحص التواجد (Focus Check) يعمل كل 20 دقيقة أو عند الخمول لمنع الغش.</span>
            <button class="btn btn-outline btn-sm" onclick="triggerFocusCheck()">اختبار فحص التواجد</button>
          </div>
        </div>

        <!-- Audio Player Card -->
        <div class="card audio-card">
          <h3>مشغل الصوتيات المدمج</h3>
          <p class="text-muted" style="font-size:0.86rem;">اختر صوت تركيز هادئ، أو أضف رابطاً أو ملفاً صوتياً (لطميات، تلاوة، موسيقى هادئة) من جهازك.</p>

          <div class="audio-presets">
            <button class="preset-chip ${audioState.activePreset === 'rain' ? 'active' : ''}" onclick="toggleAmbientPreset('rain', 'صوت المطر الهادئ')">🌧️ صوت المطر</button>
            <button class="preset-chip ${audioState.activePreset === 'focus' ? 'active' : ''}" onclick="toggleAmbientPreset('focus', 'نغمة تركيز عميق')">🎧 تركيز عميق</button>
            <button class="preset-chip ${audioState.activePreset === 'white' ? 'active' : ''}" onclick="toggleAmbientPreset('white', 'ضوضاء بيضاء ناعمة')">🌊 ضوضاء ناعمة</button>
            ${audioState.activePreset ? `<button class="preset-chip" onclick="stopAmbientPreset()">⏹️ إيقاف الصوت</button>` : ''}
          </div>

          <div class="form-group" style="margin-top:1rem;">
            <label for="audio-file-input">رفع ملف صوتي من جهازك (MP3 / WAV / M4A)</label>
            <input type="file" id="audio-file-input" class="form-control" accept="audio/*" onchange="handleAudioFileUpload(event)" />
          </div>

          <form onsubmit="handleAudioUrlSubmit(event)" style="display:flex; gap:0.5rem; margin-bottom:0.75rem;">
            <input type="url" id="audio-url-input" class="form-control" placeholder="أو الصق رابط ملف صوتي مباشر..." value="${escapeHtml(audioState.customUrl || '')}" />
            <button type="submit" class="btn btn-primary btn-sm">تشغيل</button>
          </form>

          <div class="audio-player-box">
            <div style="font-size:0.84rem; font-weight:700; color:var(--indigo-950);" id="audio-now-playing">
              ${audioState.trackLabel ? `يعمل الآن: ${escapeHtml(audioState.trackLabel)}` : 'لم يتم اختيار مقطع صوتي بعد'}
            </div>
            <audio id="study-audio-el" controls ${audioState.customSrc ? `src="${escapeHtml(audioState.customSrc)}"` : ''}></audio>
          </div>
        </div>
      </div>
    </section>
  `;
}

function getPraiseMessage(student, rank) {
  const isFemale = student.gender === 'female';
  if (rank === 1) {
    return isFemale
      ? `بطلتنا المتألقة ${student.name}، تربعك على المركز الأول يعكس إصراركِ واجتهادكِ الرائع!`
      : `بطلنا المتميز ${student.name}، تصدّرك المركز الأول يثبت أن همتك العالية تصنع المستحيل!`;
  }
  if (rank === 2) {
    return isFemale
      ? `المجتهدة ${student.name}، أداء مشرف جداً وخطوة واحدة تفصلكِ عن القمة، استمري!`
      : `المجتهد ${student.name}، مستوى رائع والتزام قوي، خطوة واحدة وتصل إلى القمة!`;
  }
  return isFemale
    ? `المثابرة ${student.name}، وجودكِ بين الثلاثة الأوائل إنجاز يستحق الفخر، واصلي تألقكِ!`
    : `المثابر ${student.name}، وجودك بين الثلاثة الأوائل إنجاز مميز، واصل هذا التقدم!`;
}

function renderLeaderboardPage() {
  const ranked = [...appState.students]
    .filter(s => s.studyMinutes >= 1)
    .sort((a, b) => b.studyMinutes - a.studyMinutes);

  const top3 = ranked.slice(0, 3);
  const medals = ['🥇', '🥈', '🥉'];
  const rankTitles = ['المركز الأول', 'المركز الثاني', 'المركز الثالث'];

  return `
    <section class="page-section" id="page-leaderboard">
      <div class="page-header">
        <div>
          <h1>أبطال الدراسة</h1>
          <p>لوحة الشرف للطلبة الأكثر التزاماً واجتهاداً في ساعات الدراسة المسجلة.</p>
        </div>
        <button class="btn btn-primary btn-sm" onclick="navigateTo('study')">زد ساعاتك الآن</button>
      </div>

      <div class="podium-grid">
        ${top3.map((stu, idx) => `
          <article class="podium-card rank-${idx + 1}">
            <div class="medal-badge">${medals[idx]}</div>
            <div class="podium-rank-label">${rankTitles[idx]}</div>
            <h2 class="podium-name">${escapeHtml(stu.name)}</h2>
            <div class="podium-time">${formatArabicStudyTime(stu.studyMinutes)}</div>
            <p class="podium-praise">${escapeHtml(getPraiseMessage(stu, idx + 1))}</p>
          </article>
        `).join('')}
      </div>

      <div class="card leaderboard-list-card">
        <div class="leaderboard-list-header">
          ترتيب جميع الطلاب المنضمين (${ranked.length})
        </div>
        <div>
          ${ranked.length === 0
            ? `<div class="rank-row"><span class="text-muted">لا يوجد طلاب مسجلون بدقائق دراسة بعد.</span></div>`
            : ranked.map((stu, i) => `
              <div class="rank-row">
                <div class="rank-row-left">
                  <span class="rank-num">${i + 1}</span>
                  <div>
                    <strong style="color:var(--indigo-950);">${escapeHtml(stu.name)}</strong>
                    <div style="font-size:0.75rem; color:var(--text-muted);">${stu.gender === 'female' ? 'طالبة مجتهدة' : 'طالب مجتهد'}</div>
                  </div>
                </div>
                <span class="rank-row-time">${formatArabicStudyTime(stu.studyMinutes)}</span>
              </div>
            `).join('')
          }
        </div>
      </div>
    </section>
  `;
}

function renderAnnouncementsPage() {
  return `
    <section class="page-section" id="page-announcements">
      <div class="page-header">
        <div>
          <h1>تبليغات الإدارة والمدرسين</h1>
          <p>تابع أحدث الإعلانات الرسمية، مواعيد المراجعات، وتوجيهات الهيئة التدريسية.</p>
        </div>
      </div>

      <div class="announcements-list">
        ${appState.announcements.length === 0
          ? `<div class="card"><p class="text-muted">لا توجد تبليغات منشورة حالياً.</p></div>`
          : appState.announcements.map(ann => `
            <article class="announcement-card">
              <div class="announcement-top">
                <span class="publisher-badge">${escapeHtml(ann.publisher)}</span>
                <span class="announcement-date">${escapeHtml(ann.date)}</span>
              </div>
              <h3>${escapeHtml(ann.title)}</h3>
              <p style="color:var(--text-secondary); font-size:0.94rem;">${escapeHtml(ann.body)}</p>
            </article>
          `).join('')
        }
      </div>
    </section>
  `;
}

function renderComplaintsPage() {
  const user = getCurrentUser();
  return `
    <section class="page-section" id="page-complaints">
      <div class="page-header">
        <div>
          <h1>الشكاوى والمقترحات</h1>
          <p>نرحب بملاحظاتكم، مقترحاتكم، وطلباتكم لتطوير منصة HASSAN MOHAMMED وتوفير احتياجاتكم الدراسية.</p>
        </div>
      </div>

      <div class="card" style="max-width:680px; margin:0 auto;">
        <form onsubmit="handleComplaintSubmit(event)">
          <div class="form-group">
            <label for="cmp-name">الاسم الكامل</label>
            <input type="text" id="cmp-name" class="form-control" required value="${escapeHtml(user ? user.name : '')}" placeholder="أدخل اسمك..." />
          </div>
          <div class="form-group">
            <label for="cmp-type">نوع الرسالة</label>
            <select id="cmp-type" class="form-control">
              <option value="مقترح">مقترح تطويري</option>
              <option value="طلب ملزمة">طلب ملزمة أو مادة</option>
              <option value="شكوى">شكوى أو مشكلة تقنية</option>
            </select>
          </div>
          <div class="form-group">
            <label for="cmp-title">عنوان الموضوع</label>
            <input type="text" id="cmp-title" class="form-control" required placeholder="ملخص سريع للرسالة..." />
          </div>
          <div class="form-group">
            <label for="cmp-message">التفاصيل</label>
            <textarea id="cmp-message" class="form-control" rows="4" required placeholder="اكتب شكواك أو مقترحك هنا بوضوح..."></textarea>
          </div>
          <button type="submit" class="btn btn-primary full-width">إرسال إلى إدارة المنصة</button>
        </form>
      </div>
    </section>
  `;
}

function renderAccountPage() {
  const user = getCurrentUser();
  if (user) {
    const ranked = [...appState.students].sort((a, b) => b.studyMinutes - a.studyMinutes);
    const rankPos = ranked.findIndex(s => s.id === user.id) + 1;

    return `
      <section class="page-section" id="page-account">
        <div class="page-header">
          <div>
            <h1>حسابي الشخصي</h1>
            <p>أهلاً بك في ملفك الدراسي على منصة HASSAN MOHAMMED.</p>
          </div>
          <button class="btn btn-danger btn-sm" onclick="logoutStudent()">تسجيل الخروج</button>
        </div>

        <div class="card" style="max-width:650px; margin:0 auto;">
          <div style="display:flex; align-items:center; gap:1rem; margin-bottom:1.5rem;">
            <div class="brand-logo" style="width:60px; height:60px; font-size:1.5rem;">${user.gender === 'female' ? '👩‍🎓' : '👨‍🎓'}</div>
            <div>
              <h2 style="font-size:1.35rem; color:var(--indigo-950);">${escapeHtml(user.name)}</h2>
              <p class="text-muted">@${escapeHtml(user.username)} • ${user.gender === 'female' ? 'طالبة' : 'طالب'}</p>
            </div>
          </div>

          <div style="display:grid; grid-template-columns:1fr 1fr; gap:1rem; margin-bottom:1.5rem;">
            <div class="card" style="background:var(--indigo-50); border:none; text-align:center;">
              <div style="font-size:0.84rem; color:var(--text-secondary);">وقت الدراسة المسجل</div>
              <div style="font-size:1.2rem; font-weight:800; color:var(--indigo-900); margin-top:0.25rem;">${formatArabicStudyTime(user.studyMinutes)}</div>
            </div>
            <div class="card" style="background:var(--teal-50); border:none; text-align:center;">
              <div style="font-size:0.84rem; color:var(--text-secondary);">المركز في أبطال الدراسة</div>
              <div style="font-size:1.2rem; font-weight:800; color:var(--teal-600); margin-top:0.25rem;">المركز #${rankPos}</div>
            </div>
          </div>

          <div style="display:flex; gap:0.75rem; flex-wrap:wrap;">
            <button class="btn btn-primary" onclick="navigateTo('study')">الذهاب إلى السشن الدراسي</button>
            <button class="btn btn-outline" onclick="navigateTo('leaderboard')">عرض أبطال الدراسة</button>
          </div>
        </div>
      </section>
    `;
  }

  return `
    <section class="page-section" id="page-account">
      <div class="page-header">
        <div>
          <h1>حسابي (تسجيل الدخول وإنشاء حساب)</h1>
          <p>أنشئ حساباً لحفظ وقت دراستك تلقائياً والمنافسة في لوحة أبطال الدراسة.</p>
        </div>
      </div>

      <div class="auth-grid">
        <div class="card">
          <h2 style="font-size:1.2rem; margin-bottom:1rem; color:var(--indigo-950);">تسجيل الدخول</h2>
          <form onsubmit="handleStudentLogin(event)">
            <div class="form-group">
              <label for="login-username">اسم المستخدم</label>
              <input type="text" id="login-username" class="form-control" required placeholder="مثال: ahmed" />
            </div>
            <div class="form-group">
              <label for="login-password">كلمة المرور</label>
              <input type="password" id="login-password" class="form-control" required placeholder="••••••" />
            </div>
            <button type="submit" class="btn btn-primary full-width">دخول</button>
          </form>
        </div>

        <div class="card">
          <h2 style="font-size:1.2rem; margin-bottom:1rem; color:var(--purple-600);">إنشاء حساب طالب جديد</h2>
          <form onsubmit="handleStudentRegister(event)">
            <div class="form-group">
              <label for="reg-name">الاسم الثلاثي / الكامل</label>
              <input type="text" id="reg-name" class="form-control" required placeholder="مثال: سارة محمد" />
            </div>
            <div class="form-group">
              <label for="reg-username">اسم المستخدم (بالإنجليزية)</label>
              <input type="text" id="reg-username" class="form-control" required placeholder="مثال: sara_m" />
            </div>
            <div class="form-group">
              <label for="reg-gender">الجنس (لتخصيص عبارات التحفيز)</label>
              <select id="reg-gender" class="form-control">
                <option value="male">طالب (ذكر)</option>
                <option value="female">طالبة (أنثى)</option>
              </select>
            </div>
            <div class="form-group">
              <label for="reg-password">كلمة المرور</label>
              <input type="password" id="reg-password" class="form-control" required placeholder="اختر كلمة مرور..." />
            </div>
            <button type="submit" class="btn btn-purple full-width">إنشاء الحساب الآن</button>
          </form>
        </div>
      </div>
    </section>
  `;
}

function renderAdminPage() {
  if (!appState.isAdminLoggedIn) {
    return `
      <section class="page-section" id="page-admin">
        <div class="card" style="max-width:440px; margin:2rem auto; text-align:center;">
          <h1 style="font-size:1.45rem; color:var(--indigo-950); margin-bottom:0.5rem;">لوحة تحكم المدير</h1>
          <p class="text-muted" style="font-size:0.88rem; margin-bottom:1.25rem;">أدخل رمز المرور الإداري للوصول إلى إدارة المواد والملازم والتبليغات.</p>
          <form onsubmit="handleAdminLogin(event)">
            <div class="form-group">
              <input type="password" id="admin-pin-input" class="form-control" required placeholder="رمز المدير (الافتراضي: ammar2026)" style="text-align:center;" />
            </div>
            <button type="submit" class="btn btn-primary full-width">دخول الإدارة</button>
          </form>
        </div>
      </section>
    `;
  }

  return `
    <section class="page-section" id="page-admin">
      <div class="page-header">
        <div>
          <h1>لوحة تحكم المدير</h1>
          <p>إدارة المواد الدراسية، رفع ملازم PDF، قراءة الشكاوى، ونشر التبليغات العامة.</p>
        </div>
        <button class="btn btn-outline btn-sm" onclick="logoutAdmin()">قفل لوحة المدير</button>
      </div>

      <div class="admin-tabs">
        <button class="admin-tab-btn ${adminTab === 'announcements' ? 'active' : ''}" onclick="switchAdminTab('announcements')">نشر تبليغ عام</button>
        <button class="admin-tab-btn ${adminTab === 'subjects' ? 'active' : ''}" onclick="switchAdminTab('subjects')">إدارة المواد (${appState.subjects.length})</button>
        <button class="admin-tab-btn ${adminTab === 'handouts' ? 'active' : ''}" onclick="switchAdminTab('handouts')">إضافة ملازم PDF</button>
        <button class="admin-tab-btn ${adminTab === 'complaints' ? 'active' : ''}" onclick="switchAdminTab('complaints')">الشكاوى والمقترحات (${appState.complaints.length})</button>
      </div>

      ${renderAdminTabContent()}
    </section>
  `;
}

function renderAdminTabContent() {
  if (adminTab === 'announcements') {
    return `
      <div class="card" style="max-width:680px;">
        <h2 style="font-size:1.15rem; margin-bottom:1rem;">نشر تبليغ عام جديد</h2>
        <form onsubmit="handleAdminPublishAnnouncement(event)">
          <div class="form-group">
            <label for="ann-title">عنوان التبليغ</label>
            <input type="text" id="ann-title" class="form-control" required placeholder="مثال: جدول الامتحانات الشهرية" />
          </div>
          <div class="form-group">
            <label for="ann-publisher">الجهة الناشرة (الإدارة أو اسم المدرس)</label>
            <input type="text" id="ann-publisher" class="form-control" required value="إدارة المنصة" />
          </div>
          <div class="form-group">
            <label for="ann-body">نص التبليغ</label>
            <textarea id="ann-body" class="form-control" rows="4" required placeholder="اكتب تفاصيل التبليغ هنا..."></textarea>
          </div>
          <button type="submit" class="btn btn-primary">نشر التبليغ للجميع فوراً</button>
        </form>
      </div>
    `;
  }

  if (adminTab === 'subjects') {
    return `
      <div class="study-grid">
        <div class="card">
          <h2 style="font-size:1.15rem; margin-bottom:1rem;">إضافة مادة دراسية جديدة</h2>
          <form onsubmit="handleAdminAddSubject(event)">
            <div class="form-group">
              <label for="new-subj-name">اسم المادة</label>
              <input type="text" id="new-subj-name" class="form-control" required placeholder="مثال: شبكات الحاسوب" />
            </div>
            <div class="form-group">
              <label for="new-subj-icon">أيقونة (Emoji)</label>
              <input type="text" id="new-subj-icon" class="form-control" value="📘" />
            </div>
            <div class="form-group">
              <label for="new-subj-desc">وصف مختصر</label>
              <input type="text" id="new-subj-desc" class="form-control" required placeholder="وصف موجز للمادة..." />
            </div>
            <button type="submit" class="btn btn-primary">إضافة المادة</button>
          </form>
        </div>

        <div class="card">
          <h2 style="font-size:1.15rem; margin-bottom:1rem;">المواد الحالية</h2>
          ${appState.subjects.map(s => `
            <div class="admin-table-row">
              <div>
                <strong>${escapeHtml(s.icon)} ${escapeHtml(s.name)}</strong>
                <div style="font-size:0.78rem; color:var(--text-muted);">${s.handouts.length} ملازم</div>
              </div>
              <div style="display:flex; gap:0.4rem;">
                <button class="btn btn-outline btn-sm" onclick="handleAdminRenameSubject('${s.id}')">تعديل</button>
                <button class="btn btn-danger btn-sm" onclick="handleAdminDeleteSubject('${s.id}')">حذف</button>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  if (adminTab === 'handouts') {
    return `
      <div class="card" style="max-width:680px;">
        <h2 style="font-size:1.15rem; margin-bottom:1rem;">إضافة ملزمة PDF جديدة</h2>
        <form onsubmit="handleAdminAddHandout(event)">
          <div class="form-group">
            <label for="handout-subject">اختر المادة الدراسية</label>
            <select id="handout-subject" class="form-control">
              ${appState.subjects.map(s => `<option value="${s.id}">${escapeHtml(s.name)}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label for="handout-title">عنوان الملزمة</label>
            <input type="text" id="handout-title" class="form-control" required placeholder="مثال: ملزمة الفصل الثالث المحلولة" />
          </div>
          <div class="form-group">
            <label for="handout-desc">وصف الملزمة</label>
            <input type="text" id="handout-desc" class="form-control" placeholder="ملخص شامل مع أسئلة وزارية..." />
          </div>
          <div class="form-group">
            <label for="handout-file">رفع ملف PDF من الجهاز (اختياري)</label>
            <input type="file" id="handout-file" class="form-control" accept="application/pdf" />
          </div>
          <button type="submit" class="btn btn-primary">إضافة الملزمة للمادة</button>
        </form>
      </div>
    `;
  }

  return `
    <div class="card">
      <h2 style="font-size:1.15rem; margin-bottom:1rem;">شكاوى ومقترحات الطلاب</h2>
      ${appState.complaints.length === 0
        ? `<p class="text-muted">لا توجد شكاوى أو مقترحات حالياً.</p>`
        : appState.complaints.map(c => `
          <div class="admin-table-row" style="align-items:flex-start;">
            <div style="flex:1;">
              <div style="display:flex; gap:0.5rem; align-items:center; margin-bottom:0.25rem;">
                <span class="publisher-badge">${escapeHtml(c.type)}</span>
                <strong>${escapeHtml(c.title)}</strong>
                <span class="text-muted" style="font-size:0.78rem;">• ${escapeHtml(c.senderName)} (${escapeHtml(c.date)})</span>
              </div>
              <p style="font-size:0.9rem; color:var(--text-secondary);">${escapeHtml(c.message)}</p>
            </div>
            <button class="btn btn-outline btn-sm" onclick="deleteComplaint('${c.id}')">إزالة</button>
          </div>
        `).join('')
      }
    </div>
  `;
}
