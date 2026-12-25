/**
 * Real PDF Blob generator for built-in sample handouts,
 * plus support for uploaded DataURLs and external URLs.
 */
function createSamplePdfBlobUrl(title, subjectName, description) {
  // Generate a clean, valid PDF 1.4 document with ASCII-safe fallback + metadata
  const safeTitle = String(title || 'Handout').replace(/[()\\]/g, '');
  const safeSubj = String(subjectName || 'HASSAN MOHAMMED Platform').replace(/[()\\]/g, '');

  const streamContent = [
    'BT',
    '/F1 20 Tf',
    '50 760 Td',
    '(HASSAN MOHAMMED Educational Platform - Official Handout) Tj',
    '/F1 14 Tf',
    '0 -35 Td',
    `(Subject: ${toAsciiHint(safeSubj)}) Tj`,
    '0 -25 Td',
    `(Title: ${toAsciiHint(safeTitle)}) Tj`,
    '/F1 11 Tf',
    '0 -40 Td',
    '(This PDF handout is provided by HASSAN MOHAMMED Platform for student study.) Tj',
    '0 -20 Td',
    '(1. Review core concepts and definitions carefully.) Tj',
    '0 -18 Td',
    '(2. Practice solved examples and end-of-chapter exercises.) Tj',
    '0 -18 Td',
    '(3. Use the Study Session timer to track your progress.) Tj',
    'ET'
  ].join('\n');

  const objects = [];
  objects.push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
  objects.push('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');
  objects.push('3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n');
  objects.push(`4 0 obj\n<< /Length ${streamContent.length} >>\nstream\n${streamContent}\nendstream\nendobj\n`);
  objects.push('5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n');

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }
  const xrefStart = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    pdf += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

  const blob = new Blob([pdf], { type: 'application/pdf' });
  return URL.createObjectURL(blob);
}

function toAsciiHint(text) {
  // Keep ASCII characters for standard Type1 Helvetica stream, or provide readable label
  const ascii = text.replace(/[^\x20-\x7E]/g, '').trim();
  return ascii.length >= 3 ? ascii : 'Arabic Study Handout (PDF)';
}

function openPdfPreview(handout, subjectName) {
  const modal = document.getElementById('pdf-preview-modal');
  const titleEl = document.getElementById('pdf-modal-title');
  const subEl = document.getElementById('pdf-modal-sub');
  const bodyEl = document.getElementById('pdf-modal-body');
  const dlBtn = document.getElementById('pdf-modal-download');

  titleEl.textContent = handout.title;
  subEl.textContent = `${subjectName} • ${handout.pages || 12} صفحة`;

  if (handout.fileUrl) {
    bodyEl.innerHTML = `<iframe src="${handout.fileUrl}" title="${escapeHtml(handout.title)}"></iframe>`;
  } else {
    const previewHtml = `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="UTF-8"><style>
      body{font-family:'Cairo',Tahoma,sans-serif;background:#f8fafc;color:#0f172a;padding:2rem;line-height:1.8;margin:0}
      .sheet{max-width:680px;margin:0 auto;background:#fff;padding:2.2rem;border-radius:12px;box-shadow:0 4px 20px rgba(0,0,0,.08);border-top:6px solid #1e3a8a}
      .badge{display:inline-block;background:#eef2ff;color:#1e3a8a;padding:4px 12px;border-radius:99px;font-weight:700;font-size:.85rem}
      h1{color:#1e1b4b;margin:.75rem 0 .25rem;font-size:1.5rem}
      .desc{color:#475569;margin-bottom:1.5rem}
      .box{background:#f1f5f9;padding:1.1rem 1.25rem;border-radius:10px;border-right:4px solid #0d9488;margin-bottom:1rem}
    </style></head><body><div class="sheet">
      <span class="badge">منصة HASSAN MOHAMMED التعليمية • ${escapeHtml(subjectName)}</span>
      <h1>${escapeHtml(handout.title)}</h1>
      <p class="desc">${escapeHtml(handout.description || 'ملزمة دراسية معتمدة')}</p>
      <div class="box"><strong>ملخص المحتوى:</strong><br>• شرح المفاهيم الأساسية والقوانين الخاصة بالموضوع.<br>• أمثلة محلولة خطوة بخطوة لتسهيل الفهم.<br>• أسئلة وتمارين شاملة للمراجعة والاختبار الذاتي.</div>
      <p style="color:#64748b;font-size:.85rem;">عدد الصفحات: ${handout.pages || 15} صفحة • يمكنك الضغط على "تحميل PDF" لحفظ نسخة على جهازك.</p>
    </div></body></html>`;
    bodyEl.innerHTML = `<iframe srcdoc="${escapeHtml(previewHtml)}" title="${escapeHtml(handout.title)}"></iframe>`;
  }

  dlBtn.onclick = () => downloadHandoutPdf(handout, subjectName);
  modal.hidden = false;
}

function closePdfModal() {
  const modal = document.getElementById('pdf-preview-modal');
  const bodyEl = document.getElementById('pdf-modal-body');
  modal.hidden = true;
  bodyEl.innerHTML = '';
}

function downloadHandoutPdf(handout, subjectName) {
  const url = handout.fileUrl || createSamplePdfBlobUrl(handout.title, subjectName, handout.description);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${handout.title}.pdf`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  showToast(`جاري تحميل: ${handout.title}.pdf`);
}
