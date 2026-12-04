import React, { useState, useCallback } from 'react';
import { Check, Download, Printer, X } from 'lucide-react';
import { EXPERIENCES, PROFILE } from '../../data/coreCatalog';
import { isSafeAssetPath } from '../../lib/mediaPipeline';
import {
  generateResumePdfBlob,
  printCleanResumeDocument,
} from '../../lib/resumePdf';
import { telemetryAdapter } from '../../lib/telemetryAdapter';
import { useModalBodyLock } from '../../lib/useModalBodyLock';

/**
 * Lazy-loaded printable/downloadable Resume Preview Modal (`?resume=1`).
 * Renders as a tall mobile sheet (`96dvh`) and responsive right-side drawer on desktop.
 */
export default function ResumePreviewModal({
  isOpen,
  instant = false,
  onClose,
  tags,
  onNotify,
}) {
  const [downloadState, setDownloadState] = useState('idle');

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === 'Escape') onClose();
    },
    [onClose]
  );

  useModalBodyLock(isOpen, handleKeyDown);

  if (!isOpen) return null;

  const credentialLines = (PROFILE.credentials || []).map((c) =>
    String(c.value || '').replace(/^(IELTS)\s+/i, '$1: ')
  );

  const handleDownloadPdf = async () => {
    if (downloadState === 'generating') return;
    setDownloadState('generating');

    try {
      const fileName = PROFILE.resumeFileName || 'Resume_HoangNamLe.pdf';
      let usedStaticPdf = false;

      if (isSafeAssetPath(PROFILE.resumePdfUrl)) {
        try {
          const res = await fetch(PROFILE.resumePdfUrl, { method: 'HEAD' });
          const contentType = res.headers.get('content-type') || '';
          if (res.ok && contentType.toLowerCase().includes('pdf')) {
            const link = document.createElement('a');
            link.href = PROFILE.resumePdfUrl;
            link.download = fileName;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            usedStaticPdf = true;
          }
        } catch {
          // Fall back cleanly to generated A4 PDF in sandbox preview
        }
      }

      if (!usedStaticPdf) {
        const pdfBlob = generateResumePdfBlob(tags);
        const blobUrl = URL.createObjectURL(pdfBlob);
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
      }

      setDownloadState('done');
      telemetryAdapter.trackAction('resume_download', {
        targetId: 'resume-pdf',
        targetLabel: fileName,
      });
      if (onNotify) onNotify(`Downloaded ${fileName}`);
      setTimeout(() => setDownloadState('idle'), 2000);
    } catch {
      setDownloadState('idle');
      printCleanResumeDocument(tags);
    }
  };

  return (
    <div
      className="mode-business fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Resume Preview"
    >
      <div onClick={onClose} className="glass-diffuse-backdrop fixed inset-0" />

      <div
        className={`relative z-10 w-full sm:max-w-[920px] lg:max-w-[980px] h-[96dvh] sm:h-[90dvh] sm:max-h-[880px] flex flex-col rounded-t-[24px] sm:rounded-[24px] bg-white border border-[rgba(11,13,18,0.08)] shadow-[0_24px_64px_-12px_rgba(15,23,42,0.22)] overflow-hidden ${
          instant ? '' : 'animate-modal-in'
        }`}
      >
        <div className="flex items-center justify-between gap-2.5 px-4 sm:px-6 py-3 border-b border-[rgba(11,13,18,0.07)] bg-[#F7F8FA] shrink-0">
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-semibold text-[#0B0D12] truncate">
              Resume · {PROFILE.name}
            </p>
            <p className="text-[10.5px] sm:text-[11px] text-[#7C8496] truncate">
              A4 Single-Page PDF Ready
            </p>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={downloadState === 'generating'}
              className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 min-w-[44px] min-h-[44px] py-2 rounded-full bg-[#111318] hover:bg-[#1C2029] active:scale-[0.97] disabled:opacity-60 text-white text-xs font-medium transition-all duration-150 cursor-pointer whitespace-nowrap"
            >
              {downloadState === 'done' ? (
                <Check className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Download className="w-3.5 h-3.5" />
              )}
              <span>
                {downloadState === 'generating'
                  ? 'Creating...'
                  : downloadState === 'done'
                  ? 'Saved'
                  : 'Download PDF'}
              </span>
            </button>

            <button
              type="button"
              aria-label="Print resume"
              onClick={() => {
                telemetryAdapter.trackAction('resume_print', {
                  targetId: 'resume-print',
                  targetLabel: 'Resume Print',
                });
                printCleanResumeDocument(tags);
              }}
              className="inline-flex items-center justify-center gap-1.5 px-3 min-w-[44px] min-h-[44px] py-2 rounded-full bg-white hover:bg-black/[0.04] active:scale-[0.97] border border-black/[0.1] text-[#1D1D1F] text-xs font-medium transition-all duration-150 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Print</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close resume preview"
              className="min-w-[44px] min-h-[44px] w-11 h-11 rounded-full bg-black/[0.06] hover:bg-black/[0.12] active:scale-[0.95] flex items-center justify-center text-[#1D1D1F] transition-all duration-150 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div
          id="printable-resume"
          className="modal-scroll-area safe-bottom flex-1 overflow-y-auto p-5 sm:p-10 text-[#1D1D1F] space-y-6 bg-white"
        >
          <div className="border-b border-[rgba(11,13,18,0.12)] pb-4">
            <h1 className="text-2xl font-bold tracking-tight text-[#0B0D12]">
              {PROFILE.upperName}
            </h1>
            <p className="text-sm font-medium text-[#155EEF] mt-0.5">
              {PROFILE.title}
            </p>
            <p className="text-xs text-[#7C8496] mt-2">
              {PROFILE.contact.email} | {PROFILE.contact.phone} |{' '}
              {PROFILE.contact.address}
            </p>
          </div>

          <div>
            <h2 className="text-xs font-bold uppercase tracking-widest text-[#6E6E73] mb-1.5">
              Professional Summary
            </h2>
            <p className="text-xs sm:text-[13px] leading-relaxed text-[#333336]">
              {PROFILE.summary}
            </p>
          </div>

          <div>
            <h2 className="text-xs font-bold uppercase tracking-widest text-[#6E6E73] mb-3">
              Work Experience
            </h2>
            <div className="space-y-4">
              {EXPERIENCES.map((exp) => (
                <div key={exp.id}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-sm font-semibold">
                      {exp.role}{' '}
                      <span className="font-normal text-[#6E6E73]">
                        · {exp.company}
                      </span>
                    </h3>
                    <span className="text-xs text-[#6E6E73]">{exp.period}</span>
                  </div>
                  <ul className="mt-1.5 space-y-1 list-disc pl-4 text-xs text-[#333336] leading-relaxed">
                    {exp.whatIDid.responsibilities.map((r) => (
                      <li key={r.title}>
                        <span className="font-semibold">{r.title}:</span>{' '}
                        {r.detail}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2 border-t border-black/10">
            <div>
              <h2 className="text-xs font-bold uppercase tracking-widest text-[#6E6E73] mb-2">
                Education
              </h2>
              <div className="space-y-2.5">
                {PROFILE.education.map((edu) => (
                  <div key={edu.school} className="text-xs">
                    <p className="font-semibold">{edu.school}</p>
                    <p className="text-[#424245]">{edu.degree}</p>
                    <p className="text-[#6E6E73]">
                      {edu.period} · {edu.scoreLabel}: {edu.scoreValue}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h2 className="text-xs font-bold uppercase tracking-widest text-[#6E6E73] mb-2">
                Core Competencies &amp; Credentials
              </h2>
              <ul className="space-y-1 text-xs text-[#333336] list-disc pl-4">
                {tags.map((t) => (
                  <li key={t.id}>{t.label}</li>
                ))}
                {credentialLines.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
