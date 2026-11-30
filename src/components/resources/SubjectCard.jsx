import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  FolderOpen,
  BookOpen,
  FileText,
  HelpCircle,
  Code2,
  Bookmark,
  ChevronRight,
  Plus,
  Eye,
  Download,
  Sparkles,
  AlertTriangle,
  ExternalLink
} from 'lucide-react';
import { getResourceViewUrl, getResourceDownloadUrl } from '../../services/api';

export default function SubjectCard({
  resource,
  uploadedResources = [],
  isAdmin = false,
  onUploadForSubject,
  onOpenFolder,
  driveLink
}) {
  const { bookmarks, toggleBookmark, setPreviewResource, showToast } = useApp();
  const [activeTab, setActiveTab] = useState('notes'); // 'notes' | 'pyqs'

  const isBookmarked = bookmarks.includes(resource.id);

  // Filter backend uploaded files for this specific subject (matches clean subject code)
  const subjectFiles = (uploadedResources || []).filter((r) => {
    const fileCode = (r.subjectCode || '').toUpperCase().trim();
    if (!fileCode) return false;

    // Strict subject isolation for Semester 5
    if (resource.id === 's5-toc' || resource.id === 'res-s502-toc') {
      return (r.subjectName || '').toLowerCase().includes('theory of computation');
    }
    if (
      resource.id === 's5-cn' ||
      resource.id === 's5-502-cn' ||
      resource.id === 'res-s502' ||
      resource.id === 's5-502'
    ) {
      return fileCode === 'BCS502' || fileCode.includes('BCS 3 302') || fileCode.includes('BCS3302');
    }
    if (
      resource.id === 's5-557' ||
      resource.id === 's5-rm' ||
      resource.id === 's5-brmk557' ||
      resource.id === 'res-s557'
    ) {
      return fileCode.includes('BRMK557') || fileCode.includes('BRM557');
    }

    const targetCode = resource.subjectCode ? resource.subjectCode.toUpperCase() : '';
    const cleanCodes = targetCode
      .replace(/\(PENDING.*?\)/gi, '')
      .split(/[\/\–\-]/)
      .map((c) => c.trim())
      .filter((c) => c.length >= 3 && !['PENDING', 'VERIFICATION', 'CODE', 'CONFLICT'].includes(c));

    return cleanCodes.some((code) => fileCode.includes(code) || code.includes(fileCode));
  });

  const notesFiles = subjectFiles.filter((r) => r.category === 'notes');
  const qbFiles = subjectFiles.filter((r) => r.category === 'question-papers');
  const totalFiles = subjectFiles.length;

  const handleOpenPdf = (e, fileId, title) => {
    e.stopPropagation();
    window.open(getResourceViewUrl(fileId), '_blank', 'noopener,noreferrer');
    showToast('Viewing PDF', `Opening ${title} in a new tab`, 'purple');
  };

  const handleDownloadPdf = (e, fileId, title) => {
    e.stopPropagation();
    window.location.href = getResourceDownloadUrl(fileId);
    showToast('Downloading PDF', `Downloading ${title}`, 'purple');
  };

  const handleCardClick = () => {
    if (onOpenFolder) {
      onOpenFolder(resource);
    } else {
      setPreviewResource(resource);
    }
  };

  return (
    <div
      onClick={handleCardClick}
      className="rounded-3xl bg-white p-5 sm:p-6 shadow-soft hover:shadow-soft-hover border border-purple-100 hover:border-purple-300 transition-all duration-300 flex flex-col justify-between group cursor-pointer"
    >
      <div className="space-y-3.5">
        {/* Top Header: Subject Code, Category & Bookmark Button */}
        <div className="flex items-start justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-extrabold px-2.5 py-1 rounded-xl bg-purple-700 text-white shadow-sm shadow-purple-900/20">
              {resource.subjectCode}
            </span>
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200">
              {resource.category || 'Core'}
            </span>
            <span className="text-[11px] font-semibold text-slate-500">
              {resource.credits} Credits
            </span>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleBookmark(resource.id);
            }}
            className={`p-2 rounded-xl transition-colors ${
              isBookmarked
                ? 'text-purple-600 bg-purple-50 hover:bg-purple-100'
                : 'text-slate-400 hover:text-purple-600 hover:bg-purple-50'
            }`}
            title={isBookmarked ? 'Remove bookmark' : 'Bookmark subject'}
          >
            <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Subject Title */}
        <div>
          <h3 className="text-base font-extrabold text-slate-900 group-hover:text-purple-700 transition-colors leading-snug">
            {resource.subjectName}
          </h3>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed line-clamp-2">
            {resource.description}
          </p>
        </div>

        {/* Conflict Note Indicator */}
        {resource.conflictNote && (
          <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200/80 flex items-start space-x-2 text-[11px] text-amber-800">
            <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
            <span className="line-clamp-2">{resource.conflictNote}</span>
          </div>
        )}

        {/* Uploaded Materials Status Pill */}
        {totalFiles > 0 ? (
          <div className="flex items-center justify-between px-3 py-1.5 rounded-xl bg-purple-50/80 border border-purple-100 text-xs">
            <div className="flex items-center space-x-1.5 text-purple-900 font-bold">
              <Sparkles className="w-3.5 h-3.5 text-purple-600" />
              <span>{totalFiles} Published Autonomous PDFs</span>
            </div>
            <div className="flex items-center space-x-2 text-[11px] font-semibold text-purple-700">
              {notesFiles.length > 0 && <span>{notesFiles.length} Notes</span>}
              {notesFiles.length > 0 && qbFiles.length > 0 && <span>•</span>}
              {qbFiles.length > 0 && <span>{qbFiles.length} QB</span>}
            </div>
          </div>
        ) : driveLink ? (
          <div className="flex items-center justify-between px-3 py-1.5 rounded-xl bg-blue-50/80 border border-blue-200 text-xs text-blue-900">
            <span className="flex items-center space-x-1.5 font-bold">
              <FolderOpen className="w-3.5 h-3.5 text-blue-600" />
              <span>Drive Resources</span>
            </span>
            <a
              href={driveLink}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="text-[11px] font-bold text-blue-700 hover:text-blue-900 flex items-center space-x-1 hover:underline"
            >
              <span>Shared Drive</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        ) : (
          <div className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-500 flex items-center justify-between">
            <span className="flex items-center space-x-1.5">
              <FolderOpen className="w-3.5 h-3.5 text-slate-400" />
              <span>14 Subject Folders Ready</span>
            </span>
            <span className="text-[10px] text-purple-600 font-medium">Ready for upload</span>
          </div>
        )}

        {/* Material PDF Quick List if available */}
        {totalFiles > 0 && (
          <div className="space-y-1.5">
            {subjectFiles.slice(0, 2).map((pdf) => (
              <div
                key={pdf._id}
                onClick={(e) => e.stopPropagation()}
                className="p-2.5 rounded-xl bg-purple-50/40 hover:bg-purple-50/80 border border-purple-100/80 transition-all flex items-center justify-between gap-2"
              >
                <div className="flex items-center space-x-2 min-w-0">
                  <div className="w-6 h-6 rounded-md bg-purple-100 text-purple-700 flex items-center justify-center font-bold text-[9px] flex-shrink-0">
                    PDF
                  </div>
                  <p className="text-xs font-bold text-slate-800 truncate" title={pdf.title}>
                    {pdf.title}
                  </p>
                </div>

                <div className="flex items-center space-x-1 flex-shrink-0">
                  <button
                    onClick={(e) => handleOpenPdf(e, pdf._id, pdf.title)}
                    className="px-2 py-0.5 rounded-md bg-purple-100 hover:bg-purple-200 text-purple-800 font-bold text-[10px] flex items-center space-x-1"
                    title="View PDF online"
                  >
                    <Eye className="w-3 h-3" />
                    <span>View</span>
                  </button>
                  <button
                    onClick={(e) => handleDownloadPdf(e, pdf._id, pdf.title)}
                    className="p-1 rounded-md bg-purple-600 hover:bg-purple-700 text-white font-bold text-[10px]"
                    title="Download PDF"
                  >
                    <Download className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Card Footer: Folder Action Button */}
      <div className="mt-4 pt-3 border-t border-purple-50 flex items-center justify-between">
        <span className="text-[11px] font-medium text-slate-400">
          {resource.cycleOrSem || `Semester ${resource.semester}`}
        </span>

        <div className="flex items-center space-x-2">
          {isAdmin && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onUploadForSubject?.(resource);
              }}
              className="px-2.5 py-1.5 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 font-bold text-xs flex items-center space-x-1 transition-colors"
              title="Upload PDF for this subject"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Upload</span>
            </button>
          )}

          <button
            onClick={(e) => {
              e.stopPropagation();
              handleCardClick();
            }}
            className="px-3.5 py-1.5 rounded-xl bg-purple-700 hover:bg-purple-800 text-white font-bold text-xs flex items-center space-x-1.5 shadow-sm transition-all"
          >
            <FolderOpen className="w-3.5 h-3.5" />
            <span>Open Folder</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
