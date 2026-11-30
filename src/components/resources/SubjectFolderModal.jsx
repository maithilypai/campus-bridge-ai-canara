import React, { useState } from 'react';
import Modal from '../common/Modal';
import { useApp } from '../../context/AppContext';
import { getResourceDownloadUrl, getResourceViewUrl } from '../../services/api';
import { SUBJECT_FOLDER_CATEGORIES } from '../../data/academicCurriculum';
import {
  FolderOpen,
  BookOpen,
  FileText,
  HelpCircle,
  Code2,
  Bookmark,
  Eye,
  Download,
  Plus,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  Layers,
  Calendar,
  Lock,
  ChevronRight,
  ExternalLink
} from 'lucide-react';

export default function SubjectFolderModal({
  isOpen,
  onClose,
  subject,
  uploadedResources = [],
  isAdmin = false,
  onUploadForSubject,
  divisionDriveLink,
  divisionDriveLabel
}) {
  const { showToast } = useApp();
  const [selectedFolderId, setSelectedFolderId] = useState('complete-notes');

  if (!subject) return null;

  // Filter backend uploaded files for this specific subject
  // Matches either exact code or cross-linked codes (e.g. BCS502 / BRMK557)
  const subjectFiles = (uploadedResources || []).filter((r) => {
    const fileCode = (r.subjectCode || '').toUpperCase().trim();
    if (!fileCode) return false;

    // Strict subject isolation for Semester 5
    if (subject.id === 's5-toc' || subject.id === 'res-s502-toc') {
      return (r.subjectName || '').toLowerCase().includes('theory of computation');
    }
    if (
      subject.id === 's5-cn' ||
      subject.id === 's5-502-cn' ||
      subject.id === 'res-s502' ||
      subject.id === 's5-502'
    ) {
      return fileCode === 'BCS502' || fileCode.includes('BCS 3 302') || fileCode.includes('BCS3302');
    }
    if (
      subject.id === 's5-557' ||
      subject.id === 's5-rm' ||
      subject.id === 's5-brmk557' ||
      subject.id === 'res-s557'
    ) {
      return fileCode.includes('BRMK557') || fileCode.includes('BRM557');
    }

    const targetCode = subject.subjectCode ? subject.subjectCode.toUpperCase() : '';
    const cleanCodes = targetCode
      .replace(/\(PENDING.*?\)/gi, '')
      .split(/[\/\–\-]/)
      .map((c) => c.trim())
      .filter((c) => c.length >= 3 && !['PENDING', 'VERIFICATION', 'CODE', 'CONFLICT'].includes(c));

    return cleanCodes.some((code) => fileCode.includes(code) || code.includes(fileCode));
  });

  // Filter files by folder category / module
  const getFilesForFolder = (folderId) => {
    return subjectFiles.filter((file) => {
      const cat = (file.category || '').toLowerCase();
      const title = (file.title || '').toLowerCase();
      const orig = (file.originalFilename || '').toLowerCase();
      const desc = (file.description || '').toLowerCase();
      const mod = (file.moduleNumber || '').toLowerCase();

      switch (folderId) {
        case 'complete-notes':
          return cat === 'notes' && (title.includes('complete') || desc.includes('complete') || (!title.includes('module') && !desc.includes('module')));
        case 'module-1':
          return (cat === 'notes' || mod === '1' || mod === 'module 1') && (title.includes('module 1') || title.includes('module - 1') || title.includes('module-1') || orig.includes('module 1') || orig.includes('module - 1') || orig.includes('module1') || desc.includes('module 1'));
        case 'module-2':
          return (cat === 'notes' || mod === '2' || mod === 'module 2') && (title.includes('module 2') || title.includes('module - 2') || title.includes('module-2') || orig.includes('module 2') || orig.includes('module2') || desc.includes('module 2'));
        case 'module-3':
          return (cat === 'notes' || mod === '3' || mod === 'module 3') && (title.includes('module 3') || title.includes('module - 3') || title.includes('module-3') || orig.includes('module 3') || orig.includes('module3') || desc.includes('module 3'));
        case 'module-4':
          return (cat === 'notes' || mod === '4' || mod === 'module 4') && (title.includes('module 4') || title.includes('module - 4') || title.includes('module-4') || orig.includes('module 4') || orig.includes('module4') || desc.includes('module 4'));
        case 'module-5':
          return (cat === 'notes' || mod === '5' || mod === 'module 5') && (title.includes('module 5') || title.includes('module - 5') || title.includes('module-5') || orig.includes('module 5') || orig.includes('module5') || desc.includes('module 5'));
        case 'important-questions':
          return title.includes('important') || desc.includes('important');
        case 'pyqs':
          return cat === 'question-papers' && (title.includes('exam') || title.includes('pyq') || title.includes('previous') || desc.includes('exam') || orig.includes('pyq'));
        case 'question-bank':
          return cat === 'question-papers' || title.includes('question bank') || title.includes('qb') || orig.includes('qb') || desc.includes('question bank');
        case 'assignments':
          return title.includes('assignment') || desc.includes('assignment');
        case 'lab-manuals':
          return cat === 'lab-manuals' || title.includes('manual') || desc.includes('manual');
        case 'practical-programs':
          return title.includes('program') || title.includes('code') || desc.includes('practical');
        case 'viva-questions':
          return title.includes('viva') || desc.includes('viva');
        case 'syllabus':
          return cat === 'syllabus' || title.includes('syllabus') || desc.includes('syllabus');
        default:
          return false;
      }
    });
  };

  const currentFolderFiles = getFilesForFolder(selectedFolderId);
  const selectedCategoryObj = SUBJECT_FOLDER_CATEGORIES.find((c) => c.id === selectedFolderId);

  const handleOpenPdf = (fileId, title) => {
    window.open(getResourceViewUrl(fileId), '_blank', 'noopener,noreferrer');
    showToast('Viewing PDF', `Opening ${title} in a new tab`, 'purple');
  };

  const handleDownloadPdf = (fileId, title) => {
    window.location.href = getResourceDownloadUrl(fileId);
    showToast('Downloading PDF', `Downloading ${title}`, 'purple');
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return '';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`${subject.subjectName} – ${subject.subjectCode}`}
      subtitle={`Canara Engineering College Autonomous Academic Library • ${subject.category || 'AIML Stream'}`}
      maxWidth="max-w-5xl"
    >
      <div className="space-y-5">
        {/* Subject Header Badge Card */}
        <div className="p-4 sm:p-5 rounded-3xl bg-gradient-to-r from-[#190c30] via-[#241244] to-[#39176c] text-white shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/20 rounded-full blur-3xl pointer-events-none" />
          
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="font-mono text-xs font-black px-3 py-1 rounded-xl bg-purple-500/30 text-purple-200 border border-purple-400/40">
                  {subject.subjectCode}
                </span>
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-white/10 text-purple-200">
                  {subject.credits} Credits
                </span>
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-white/10 text-purple-200">
                  {subject.type === 'practical' ? 'Laboratory / Practical' : 'Theory Core'}
                </span>
                <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                  subject.status?.includes('Verified')
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                }`}>
                  {subject.status || 'Active'}
                </span>
              </div>

              <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                {subject.subjectName}
              </h2>
              <p className="text-xs sm:text-sm text-purple-200/80 mt-1 max-w-2xl leading-relaxed">
                {subject.description || 'Autonomous curriculum subject repository for Canara Engineering College.'}
              </p>
            </div>

            <div className="flex items-center space-x-2.5 flex-shrink-0">
              {divisionDriveLink && (
                <a
                  href={divisionDriveLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs flex items-center justify-center space-x-1.5 border border-white/20 transition-all shadow-xs"
                >
                  <FolderOpen className="w-4 h-4 text-blue-300" />
                  <span>Semester Drive</span>
                  <ExternalLink className="w-3 h-3 text-purple-200" />
                </a>
              )}

              {/* Admin Upload Trigger */}
              {isAdmin && (
                <button
                  onClick={() => onUploadForSubject?.(subject, selectedFolderId)}
                  className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white font-bold text-xs flex items-center justify-center space-x-2 shadow-md hover:shadow-lg transition-all"
                >
                  <Plus className="w-4 h-4" />
                  <span>Upload PDF to this Subject</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Conflict Warning Box (if any) */}
        {subject.conflictNote && (
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200/80 flex items-start space-x-3 text-xs text-amber-900 animate-in fade-in">
            <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span className="font-bold text-amber-950 uppercase tracking-wider text-[11px]">
                Autonomous Scheme Alignment Note:
              </span>
              <p className="leading-relaxed">{subject.conflictNote}</p>
            </div>
          </div>
        )}

        {/* Two-Column Explorer Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-1">
          {/* Left Column: 14 Folder Categories List */}
          <div className="lg:col-span-4 bg-purple-50/50 rounded-2xl border border-purple-100 p-2 sm:p-3 space-y-1 max-h-[460px] overflow-y-auto">
            <p className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-purple-900/70">
              Subject Folder Hierarchy (14 Categories)
            </p>

            {SUBJECT_FOLDER_CATEGORIES.map((cat, idx) => {
              const filesInCat = getFilesForFolder(cat.id);
              const isSelected = selectedFolderId === cat.id;

              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedFolderId(cat.id)}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition-all ${
                    isSelected
                      ? 'bg-purple-700 text-white shadow-sm'
                      : 'text-slate-700 hover:bg-purple-100/70 hover:text-purple-900'
                  }`}
                >
                  <div className="flex items-center space-x-2 min-w-0">
                    <span className="font-mono text-[10px] text-slate-400 group-hover:text-purple-300 w-4">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <FolderOpen className={`w-3.5 h-3.5 flex-shrink-0 ${isSelected ? 'text-purple-200' : 'text-purple-600'}`} />
                    <span className="truncate">{cat.name}</span>
                  </div>

                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono ${
                      isSelected
                        ? 'bg-white/20 text-white'
                        : filesInCat.length > 0
                        ? 'bg-purple-200/80 text-purple-900 font-bold'
                        : 'bg-slate-200/60 text-slate-500'
                    }`}
                  >
                    {filesInCat.length}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right Column: Files Inside Selected Category */}
          <div className="lg:col-span-8 bg-white rounded-2xl border border-purple-100 p-4 sm:p-5 flex flex-col justify-between min-h-[360px]">
            <div>
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-purple-100">
                <div className="flex items-center space-x-2">
                  <FolderOpen className="w-4 h-4 text-purple-600" />
                  <h4 className="text-sm font-bold text-slate-800">
                    {selectedCategoryObj?.name || 'Folder Contents'}
                  </h4>
                  <span className="text-xs text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full font-semibold border border-purple-100">
                    {currentFolderFiles.length} {currentFolderFiles.length === 1 ? 'PDF' : 'PDFs'}
                  </span>
                </div>

                {isAdmin && (
                  <button
                    onClick={() => onUploadForSubject?.(subject, selectedFolderId)}
                    className="text-xs font-bold text-purple-700 hover:text-purple-900 flex items-center space-x-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Upload to this Category</span>
                  </button>
                )}
              </div>

              {/* Files List */}
              {currentFolderFiles.length === 0 ? (
                <div className="py-12 px-4 text-center space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center mx-auto">
                    <FolderOpen className="w-6 h-6 stroke-[1.5]" />
                  </div>
                  <h4 className="text-xs sm:text-sm font-bold text-slate-700">
                    No documents uploaded yet in {selectedCategoryObj?.name}
                  </h4>
                  <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                    This folder structure is pre-configured and ready. Notes and study materials uploaded for{' '}
                    <strong className="text-slate-600">{subject.subjectCode}</strong> will automatically appear here.
                  </p>
                  {divisionDriveLink && (
                    <div className="pt-2">
                      <a
                        href={divisionDriveLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 text-xs font-bold border border-blue-200 transition-colors"
                      >
                        <FolderOpen className="w-3.5 h-3.5 text-blue-600" />
                        <span>Open Shared Semester Google Drive</span>
                        <ExternalLink className="w-3 h-3 ml-0.5" />
                      </a>
                    </div>
                  )}
                  {isAdmin && (
                    <button
                      onClick={() => onUploadForSubject?.(subject, selectedFolderId)}
                      className="px-3.5 py-1.5 rounded-xl bg-purple-50 text-purple-700 hover:bg-purple-100 text-xs font-bold border border-purple-200 transition-colors"
                    >
                      + Upload First PDF
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-2.5">
                  {currentFolderFiles.map((file) => (
                    <div
                      key={file._id}
                      className="p-3.5 rounded-2xl bg-purple-50/40 hover:bg-purple-50/80 border border-purple-100 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex items-start space-x-3 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <FileText className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <h5 className="text-xs sm:text-sm font-bold text-slate-800 truncate">
                            {file.title}
                          </h5>
                          <p className="text-[11px] text-slate-500 truncate mt-0.5">
                            {file.originalFilename} • {formatFileSize(file.fileSize)} • Official Autonomous Document
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2 self-end sm:self-auto flex-shrink-0">
                        <button
                          onClick={() => handleOpenPdf(file._id, file.title)}
                          className="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold flex items-center space-x-1 shadow-sm transition-colors"
                          title="View PDF inline"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View</span>
                        </button>
                        <button
                          onClick={() => handleDownloadPdf(file._id, file.title)}
                          className="px-3 py-1.5 rounded-xl bg-white hover:bg-purple-50 text-purple-700 border border-purple-200 text-xs font-bold flex items-center space-x-1 transition-colors"
                          title="Download PDF"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Download</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Folder Footer Info */}
            <div className="mt-4 pt-3 border-t border-purple-50 flex items-center justify-between text-[11px] text-slate-400">
              <span>Department: AIML • Canara Engineering College</span>
              <span>All uploads verified by Academic Coordinator</span>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
