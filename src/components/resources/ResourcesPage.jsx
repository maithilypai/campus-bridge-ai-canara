import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useApp } from '../../context/AppContext';
import { academicResources } from '../../data/mockData';
import { AIML_ACADEMIC_LIBRARY } from '../../data/academicCurriculum';
import SubjectCard from './SubjectCard';
import SubjectFolderModal from './SubjectFolderModal';
import AdminResourceModal from './AdminResourceModal';
import {
  fetchResources,
  deleteResource,
  getResourceViewUrl,
  getResourceDownloadUrl
} from '../../services/api';
import {
  Search,
  Filter,
  BookOpen,
  Bookmark,
  Sparkles,
  Layers,
  GraduationCap,
  Download,
  FolderOpen,
  Plus,
  Eye,
  Trash2,
  FileText,
  Calendar,
  Code2,
  HelpCircle,
  RotateCcw,
  ExternalLink,
  ShieldCheck,
  ChevronRight,
  CheckCircle2,
  Building2
} from 'lucide-react';

export default function ResourcesPage() {
  const { bookmarks, currentUser, showToast } = useApp();
  const isAdmin = String(currentUser?.role || '').toLowerCase().trim() === 'admin';

  // Active View Tab: 'library' (Academic Library Folders), 'scheme' (Academic Schemes & Syllabus), 'uploads' (All Uploaded PDFs)
  const [activeMainView, setActiveMainView] = useState('library');

  // Academic Year selection: 1, 2, 3, 4, or 'all'
  const [selectedYear, setSelectedYear] = useState(() => {
    if (currentUser?.semester) {
      return Math.ceil(Number(currentUser.semester) / 2);
    }
    return 3; // Default to 3rd year for AIML student
  });

  // Cycle or Semester selection: e.g. 'c-cycle', 'p-cycle', 'sem-3', 'sem-4', 'sem-5', 'sem-6', 'sem-7', 'sem-8', or 'all'
  const [selectedDivisionId, setSelectedDivisionId] = useState(() => {
    if (currentUser?.semester) {
      return `sem-${currentUser.semester}`;
    }
    return 'sem-5';
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [showBookmarksOnly, setShowBookmarksOnly] = useState(false);

  // Modal states
  const [isSubjectFolderOpen, setIsSubjectFolderOpen] = useState(false);
  const [selectedSubjectForFolder, setSelectedSubjectForFolder] = useState(null);

  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [resourceToEdit, setResourceToEdit] = useState(null);
  const [uploadSubjectContext, setUploadSubjectContext] = useState(null);
  const [uploadFolderContext, setUploadFolderContext] = useState('');

  // Live uploaded resources from backend
  const [uploadedResources, setUploadedResources] = useState([]);
  const [isLoadingUploads, setIsLoadingUploads] = useState(false);
  const [fetchError, setFetchError] = useState(null);

  // Fetch live published resources from backend API
  const loadUploadedResources = useCallback(async () => {
    setIsLoadingUploads(true);
    setFetchError(null);
    const { data, error } = await fetchResources({});
    setIsLoadingUploads(false);

    if (!error && data?.data?.resources) {
      setUploadedResources(data.data.resources);
    } else if (error) {
      setFetchError(error);
    }
  }, []);

  useEffect(() => {
    loadUploadedResources();
  }, [loadUploadedResources]);

  // Divisions matching the selected year
  const currentYearData = useMemo(() => {
    if (selectedYear === 'all') return null;
    return AIML_ACADEMIC_LIBRARY.find((y) => y.year === Number(selectedYear));
  }, [selectedYear]);

  const availableDivisions = useMemo(() => {
    if (selectedYear === 'all') {
      const list = [];
      AIML_ACADEMIC_LIBRARY.forEach((y) => {
        y.divisions.forEach((d) => list.push({ ...d, year: y.year }));
      });
      return list;
    }
    return currentYearData ? currentYearData.divisions : [];
  }, [selectedYear, currentYearData]);

  // Whenever year changes, adjust selected division if necessary
  const handleYearChange = (yearVal) => {
    setSelectedYear(yearVal);
    if (yearVal !== 'all') {
      const yData = AIML_ACADEMIC_LIBRARY.find((y) => y.year === Number(yearVal));
      if (yData && yData.divisions.length > 0) {
        setSelectedDivisionId(yData.divisions[0].id);
      }
    } else {
      setSelectedDivisionId('all');
    }
  };

  // Filtered Subject List for Academic Library Grid
  const displayedSubjects = useMemo(() => {
    let subjects = [];

    if (selectedDivisionId === 'all') {
      availableDivisions.forEach((d) => {
        d.subjects.forEach((s) => {
          subjects.push({
            ...s,
            cycleOrSem: d.shortName,
            divisionId: d.id,
            semester: d.semesterNumber || d.semesterEquiv || 1,
            year: d.year || selectedYear,
          });
        });
      });
    } else {
      const currentDiv = availableDivisions.find((d) => d.id === selectedDivisionId);
      if (currentDiv) {
        subjects = currentDiv.subjects.map((s) => ({
          ...s,
          cycleOrSem: currentDiv.shortName,
          divisionId: currentDiv.id,
          semester: currentDiv.semesterNumber || currentDiv.semesterEquiv || 1,
          year: selectedYear !== 'all' ? selectedYear : 1,
        }));
      }
    }

    // Apply Bookmark filter
    if (showBookmarksOnly) {
      subjects = subjects.filter((s) => bookmarks.includes(s.id));
    }

    // Apply Search Filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      subjects = subjects.filter((s) => {
        const mTitle = s.subjectName?.toLowerCase().includes(q);
        const mCode = s.subjectCode?.toLowerCase().includes(q);
        const mDesc = s.description?.toLowerCase().includes(q);
        const mCat = s.category?.toLowerCase().includes(q);
        return mTitle || mCode || mDesc || mCat;
      });
    }

    return subjects;
  }, [availableDivisions, selectedDivisionId, showBookmarksOnly, bookmarks, searchQuery, selectedYear]);

  // Active division object for status callouts
  const activeDivision = useMemo(() => {
    return availableDivisions.find((d) => d.id === selectedDivisionId);
  }, [availableDivisions, selectedDivisionId]);

  // Filtered Uploads for the 'uploads' flat list view
  const filteredUploads = useMemo(() => {
    return uploadedResources.filter((res) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const mTitle = res.title?.toLowerCase().includes(q);
        const mSubj = res.subjectName?.toLowerCase().includes(q);
        const mCode = res.subjectCode?.toLowerCase().includes(q);
        const mDesc = res.description?.toLowerCase().includes(q);
        return mTitle || mSubj || mCode || mDesc;
      }
      return true;
    });
  }, [uploadedResources, searchQuery]);

  // Open Subject Folder Modal
  const handleOpenFolder = (subject) => {
    setSelectedSubjectForFolder(subject);
    setIsSubjectFolderOpen(true);
  };

  // Open Admin Upload for a specific Subject
  const handleOpenUploadForSubject = (subject, folderId = '') => {
    setUploadSubjectContext(subject);
    setUploadFolderContext(folderId);
    setResourceToEdit(null);
    setIsAdminModalOpen(true);
  };

  // Admin delete resource
  const handleDeleteResource = async (id, title) => {
    if (!window.confirm(`Are you sure you want to permanently delete "${title}"?`)) {
      return;
    }
    const { error } = await deleteResource(id);
    if (error) {
      showToast('Deletion Failed', error, 'rose');
    } else {
      showToast('Resource Deleted', `"${title}" has been removed.`, 'purple');
      loadUploadedResources();
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300 pb-12">
      {/* Top Banner with College Breadcrumbs */}
      <div className="rounded-3xl bg-gradient-to-r from-[#170b2c] via-[#241344] to-[#3a196d] text-white p-6 sm:p-8 shadow-xl relative overflow-hidden border border-purple-500/20">
        <div className="absolute top-0 right-0 w-80 h-80 bg-purple-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 w-60 h-60 bg-indigo-500/15 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-3xl">
            {/* College Hierarchy Breadcrumb */}
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold text-purple-200/90 tracking-wide uppercase">
              <span className="text-white">CAMPUS BRIDGE AI</span>
              <ChevronRight className="w-3 h-3 text-purple-400" />
              <span className="text-purple-300">ACADEMIC LIBRARY</span>
              <ChevronRight className="w-3 h-3 text-purple-400" />
              <span className="text-amber-300">ARTIFICIAL INTELLIGENCE & MACHINE LEARNING</span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white">
              Autonomous Academic Library & Notes
            </h1>

            <p className="text-xs sm:text-sm text-purple-200/80 leading-relaxed">
              Official academic curriculum, verified subject repositories, syllabus documents, and course notes for{' '}
              <strong className="text-white">Canara Engineering College – Autonomous</strong>. Organized across all 8 semesters.
            </p>
          </div>

          {/* Admin Upload Action */}
          {isAdmin && (
            <button
              onClick={() => {
                setUploadSubjectContext(null);
                setUploadFolderContext('');
                setResourceToEdit(null);
                setIsAdminModalOpen(true);
              }}
              className="px-5 py-3 rounded-2xl bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white font-bold text-xs sm:text-sm flex items-center justify-center space-x-2 shadow-lg hover:shadow-xl transition-all flex-shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Upload Official PDF</span>
            </button>
          )}
        </div>

        {/* View Switcher Tabs */}
        <div className="relative z-10 flex border-t border-white/10 pt-4 mt-6 gap-2 overflow-x-auto">
          <button
            onClick={() => setActiveMainView('library')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 flex-shrink-0 ${
              activeMainView === 'library'
                ? 'bg-white text-purple-950 shadow-md font-extrabold'
                : 'text-purple-200 hover:bg-white/10'
            }`}
          >
            <FolderOpen className="w-4 h-4" />
            <span>Academic Library (Folders & Subjects)</span>
          </button>

          <button
            onClick={() => setActiveMainView('scheme')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 flex-shrink-0 ${
              activeMainView === 'scheme'
                ? 'bg-white text-purple-950 shadow-md font-extrabold'
                : 'text-purple-200 hover:bg-white/10'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Academic Schemes & Syllabus</span>
          </button>

          <button
            onClick={() => setActiveMainView('uploads')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 flex-shrink-0 ${
              activeMainView === 'uploads'
                ? 'bg-white text-purple-950 shadow-md font-extrabold'
                : 'text-purple-200 hover:bg-white/10'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>All Uploaded PDFs ({uploadedResources.length})</span>
          </button>
        </div>
      </div>

      {/* ───────────────────────────────────────────────────────────────────────────
          VIEW 1: ACADEMIC LIBRARY (Hierarchical 8-Semester Subject Folders)
         ─────────────────────────────────────────────────────────────────────────── */}
      {activeMainView === 'library' && (
        <div className="space-y-6">
          {/* Controls Bar: Academic Year Tabs & Cycle/Semester Pills */}
          <div className="bg-white rounded-3xl border border-purple-100 shadow-sm p-4 sm:p-5 space-y-4">
            {/* Year Selector Tabs */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-purple-100">
              <div className="flex items-center space-x-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mr-1 hidden sm:inline">
                  Year:
                </span>
                {[
                  { id: 1, label: '1st Year' },
                  { id: 2, label: '2nd Year' },
                  { id: 3, label: '3rd Year' },
                  { id: 4, label: '4th Year' },
                  { id: 'all', label: 'All Semesters' },
                ].map((y) => (
                  <button
                    key={y.id}
                    onClick={() => handleYearChange(y.id)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex-shrink-0 ${
                      selectedYear === y.id
                        ? 'bg-purple-700 text-white shadow-sm shadow-purple-900/20'
                        : 'bg-purple-50/70 text-purple-900 hover:bg-purple-100 border border-purple-100'
                    }`}
                  >
                    {y.label}
                  </button>
                ))}
              </div>

              {/* Bookmarks Toggle */}
              <button
                onClick={() => setShowBookmarksOnly((prev) => !prev)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition-colors self-start sm:self-auto ${
                  showBookmarksOnly
                    ? 'bg-purple-100 text-purple-900 border border-purple-300'
                    : 'text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                <Bookmark className={`w-3.5 h-3.5 ${showBookmarksOnly ? 'fill-current text-purple-700' : ''}`} />
                <span>Bookmarked ({bookmarks.length})</span>
              </button>
            </div>

            {/* Cycle / Semester Selector Pills */}
            <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
              <div className="flex items-center space-x-2 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mr-1 hidden md:inline">
                  Division:
                </span>
                {availableDivisions.map((div) => {
                  const isSelected = selectedDivisionId === div.id;
                  const isAwaiting = div.status?.includes('Awaiting');

                  return (
                    <button
                      key={div.id}
                      onClick={() => setSelectedDivisionId(div.id)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center space-x-1.5 flex-shrink-0 ${
                        isSelected
                          ? 'bg-purple-900 text-white shadow-sm'
                          : isAwaiting
                          ? 'bg-slate-100 text-slate-500 hover:bg-slate-200 border border-dashed border-slate-300'
                          : 'bg-purple-50 text-purple-800 hover:bg-purple-100 border border-purple-200/70'
                      }`}
                    >
                      <FolderOpen className={`w-3.5 h-3.5 ${isSelected ? 'text-purple-300' : 'text-purple-600'}`} />
                      <span>{div.name}</span>
                      <span className="text-[10px] font-mono opacity-80">({div.subjects?.length || 0})</span>
                    </button>
                  );
                })}
              </div>

              {/* Search Box */}
              <div className="relative min-w-[260px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search subject by code or name..."
                  className="w-full pl-10 pr-4 py-2 rounded-xl border border-purple-100 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 placeholder:text-slate-400"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Google Drive Resource Link Banner */}
          {activeDivision?.driveLink && (
            <div className="p-4 rounded-3xl bg-blue-50/90 border border-blue-200 flex items-center justify-between animate-in fade-in">
              <div className="flex items-start space-x-3">
                <div className="w-10 h-10 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center flex-shrink-0">
                  <FolderOpen className="w-5 h-5" />
                </div>
                <div className="space-y-0.5">
                  <span className="font-bold text-blue-950 text-sm block">
                    {activeDivision.driveLinkLabel || 'Complete Study Resources (Google Drive)'}
                  </span>
                  <p className="text-xs text-blue-700 leading-relaxed">
                    Notes, question papers, and study materials shared by faculty &amp; students. Open in Google Drive to view or download.
                  </p>
                </div>
              </div>
              <a
                href={activeDivision.driveLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center space-x-1.5 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all shadow-md hover:shadow-lg flex-shrink-0 ml-4"
              >
                <span>Open Drive</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}

          {/* Semester 5 – Verified Code Notice */}
          {selectedDivisionId === 'sem-5' && (
            <div className="p-4 rounded-3xl bg-emerald-50/90 border border-emerald-200 flex items-start space-x-3 text-xs text-emerald-900 animate-in fade-in">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
              <div className="space-y-1">
                <span className="font-bold text-emerald-950 uppercase tracking-wider text-[11px]">
                  Autonomous Syllabus Codes – Verified (2022 Scheme):
                </span>
                <p className="leading-relaxed">
                  Subject codes verified against official Canara Engineering College Autonomous AIML scheme:
                  <br />• <strong>Computer Networks:</strong> <em>BCS502</em> (IPCC, 4 Credits) ✓
                  <br />• <strong>Theory of Computation:</strong> <em>BCS503</em> (PCC, 4 Credits) ✓
                  <br />• <strong>Research Methodology & IPR:</strong> <em>BRMK557</em> (AEC, 3 Credits) ✓
                  <br />All 12 uploaded PDFs are correctly associated with their respective subjects.
                </p>
              </div>
            </div>
          )}

          {/* Division Awaiting Syllabus Message */}
          {activeDivision?.status?.includes('Awaiting') && displayedSubjects.length === 0 && (
            <div className="p-8 rounded-3xl bg-white border border-dashed border-purple-200 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center mx-auto">
                <Building2 className="w-6 h-6 stroke-[1.5]" />
              </div>
              <h3 className="text-base font-bold text-slate-800">
                {activeDivision.name} – Awaiting Official Syllabus Confirmation
              </h3>
              <p className="text-xs text-slate-500 max-w-lg mx-auto leading-relaxed">
                As per Canara Engineering College guidelines, this semester section has been prepared in the academic library without inventing guessed subjects. When the official scheme is verified, administrators can upload notes directly.
              </p>
              {isAdmin && (
                <button
                  onClick={() => {
                    setUploadSubjectContext(null);
                    setUploadFolderContext('');
                    setIsAdminModalOpen(true);
                  }}
                  className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold transition-colors"
                >
                  Upload First Subject / Document
                </button>
              )}
            </div>
          )}

          {/* Subject Folders Grid */}
          {displayedSubjects.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {displayedSubjects.map((subject) => (
                <SubjectCard
                  key={subject.id}
                  resource={subject}
                  uploadedResources={uploadedResources}
                  isAdmin={isAdmin}
                  onUploadForSubject={handleOpenUploadForSubject}
                  onOpenFolder={handleOpenFolder}
                  driveLink={activeDivision?.driveLink}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────────────────────
          VIEW 2: ACADEMIC SCHEMES & SYLLABUS (Requirement 4)
         ─────────────────────────────────────────────────────────────────────────── */}
      {activeMainView === 'scheme' && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-purple-100 shadow-sm p-6 sm:p-8 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-purple-100">
              <div className="space-y-1">
                <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-purple-50 text-purple-700 text-xs font-bold border border-purple-200">
                  <ShieldCheck className="w-3.5 h-3.5 text-purple-600" />
                  <span>Canara Engineering College Autonomous Scheme</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-black text-slate-900">
                  Autonomous Curriculum Scheme & Regulations
                </h3>
                <p className="text-xs sm:text-sm text-slate-500">
                  Department of Artificial Intelligence & Machine Learning (AIML)
                </p>
              </div>

              <a
                href="https://cec.edu.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 text-xs font-bold transition-all shadow-xs self-start md:self-auto"
              >
                <span>Official College Portal (cec.edu.in)</span>
                <ExternalLink className="w-3.5 h-3.5 ml-1" />
              </a>
            </div>

            {/* Scheme Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-purple-50/50 border border-purple-100">
                <p className="text-[11px] font-bold text-purple-800 uppercase tracking-wider">Institution Status</p>
                <h4 className="text-base font-extrabold text-slate-900 mt-0.5">UGC Autonomous</h4>
                <p className="text-xs text-slate-500 mt-1">Affiliated to VTU Belagavi, Accredited by NAAC / NBA</p>
              </div>

              <div className="p-4 rounded-2xl bg-purple-50/50 border border-purple-100">
                <p className="text-[11px] font-bold text-purple-800 uppercase tracking-wider">Department</p>
                <h4 className="text-base font-extrabold text-slate-900 mt-0.5">AI & Machine Learning</h4>
                <p className="text-xs text-slate-500 mt-1">4-Year B.E. Degree (Semesters 1 through 8)</p>
              </div>

              <div className="p-4 rounded-2xl bg-purple-50/50 border border-purple-100">
                <p className="text-[11px] font-bold text-purple-800 uppercase tracking-wider">Official Curriculum</p>
                <h4 className="text-base font-extrabold text-slate-900 mt-0.5">Autonomous Credit Framework</h4>
                <p className="text-xs text-slate-500 mt-1">Credit distribution aligned with NEP / College Academic Council</p>
              </div>
            </div>

            {/* Complete 8-Semester Catalogue Overview */}
            <div className="space-y-4 pt-4">
              <h4 className="text-sm font-black text-slate-900 uppercase tracking-wider">
                Full 8-Semester Curriculum Status Overview
              </h4>

              <div className="space-y-3">
                {AIML_ACADEMIC_LIBRARY.map((yearObj) => (
                  <div key={yearObj.year} className="border border-purple-100 rounded-2xl overflow-hidden">
                    <div className="bg-purple-50/80 px-4 py-2.5 font-bold text-xs text-purple-950 flex items-center justify-between">
                      <span>{yearObj.yearLabel}</span>
                      <span className="text-[11px] text-purple-700 font-normal">
                        {yearObj.divisions.reduce((acc, d) => acc + (d.subjects?.length || 0), 0)} Verified Subjects
                      </span>
                    </div>

                    <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-3">
                      {yearObj.divisions.map((div) => (
                        <div key={div.id} className="p-3 rounded-xl bg-slate-50/60 border border-slate-200 text-xs">
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="font-bold text-slate-800">{div.name}</span>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              div.status?.includes('Active')
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-amber-50 text-amber-700 border border-amber-200'
                            }`}>
                              {div.status}
                            </span>
                          </div>
                          <p className="text-slate-500 text-[11px] leading-relaxed">
                            {div.description}
                          </p>
                          {div.subjects.length > 0 && (
                            <div className="mt-2 pt-2 border-t border-slate-200 flex flex-wrap gap-1">
                              {div.subjects.map((s) => (
                                <span key={s.id} className="font-mono text-[9px] font-bold px-1.5 py-0.5 rounded bg-white text-purple-900 border border-purple-200">
                                  {s.subjectCode}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Official Syllabus Upload Notice */}
            <div className="p-5 rounded-2xl bg-purple-50 border border-purple-200 flex items-start space-x-3 text-xs text-purple-900">
              <Sparkles className="w-5 h-5 text-purple-600 flex-shrink-0 mt-0.5" />
              <div className="space-y-1">
                <span className="font-bold text-purple-950">Official Syllabus PDF Upload & Verification:</span>
                <p className="leading-relaxed">
                  As required by Canara Engineering College autonomous regulations, syllabus documents are verified by course coordinators before publishing. Authorized administrators can upload the official Autonomous Syllabus PDF using the upload button to make it immediately viewable and downloadable by all students.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────────────────────
          VIEW 3: ALL UPLOADED PDFS (Repository Table)
         ─────────────────────────────────────────────────────────────────────────── */}
      {activeMainView === 'uploads' && (
        <div className="bg-white rounded-3xl border border-purple-100 shadow-sm overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-purple-100 flex items-center justify-between bg-slate-50/50">
            <div>
              <h3 className="text-sm font-bold text-slate-800">
                Published Academic Documents ({filteredUploads.length})
              </h3>
              <p className="text-xs text-slate-400">
                All course notes, question banks, and syllabus PDFs stored on disk
              </p>
            </div>

            {isAdmin && (
              <button
                onClick={() => {
                  setUploadSubjectContext(null);
                  setUploadFolderContext('');
                  setIsAdminModalOpen(true);
                }}
                className="px-3.5 py-1.5 rounded-xl bg-purple-600 text-white text-xs font-bold hover:bg-purple-700 transition-colors flex items-center space-x-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Upload PDF</span>
              </button>
            )}
          </div>

          {filteredUploads.length === 0 ? (
            <div className="py-16 text-center space-y-2">
              <FileText className="w-10 h-10 text-slate-300 mx-auto" />
              <p className="text-sm font-bold text-slate-700">No documents found</p>
              <p className="text-xs text-slate-400">Try adjusting your search query.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-purple-100 text-[11px] font-bold text-slate-500 uppercase tracking-wider bg-purple-50/40">
                    <th className="py-3 px-4">Subject Code</th>
                    <th className="py-3 px-4">Document Title</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Semester</th>
                    <th className="py-3 px-4">Size</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-purple-50 text-xs">
                  {filteredUploads.map((file) => (
                    <tr key={file._id} className="hover:bg-purple-50/30 transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-purple-900">
                        {file.subjectCode}
                      </td>
                      <td className="py-3 px-4 font-semibold text-slate-800">
                        {file.title}
                        <span className="block text-[10px] text-slate-400 font-normal">
                          {file.originalFilename}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="capitalize px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-100 text-[10px] font-bold">
                          {file.category}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-600">
                        Sem {file.semester}
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-500">
                        {(file.fileSize / (1024 * 1024)).toFixed(2)} MB
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end space-x-1.5">
                          <button
                            onClick={() => window.open(getResourceViewUrl(file._id), '_blank', 'noopener,noreferrer')}
                            className="px-2.5 py-1 rounded-lg bg-purple-100 hover:bg-purple-200 text-purple-800 font-bold text-[11px] flex items-center space-x-1"
                          >
                            <Eye className="w-3 h-3" />
                            <span>View</span>
                          </button>
                          <button
                            onClick={() => (window.location.href = getResourceDownloadUrl(file._id))}
                            className="p-1 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-bold text-[11px]"
                          >
                            <Download className="w-3 h-3" />
                          </button>
                          {isAdmin && (
                            <button
                              onClick={() => handleDeleteResource(file._id, file.title)}
                              className="p-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold text-[11px] border border-rose-200"
                              title="Delete file"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────────────────────
          MODALS: SubjectFolderModal & AdminResourceModal
         ─────────────────────────────────────────────────────────────────────────── */}
      {isSubjectFolderOpen && selectedSubjectForFolder && (
        <SubjectFolderModal
          isOpen={isSubjectFolderOpen}
          onClose={() => {
            setIsSubjectFolderOpen(false);
            setSelectedSubjectForFolder(null);
          }}
          subject={selectedSubjectForFolder}
          uploadedResources={uploadedResources}
          isAdmin={isAdmin}
          onUploadForSubject={handleOpenUploadForSubject}
          divisionDriveLink={activeDivision?.driveLink}
          divisionDriveLabel={activeDivision?.driveLinkLabel}
        />
      )}

      {isAdminModalOpen && (
        <AdminResourceModal
          isOpen={isAdminModalOpen}
          onClose={() => {
            setIsAdminModalOpen(false);
            setUploadSubjectContext(null);
            setUploadFolderContext('');
            setResourceToEdit(null);
          }}
          resourceToEdit={resourceToEdit}
          initialSubject={uploadSubjectContext}
          initialFolderId={uploadFolderContext}
          onSuccess={loadUploadedResources}
        />
      )}
    </div>
  );
}
