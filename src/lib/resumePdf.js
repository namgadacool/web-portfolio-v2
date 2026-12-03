import { EXPERIENCES, PROFILE } from '../data/portfolioCatalog';

const getCompetencyAndCredentialItems = (tags) => [
  ...(tags || []).map((t) => t.label),
  ...(PROFILE.credentials || []).map((c) =>
    String(c.value || '').replace(/^(IELTS)\s+/i, '$1: ')
  ),
];

export function buildSinglePageA4Pdf(jpegBytes, imgWidth, imgHeight) {
  const encoder = new TextEncoder();
  const pageWidth = 595.28;
  const pageHeight = 841.89;

  const chunks = [];
  let byteOffset = 0;

  const pushStr = (str) => {
    const bytes = encoder.encode(str);
    chunks.push(bytes);
    byteOffset += bytes.length;
  };

  const pushBytes = (bytes) => {
    chunks.push(bytes);
    byteOffset += bytes.length;
  };

  const offsets = [0];

  pushStr('%PDF-1.4\n');
  pushBytes(new Uint8Array([0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]));

  offsets.push(byteOffset);
  pushStr('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  offsets.push(byteOffset);
  pushStr('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');

  offsets.push(byteOffset);
  pushStr(
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`
  );

  offsets.push(byteOffset);
  pushStr(
    `4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${imgWidth} /Height ${imgHeight} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`
  );
  pushBytes(jpegBytes);
  pushStr('\nendstream\nendobj\n');

  const contentStr = `q\n${pageWidth} 0 0 ${pageHeight} 0 0 cm\n/Im0 Do\nQ\n`;
  const contentBytes = encoder.encode(contentStr);
  offsets.push(byteOffset);
  pushStr(`5 0 obj\n<< /Length ${contentBytes.length} >>\nstream\n`);
  pushBytes(contentBytes);
  pushStr('endstream\nendobj\n');

  const xrefOffset = byteOffset;
  pushStr(`xref\n0 ${offsets.length}\n`);
  pushStr('0000000000 65535 f \n');
  for (let i = 1; i < offsets.length; i += 1) {
    pushStr(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
  }

  pushStr(
    `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`
  );

  const output = new Uint8Array(byteOffset);
  let cursor = 0;
  for (const chunk of chunks) {
    output.set(chunk, cursor);
    cursor += chunk.length;
  }
  return output;
}

export function generateResumePdfBlob(tags) {
  const W = 1654;
  const H = 2339;
  const marginX = 112;
  const contentW = W - marginX * 2;
  const fontFamily =
    '-apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, Helvetica, Arial, sans-serif';

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, W, H);
  ctx.textBaseline = 'top';

  const drawWrapped = (text, x, startY, maxWidth, lineHeight) => {
    const words = String(text || '').split(/\s+/);
    let line = '';
    let y = startY;
    for (let i = 0; i < words.length; i += 1) {
      const testLine = line ? `${line} ${words[i]}` : words[i];
      if (ctx.measureText(testLine).width > maxWidth && line) {
        ctx.fillText(line, x, y);
        line = words[i];
        y += lineHeight;
      } else {
        line = testLine;
      }
    }
    if (line) {
      ctx.fillText(line, x, y);
      y += lineHeight;
    }
    return y;
  };

  const drawSectionHeader = (label, startY) => {
    ctx.fillStyle = '#4F46E5';
    ctx.font = `700 19px ${fontFamily}`;
    ctx.fillText(label, marginX, startY);
    ctx.fillStyle = '#E5E7EB';
    ctx.fillRect(marginX, startY + 28, contentW, 2);
    return startY + 44;
  };

  let y = 100;

  ctx.fillStyle = '#111827';
  ctx.font = `700 48px ${fontFamily}`;
  ctx.fillText(PROFILE.upperName, marginX, y);
  y += 60;

  ctx.fillStyle = '#4F46E5';
  ctx.font = `600 24px ${fontFamily}`;
  ctx.fillText(PROFILE.title, marginX, y);
  y += 38;

  ctx.fillStyle = '#4B5563';
  ctx.font = `400 20px ${fontFamily}`;
  ctx.fillText(
    `${PROFILE.contact.email}   |   ${PROFILE.contact.phone}   |   ${PROFILE.contact.address}`,
    marginX,
    y
  );
  y += 38;

  ctx.fillStyle = '#1D1D1F';
  ctx.fillRect(marginX, y, contentW, 3);
  y += 32;

  y = drawSectionHeader('PROFESSIONAL SUMMARY', y);
  ctx.fillStyle = '#1F2937';
  ctx.font = `400 21px ${fontFamily}`;
  y = drawWrapped(PROFILE.summary, marginX, y, contentW, 32);
  y += 28;

  y = drawSectionHeader('WORK EXPERIENCE', y);

  EXPERIENCES.forEach((exp) => {
    ctx.fillStyle = '#111827';
    ctx.font = `700 23px ${fontFamily}`;
    ctx.fillText(exp.role, marginX, y);

    const roleWidth = ctx.measureText(exp.role).width;
    ctx.fillStyle = '#4B5563';
    ctx.font = `500 22px ${fontFamily}`;
    ctx.fillText(`  —  ${exp.company}`, marginX + roleWidth, y + 1);

    ctx.fillStyle = '#6B7280';
    ctx.font = `600 19px ${fontFamily}`;
    const periodWidth = ctx.measureText(exp.period).width;
    ctx.fillText(exp.period, marginX + contentW - periodWidth, y + 3);
    y += 36;

    exp.whatIDid.responsibilities.forEach((resp) => {
      const bulletX = marginX + 10;
      const textX = marginX + 32;
      const maxBulletW = contentW - 32;

      ctx.fillStyle = '#4F46E5';
      ctx.font = `700 20px ${fontFamily}`;
      ctx.fillText('•', bulletX, y);

      ctx.fillStyle = '#1F2937';
      ctx.font = `400 20px ${fontFamily}`;
      y = drawWrapped(
        `${resp.title}: ${resp.detail}`,
        textX,
        y,
        maxBulletW,
        30
      );
      y += 8;
    });

    y += 18;
  });

  y += 6;
  const colGap = 56;
  const colW = (contentW - colGap) / 2;
  const rightColX = marginX + colW + colGap;

  ctx.fillStyle = '#4F46E5';
  ctx.font = `700 19px ${fontFamily}`;
  ctx.fillText('EDUCATION', marginX, y);
  ctx.fillStyle = '#E5E7EB';
  ctx.fillRect(marginX, y + 28, colW, 2);

  let leftY = y + 44;
  PROFILE.education.forEach((edu) => {
    ctx.fillStyle = '#111827';
    ctx.font = `700 21px ${fontFamily}`;
    leftY = drawWrapped(edu.school, marginX, leftY, colW, 28);

    ctx.fillStyle = '#374151';
    ctx.font = `500 19px ${fontFamily}`;
    leftY = drawWrapped(edu.degree, marginX, leftY + 2, colW, 26);

    ctx.fillStyle = '#6B7280';
    ctx.font = `400 18px ${fontFamily}`;
    leftY = drawWrapped(
      `${edu.period}  ·  ${edu.scoreLabel}: ${edu.scoreValue}`,
      marginX,
      leftY + 2,
      colW,
      26
    );
    leftY += 18;
  });

  ctx.fillStyle = '#4F46E5';
  ctx.font = `700 19px ${fontFamily}`;
  ctx.fillText('CORE COMPETENCIES & CREDENTIALS', rightColX, y);
  ctx.fillStyle = '#E5E7EB';
  ctx.fillRect(rightColX, y + 28, colW, 2);

  let rightY = y + 44;
  const competencyItems = getCompetencyAndCredentialItems(tags);
  competencyItems.forEach((item) => {
    ctx.fillStyle = '#4F46E5';
    ctx.font = `700 20px ${fontFamily}`;
    ctx.fillText('•', rightColX + 6, rightY);

    ctx.fillStyle = '#1F2937';
    ctx.font = `400 20px ${fontFamily}`;
    rightY = drawWrapped(item, rightColX + 28, rightY, colW - 28, 30);
    rightY += 6;
  });

  const dataUrl = canvas.toDataURL('image/jpeg', 0.95);
  const base64 = dataUrl.split(',')[1];
  const binaryStr = window.atob(base64);
  const jpegBytes = new Uint8Array(binaryStr.length);
  for (let i = 0; i < binaryStr.length; i += 1) {
    jpegBytes[i] = binaryStr.charCodeAt(i);
  }

  const pdfBytes = buildSinglePageA4Pdf(jpegBytes, W, H);
  return new Blob([pdfBytes], { type: 'application/pdf' });
}

export function printCleanResumeDocument(tags) {
  const esc = (s) =>
    String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${esc(PROFILE.name)} — Resume</title>
<style>
  @page { size: A4; margin: 14mm; }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    color: #1D1D1F;
    font-family: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, sans-serif;
    font-size: 10.5pt;
    line-height: 1.45;
  }
  .header { border-bottom: 1.5px solid #1D1D1F; padding-bottom: 10px; margin-bottom: 14px; }
  h1 { margin: 0; font-size: 20pt; letter-spacing: -0.02em; }
  .subtitle { margin: 2px 0 6px; color: #4F46E5; font-weight: 600; font-size: 11pt; }
  .meta { font-size: 9.5pt; color: #555; }
  h2 {
    margin: 14px 0 6px;
    font-size: 9pt;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    color: #4F46E5;
    border-bottom: 1px solid #E5E7EB;
    padding-bottom: 3px;
  }
  .role-head { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; margin-top: 10px; }
  .role-title { font-weight: 700; font-size: 10.5pt; }
  .role-company { font-weight: 400; color: #555; }
  .role-period { font-size: 9.5pt; color: #666; white-space: nowrap; }
  ul { margin: 4px 0 0; padding-left: 16px; }
  li { margin-bottom: 3px; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-top: 8px; }
  .edu-item { margin-bottom: 8px; }
  .edu-school { font-weight: 700; }
  .edu-meta { color: #666; font-size: 9.5pt; }
</style>
</head>
<body>
  <div class="header">
    <h1>${esc(PROFILE.upperName)}</h1>
    <div class="subtitle">${esc(PROFILE.title)}</div>
    <div class="meta">${esc(PROFILE.contact.email)} | ${esc(PROFILE.contact.phone)} | ${esc(PROFILE.contact.address)}</div>
  </div>
  <h2>Professional Summary</h2>
  <p style="margin:0;">${esc(PROFILE.summary)}</p>
  <h2>Work Experience</h2>
  ${EXPERIENCES.map(
    (exp) => `
    <div class="role-head">
      <div class="role-title">${esc(exp.role)} <span class="role-company">— ${esc(exp.company)}</span></div>
      <div class="role-period">${esc(exp.period)}</div>
    </div>
    <ul>
      ${exp.whatIDid.responsibilities
        .map(
          (r) =>
            `<li><strong>${esc(r.title)}:</strong> ${esc(r.detail)}</li>`
        )
        .join('')}
    </ul>`
  ).join('')}
  <div class="grid">
    <div>
      <h2>Education</h2>
      ${PROFILE.education
        .map(
          (edu) => `
        <div class="edu-item">
          <div class="edu-school">${esc(edu.school)}</div>
          <div>${esc(edu.degree)}</div>
          <div class="edu-meta">${esc(edu.period)} · ${esc(edu.scoreLabel)}: ${esc(edu.scoreValue)}</div>
        </div>`
        )
        .join('')}
    </div>
    <div>
      <h2>Core Competencies &amp; Credentials</h2>
      <ul>
        ${getCompetencyAndCredentialItems(tags)
          .map((item) => `<li>${esc(item)}</li>`)
          .join('')}
      </ul>
    </div>
  </div>
</body>
</html>`;

  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  // Sandbox blocks any script execution inside the print iframe while allowing printing
  iframe.setAttribute('sandbox', 'allow-modals allow-same-origin');
  iframe.setAttribute('aria-hidden', 'true');

  let printed = false;
  const triggerPrint = () => {
    if (printed) return;
    printed = true;
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } finally {
      setTimeout(() => {
        if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
      }, 1000);
    }
  };

  iframe.onload = () => setTimeout(triggerPrint, 80);
  iframe.srcdoc = html;
  document.body.appendChild(iframe);
  setTimeout(triggerPrint, 450);
}
