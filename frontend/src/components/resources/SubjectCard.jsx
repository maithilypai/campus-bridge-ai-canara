import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  BookOpen,
  FileText,
  HelpCircle,
  Code2,
  Bookmark,
  ChevronRight,
  Plus,
  Eye,
  Download,
  CheckCircle2,
  Sparkles,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { getResourceViewUrl, getResourceDownloadUrl } from '../../services/api';

export default function SubjectCard({
  resource,
  uploadedResources = [],
  isAdmin = false,
  onUploadForSubject
}) {
  const { bookmarks, toggleBookmark, setPreviewResource, showToast } = useApp();
  const [activeTab, setActiveTab] = useState('notes'); // 'notes' | 'pyqs' | 'all'

  const isBookmarked = bookmarks.includes(resource.id);

  // Filter backend uploaded files for this specific subject
  const subjectFiles = (uploadedResources || []).filter(
    (r) => r.subjectCode?.toUpperCase() === resource.subjectCode?.toUpperCase()
  );

  const notesFiles = subjectFiles.filter((r) => r.category === 'notes');
  const qbFiles = subjectFiles.filter((r) => r.category === 'question-papers');
  const syllabusFiles = subjectFiles.filter((r) => r.category === 'syllabus');
  const labFiles = subjectFiles.filter((r) => r.category === 'lab-manuals');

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

  const openCurriculumModal = (e) => {
    e.stopPropagation();
    setPreviewResource(resource);
  };

  return (
    <div className="rounded-3xl bg-white p-6 shadow-soft hover:shadow-soft-hover border border-purple-100/90 transition-all duration-300 flex flex-col justify-between group">
      <div className="space-y-4">
        {/* Top Header: Subject Code, Category & Bookmark Button */}
        <div className="flex items-start justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-extrabold px-2.5 py-1 rounded-xl bg-purple-600 text-white shadow-sm shadow-purple-600/20">
              {resource.subjectCode}
            </span>
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200">
              {resource.category}
            </span>
            <span className="text-[11px] font-semibold text-slate-500">
              {resource.credits} Credits
            </span>
          </div>

          <button
            onClick={() => toggleBookmark(resource.id)}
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
        ) : (
          <div className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-500 flex items-center justify-between">
            <span>Syllabus modules available</span>
            <span className="text-[10px] text-slate-400">PDFs pending faculty upload</span>
          </div>
        )}

        {/* Subject Materials Tab Selector (Notes vs Question Bank) */}
        {totalFiles > 0 && (
          <div className="flex rounded-xl bg-purple-50/60 p-1 border border-purple-100 text-xs font-bold">
            <button
              onClick={() => setActiveTab('notes')}
              className={`flex-1 py-1.5 rounded-lg transition-all flex items-center justify-center space-x-1.5 ${
                activeTab === 'notes'
                  ? 'bg-white text-purple-900 shadow-xs'
                  : 'text-slate-500 hover:text-purple-700'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 text-purple-600" />
              <span>Notes ({notesFiles.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('pyqs')}
              className={`flex-1 py-1.5 rounded-lg transition-all flex items-center justify-center space-x-1.5 ${
                activeTab === 'pyqs'
                  ? 'bg-white text-purple-900 shadow-xs'
                  : 'text-slate-500 hover:text-purple-700'
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5 text-fuchsia-600" />
              <span>Question Bank ({qbFiles.length})</span>
            </button>
          </div>
        )}

        {/* Material PDF List Container */}
        <div className="space-y-2">
          {activeTab === 'notes' && notesFiles.length > 0 && (
            <div className="space-y-2">
              {notesFiles.map((pdf) => (
                <div
                  key={pdf._id}
                  className="p-3 rounded-2xl bg-purple-50/40 hover:bg-purple-50/80 border border-purple-100/80 transition-all flex items-center justify-between gap-2"
                >
                  <div className="flex items-center space-x-2.5 min-w-0">
                    <div className="w-7 h-7 rounded-lg bg-purple-100 text-purple-700 flex items-center justify-center font-bold text-[10px] flex-shrink-0">
                      PDF
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-800 truncate" title={pdf.title}>
                        {pdf.title}
                      </p>
                      <span className="text-[10px] text-slate-400">
                        {(pdf.fileSize / 1024 / 1024).toFixed(2)} MB • Notes
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-1.5 flex-shrink-0">
                    <button
                      onClick={(e) => handleOpenPdf(e, pdf._id, pdf.title)}
                      className="px-2.5 py-1 rounded-lg bg-purple-100 hover:bg-purple-200 text-purple-800 font-bold text-[11px] flex items-center space-x-1 transition-colors"
                      title="View PDF online"
                    >
                      <Eye className="w-3 h-3" />
                      <span>View</span>
                    </button>
                    <button
                      onClick={(e) => handleDownloadPdf(e, pdf._id, pdf.title)}
                      className="p-1 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-bold text-[11px] transition-colors shadow-xs"
                      title="Download PDF"
                    >
                      <Download className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'pyqs' && qbFiles.length > 0 && (
            <div className="space-y-2">
              {qbFiles.map((pdf) => (
                <div
                  key={pdf._id}
                  className="p-3 rounded-2xl bg-fuchsia-50/40 hover:bg-fuchsia-50/80 border border-fuchsia-100/80 transition-all flex items-center justify-between gap-2"
                >
                  <div className="flex items-center space-x-2.5 min-w-0">
                    <div className="w-7 h-7 rounded-lg bg-fuchsia-100 text-fuchsia-700 flex items-center justify-center font-bold text-[10px] flex-shrink-0">
                      QB
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-800 truncate" title={pdf.title}>
                        {pdf.title}
                      </p>
                      <span className="text-[10px] text-slate-400">
                        {(pdf.fileSize / 1024 / 1024).toFixed(2)} MB • Question Bank
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-1.5 flex-shrink-0">
                    <button
                      onClick={(e) => handleOpenPdf(e, pdf._id, pdf.title)}
                      className="px-2.5 py-1 rounded-lg bg-fuchsia-100 hover:bg-fuchsia-200 text-fuchsia-800 font-bold text-[11px] flex items-center space-x-1 transition-colors"
                      title="View PDF online"
                    >
                      <Eye className="w-3 h-3" />
                      <span>View</span>
                    </button>
                    <button
                      onClick={(e) => handleDownloadPdf(e, pdf._id, pdf.title)}
                      className="p-1 rounded-lg bg-fuchsia-600 hover:bg-fuchsia-700 text-white font-bold text-[11px] transition-colors shadow-xs"
                      title="Download PDF"
                    >
                      <Download className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {totalFiles === 0 && (
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                onClick={openCurriculumModal}
                className="p-2.5 rounded-xl bg-purple-50/50 hover:bg-purple-100/70 border border-purple-100 text-left transition-colors flex items-center space-x-2"
              >
                <BookOpen className="w-4 h-4 text-purple-600 flex-shrink-0" />
                <div className="truncate">
                  <span className="text-[11px] font-bold text-slate-800 block truncate">Syllabus</span>
                  <span className="text-[10px] text-purple-700 font-semibold truncate block">5 Modules</span>
                </div>
              </button>

              <button
                onClick={openCurriculumModal}
                className="p-2.5 rounded-xl bg-indigo-50/50 hover:bg-indigo-100/70 border border-indigo-100 text-left transition-colors flex items-center space-x-2"
              >
                <HelpCircle className="w-4 h-4 text-indigo-600 flex-shrink-0" />
                <div className="truncate">
                  <span className="text-[11px] font-bold text-slate-800 block truncate">Exam Papers</span>
                  <span className="text-[10px] text-indigo-700 font-semibold truncate block">Outline</span>
                </div>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Card Footer: Metadata & Action Buttons */}
      <div className="mt-5 pt-3 border-t border-purple-50 flex items-center justify-between">
        <span className="text-[11px] font-medium text-slate-400">
          Semester {resource.semester} • Autonomous
        </span>

        <div className="flex items-center space-x-2">
          {isAdmin && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onUploadForSubject?.(resource);
              }}
              className="px-2.5 py-1.5 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 font-bold text-xs flex items-center space-x-1 transition-colors"
              title="Upload official autonomous PDF for this subject"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Upload PDF</span>
            </button>
          )}

          <button
            onClick={openCurriculumModal}
            className="px-3.5 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center space-x-1.5 transition-colors shadow-sm"
          >
            <span>All Modules</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
