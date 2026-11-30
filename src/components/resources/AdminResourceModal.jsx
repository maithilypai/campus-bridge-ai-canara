import React, { useState, useEffect, useMemo } from 'react';
import Modal from '../common/Modal';
import { useApp } from '../../context/AppContext';
import { uploadResource, updateResource } from '../../services/api';
import { AIML_ACADEMIC_LIBRARY } from '../../data/academicCurriculum';
import {
  Upload,
  FileText,
  AlertCircle,
  CheckCircle2,
  X,
  BookOpen,
  Calendar,
  Layers,
  GraduationCap,
  Hash,
  Sparkles,
  Info
} from 'lucide-react';

export default function AdminResourceModal({ isOpen, onClose, resourceToEdit, initialSubject, initialFolderId, onSuccess }) {
  const { showToast } = useApp();
  const isEditing = Boolean(resourceToEdit);

  // Form State
  const [formData, setFormData] = useState({
    academicYear: '1st Year',
    divisionId: 'c-cycle',
    semester: 1,
    cycle: 'C Cycle',
    department: 'Artificial Intelligence & Machine Learning',
    subjectName: '',
    subjectCode: '',
    category: 'notes',
    moduleNumber: '',
    title: '',
    description: '',
  });

  const [file, setFile] = useState(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Flattened divisions for easy selection
  const allDivisions = useMemo(() => {
    const list = [];
    AIML_ACADEMIC_LIBRARY.forEach((y) => {
      y.divisions.forEach((d) => {
        list.push({
          ...d,
          year: y.year,
          yearLabel: y.yearLabel,
        });
      });
    });
    return list;
  }, []);

  // Currently available subjects for the chosen division
  const currentDivisionSubjects = useMemo(() => {
    const currentDiv = allDivisions.find((d) => d.id === formData.divisionId);
    return currentDiv?.subjects || [];
  }, [allDivisions, formData.divisionId]);

  // Initialize or reset form
  useEffect(() => {
    if (resourceToEdit) {
      setFormData({
        academicYear: resourceToEdit.academicYear || '3rd Year AIML',
        divisionId: resourceToEdit.semester === 5 ? 'sem-5' : 'c-cycle',
        semester: resourceToEdit.semester || 1,
        cycle: resourceToEdit.cycle || '',
        department: resourceToEdit.department || 'Artificial Intelligence & Machine Learning',
        subjectName: resourceToEdit.subjectName || '',
        subjectCode: resourceToEdit.subjectCode || '',
        category: resourceToEdit.category || 'notes',
        moduleNumber: resourceToEdit.moduleNumber || '',
        title: resourceToEdit.title || '',
        description: resourceToEdit.description || '',
      });
      setFile(null);
    } else if (initialSubject) {
      // Pre-fill from subject card or modal
      const div = allDivisions.find((d) => d.subjects?.some((s) => s.subjectCode === initialSubject.subjectCode));
      let initialMod = '';
      if (initialFolderId && initialFolderId.startsWith('module-')) {
        initialMod = initialFolderId.replace('module-', 'Module ');
      }

      setFormData({
        academicYear: div ? div.yearLabel : '3rd Year AIML',
        divisionId: div ? div.id : 'sem-5',
        semester: div ? (div.semesterNumber || div.semesterEquiv || 1) : 5,
        cycle: div?.type === 'cycle' ? div.shortName : '',
        department: 'Artificial Intelligence & Machine Learning',
        subjectName: initialSubject.subjectName,
        subjectCode: initialSubject.subjectCode,
        category: initialFolderId === 'syllabus' ? 'syllabus' : initialFolderId === 'question-bank' || initialFolderId === 'pyqs' ? 'question-papers' : initialFolderId === 'lab-manuals' ? 'lab-manuals' : 'notes',
        moduleNumber: initialMod,
        title: `${initialSubject.subjectName} (${initialSubject.subjectCode})${initialMod ? ` - ${initialMod}` : ''} Notes`,
        description: `Autonomous academic study material for ${initialSubject.subjectName} (${initialSubject.subjectCode}) under Canara Engineering College Autonomous Scheme.`,
      });
      setFile(null);
    } else {
      // Default to 1st year C Cycle
      const defaultDiv = allDivisions[0];
      const defaultSubj = defaultDiv?.subjects?.[0];
      setFormData({
        academicYear: defaultDiv ? defaultDiv.yearLabel : '1st Year AIML',
        divisionId: defaultDiv ? defaultDiv.id : 'c-cycle',
        semester: defaultDiv ? (defaultDiv.semesterEquiv || 1) : 1,
        cycle: defaultDiv ? defaultDiv.shortName : 'C Cycle',
        department: 'Artificial Intelligence & Machine Learning',
        subjectName: defaultSubj?.subjectName || '',
        subjectCode: defaultSubj?.subjectCode || '',
        category: 'notes',
        moduleNumber: '',
        title: defaultSubj ? `${defaultSubj.subjectName} (${defaultSubj.subjectCode}) Course Notes` : '',
        description: defaultSubj ? `Autonomous curriculum notes for ${defaultSubj.subjectName} (${defaultSubj.subjectCode}).` : '',
      });
      setFile(null);
    }
    setError('');
  }, [resourceToEdit, initialSubject, initialFolderId, isOpen, allDivisions]);

  // Handle Division (Semester/Cycle) Change
  const handleDivisionChange = (e) => {
    const divId = e.target.value;
    const selectedDiv = allDivisions.find((d) => d.id === divId);
    if (!selectedDiv) return;

    const firstSubj = selectedDiv.subjects?.[0];

    setFormData((prev) => ({
      ...prev,
      divisionId: divId,
      academicYear: selectedDiv.yearLabel,
      semester: selectedDiv.semesterNumber || selectedDiv.semesterEquiv || 1,
      cycle: selectedDiv.type === 'cycle' ? selectedDiv.shortName : '',
      subjectName: firstSubj?.subjectName || '',
      subjectCode: firstSubj?.subjectCode || '',
      title: firstSubj ? `${firstSubj.subjectName} (${firstSubj.subjectCode}) Notes` : '',
      description: firstSubj ? `Autonomous notes for ${firstSubj.subjectName} (${firstSubj.subjectCode}).` : '',
    }));
  };

  // Handle Subject Select
  const handleSubjectSelect = (e) => {
    const code = e.target.value;
    const subj = currentDivisionSubjects.find((s) => s.subjectCode === code);
    if (!subj) return;

    setFormData((prev) => ({
      ...prev,
      subjectCode: subj.subjectCode,
      subjectName: subj.subjectName,
      title: `${subj.subjectName} (${subj.subjectCode})${prev.moduleNumber ? ` - ${prev.moduleNumber}` : ''} Notes`,
      description: `Autonomous academic resource for ${subj.subjectName} (${subj.subjectCode}) under Canara Engineering College AIML curriculum.`,
    }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const next = {
        ...prev,
        [name]: name === 'semester' ? Number(value) : value,
      };

      // Auto update title when module number or category changes
      if (name === 'moduleNumber' && prev.subjectName) {
        next.title = `${prev.subjectName} (${prev.subjectCode})${value ? ` - ${value}` : ''} Notes`;
      }
      return next;
    });
    if (error) setError('');
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    if (selectedFile.type !== 'application/pdf' && !selectedFile.name.toLowerCase().endsWith('.pdf')) {
      setError('Invalid file type. Only PDF documents (.pdf) are permitted.');
      setFile(null);
      return;
    }

    if (selectedFile.size > 40 * 1024 * 1024) {
      setError('File size exceeds 40 MB limit. Please select a smaller PDF.');
      setFile(null);
      return;
    }

    setError('');
    setFile(selectedFile);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.title.trim()) {
      setError('Please provide a resource title.');
      return;
    }
    if (!formData.subjectName.trim()) {
      setError('Please specify the subject name.');
      return;
    }
    if (!formData.subjectCode.trim()) {
      setError('Please specify the official subject code.');
      return;
    }

    if (!isEditing && !file) {
      setError('Please choose an official PDF document to upload.');
      return;
    }

    setIsLoading(true);

    const payload = new FormData();
    payload.append('title', formData.title.trim());
    payload.append('description', formData.description.trim());
    payload.append('academicYear', formData.academicYear);
    payload.append('semester', String(formData.semester));
    payload.append('department', formData.department);
    payload.append('subjectName', formData.subjectName.trim());
    payload.append('subjectCode', formData.subjectCode.trim().toUpperCase());
    payload.append('category', formData.category);
    payload.append('cycle', formData.cycle || '');
    payload.append('moduleNumber', formData.moduleNumber || '');

    if (file) {
      payload.append('file', file);
    }

    let result;
    if (isEditing) {
      result = await updateResource(resourceToEdit._id, payload);
    } else {
      result = await uploadResource(payload);
    }

    setIsLoading(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    showToast(
      isEditing ? 'Resource Updated' : 'Resource Published',
      `"${formData.title}" published into ${formData.subjectCode} folder successfully.`,
      'purple'
    );

    if (onSuccess) onSuccess();
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Academic Resource' : 'Upload Academic Resource (PDF)'}
      subtitle="Canara Engineering College Autonomous Academic Repository • 8-Semester AIML Library"
      maxWidth="max-w-3xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 flex items-start space-x-2.5 text-xs text-rose-800 animate-in fade-in">
            <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1 leading-relaxed">{error}</div>
          </div>
        )}

        {/* Division & Academic Cycle / Semester Selector */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Academic Cycle / Semester <span className="text-rose-500">*</span>
            </label>
            <select
              value={formData.divisionId}
              onChange={handleDivisionChange}
              className="w-full px-3 py-2.5 rounded-xl bg-purple-50/50 border border-purple-200 text-xs sm:text-sm font-semibold text-slate-800 focus:outline-none focus:border-purple-600 focus:bg-white"
            >
              {allDivisions.map((div) => (
                <option key={div.id} value={div.id}>
                  {div.yearLabel} — {div.name} {div.status?.includes('Awaiting') ? '(Awaiting Scheme)' : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Subject Dropdown */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Select Subject <span className="text-rose-500">*</span>
            </label>
            {currentDivisionSubjects.length > 0 ? (
              <select
                value={formData.subjectCode}
                onChange={handleSubjectSelect}
                className="w-full px-3 py-2.5 rounded-xl bg-purple-50/50 border border-purple-200 text-xs sm:text-sm font-semibold text-slate-800 focus:outline-none focus:border-purple-600 focus:bg-white"
              >
                {currentDivisionSubjects.map((s) => (
                  <option key={s.id} value={s.subjectCode}>
                    {s.subjectCode} – {s.subjectName}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                name="subjectName"
                placeholder="Enter subject name (Awaiting official scheme)"
                value={formData.subjectName}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-xl bg-purple-50/50 border border-purple-200 text-xs text-slate-800"
              />
            )}
          </div>
        </div>

        {/* Verified Subject Code & Subject Name Display */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Subject Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              name="subjectName"
              required
              value={formData.subjectName}
              onChange={handleChange}
              placeholder="e.g. Data Structure and Application"
              className="w-full px-3.5 py-2.5 rounded-xl bg-purple-50/50 border border-purple-200 text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Subject Code <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              name="subjectCode"
              required
              value={formData.subjectCode}
              onChange={handleChange}
              placeholder="e.g. 1BCSBC305"
              className="w-full px-3.5 py-2.5 rounded-xl bg-purple-50/50 border border-purple-200 text-xs sm:text-sm font-mono uppercase font-bold text-purple-900 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 focus:bg-white"
            />
          </div>
        </div>

        {/* Category & Module Number */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Resource Category <span className="text-rose-500">*</span>
            </label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="w-full px-3 py-2.5 rounded-xl bg-purple-50/50 border border-purple-200 text-xs sm:text-sm text-slate-800 focus:outline-none focus:border-purple-600 focus:bg-white"
            >
              <option value="notes">Notes / Curriculum Primer</option>
              <option value="syllabus">Official Syllabus / Scheme</option>
              <option value="question-papers">Question Bank / Previous Exam Papers</option>
              <option value="lab-manuals">Lab Manual & Code Specs</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Module / Section Assignment
            </label>
            <select
              name="moduleNumber"
              value={formData.moduleNumber}
              onChange={handleChange}
              className="w-full px-3 py-2.5 rounded-xl bg-purple-50/50 border border-purple-200 text-xs sm:text-sm text-slate-800 focus:outline-none focus:border-purple-600 focus:bg-white"
            >
              <option value="">Complete Subject Notes / General</option>
              <option value="Module 1">Module 1</option>
              <option value="Module 2">Module 2</option>
              <option value="Module 3">Module 3</option>
              <option value="Module 4">Module 4</option>
              <option value="Module 5">Module 5</option>
            </select>
          </div>
        </div>

        {/* Resource Title */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Resource Title <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            name="title"
            required
            placeholder="e.g. Data Structure and Application (1BCSBC305) - Module 1 Notes"
            value={formData.title}
            onChange={handleChange}
            className="w-full px-3.5 py-2.5 rounded-xl bg-purple-50/50 border border-purple-200 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 focus:bg-white transition-all font-medium"
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Description / Overview
          </label>
          <textarea
            name="description"
            rows="2"
            placeholder="Provide a concise description of the topics covered in this document..."
            value={formData.description}
            onChange={handleChange}
            className="w-full px-3.5 py-2 rounded-xl bg-purple-50/50 border border-purple-200 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 focus:bg-white"
          />
        </div>

        {/* PDF File Upload Zone */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Attach Official PDF Document <span className="text-rose-500">*</span>
          </label>
          <div className="border-2 border-dashed border-purple-200 hover:border-purple-400 rounded-2xl p-4 sm:p-5 text-center bg-purple-50/30 transition-colors">
            <input
              type="file"
              id="admin-pdf-upload"
              accept=".pdf,application/pdf"
              onChange={handleFileChange}
              className="hidden"
            />
            <label htmlFor="admin-pdf-upload" className="cursor-pointer block">
              <Upload className="w-8 h-8 text-purple-600 mx-auto mb-2" />
              {file ? (
                <div className="space-y-1">
                  <p className="text-xs sm:text-sm font-bold text-purple-900">{file.name}</p>
                  <p className="text-[11px] text-slate-500 font-mono">{(file.size / (1024 * 1024)).toFixed(2)} MB • Ready to upload</p>
                </div>
              ) : (
                <div className="space-y-1">
                  <p className="text-xs sm:text-sm font-bold text-slate-700">Click to browse or drag & drop PDF</p>
                  <p className="text-[11px] text-slate-400">PDF documents only • Max 40 MB</p>
                </div>
              )}
            </label>
          </div>
        </div>

        {/* Submit Actions */}
        <div className="pt-3 border-t border-purple-100 flex items-center justify-end space-x-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isLoading}
            className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold shadow-md hover:shadow-lg transition-all flex items-center space-x-2 disabled:opacity-50"
          >
            {isLoading ? (
              <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Upload className="w-4 h-4" />
            )}
            <span>{isEditing ? 'Save Changes' : 'Publish to Academic Library'}</span>
          </button>
        </div>
      </form>
    </Modal>
  );
}
