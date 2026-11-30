import React, { useState, useEffect, useMemo } from 'react';
import { dsaProblems, dsaCategories } from '../../data/dsaProblems';
import {
  Code2,
  CheckCircle2,
  Circle,
  ExternalLink,
  Search,
  Filter,
  Sparkles,
  Trophy,
  Check,
  RotateCcw
} from 'lucide-react';

const STORAGE_KEY = 'campusbridge_dsa_completed_v1';

export default function DSAPracticePage() {
  const [selectedCategory, setSelectedCategory] = useState('All Topics');
  const [selectedDifficulty, setSelectedDifficulty] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All'); // 'All', 'Solved', 'Unsolved'
  const [searchQuery, setSearchQuery] = useState('');
  const [completedIds, setCompletedIds] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(completedIds));
    } catch (e) {
      console.error('Failed to save DSA progress', e);
    }
  }, [completedIds]);

  const toggleComplete = (serial) => {
    setCompletedIds((prev) =>
      prev.includes(serial)
        ? prev.filter((s) => s !== serial)
        : [...prev, serial]
    );
  };

  const resetAllProgress = () => {
    if (window.confirm('Are you sure you want to reset all DSA progress?')) {
      setCompletedIds([]);
    }
  };

  // Filtered problems
  const filteredProblems = useMemo(() => {
    return dsaProblems.filter((p) => {
      // Category filter
      if (selectedCategory !== 'All Topics' && p.category !== selectedCategory) {
        return false;
      }
      // Difficulty filter
      if (selectedDifficulty !== 'All' && p.difficulty !== selectedDifficulty) {
        return false;
      }
      // Status filter
      const isDone = completedIds.includes(p.serial);
      if (statusFilter === 'Solved' && !isDone) return false;
      if (statusFilter === 'Unsolved' && isDone) return false;

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchTitle = p.title.toLowerCase().includes(q);
        const matchSerial = p.serial.includes(q);
        const matchId = String(p.id).includes(q);
        const matchCat = p.category.toLowerCase().includes(q);
        if (!matchTitle && !matchSerial && !matchId && !matchCat) return false;
      }
      return true;
    });
  }, [selectedCategory, selectedDifficulty, statusFilter, searchQuery, completedIds]);

  // Overall statistics
  const totalCount = dsaProblems.length;
  const completedCount = completedIds.filter((s) =>
    dsaProblems.some((p) => p.serial === s)
  ).length;
  const percentage = Math.round((completedCount / (totalCount || 1)) * 100);

  const easyTotal = dsaProblems.filter((p) => p.difficulty === 'Easy').length;
  const easyDone = dsaProblems.filter(
    (p) => p.difficulty === 'Easy' && completedIds.includes(p.serial)
  ).length;

  const medTotal = dsaProblems.filter((p) => p.difficulty === 'Medium').length;
  const medDone = dsaProblems.filter(
    (p) => p.difficulty === 'Medium' && completedIds.includes(p.serial)
  ).length;

  const hardTotal = dsaProblems.filter((p) => p.difficulty === 'Hard').length;
  const hardDone = dsaProblems.filter(
    (p) => p.difficulty === 'Hard' && completedIds.includes(p.serial)
  ).length;

  const getDifficultyBadge = (difficulty) => {
    switch (difficulty) {
      case 'Easy':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Medium':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Hard':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-[#170c2a] via-[#241344] to-[#3a196d] text-white p-6 sm:p-8 shadow-xl relative overflow-hidden">
        {/* Glow Effects */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-purple-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-60 h-60 bg-indigo-500/15 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs text-purple-200">
              <Code2 className="w-3.5 h-3.5 text-purple-300" />
              <span>Curated 150 LeetCode Interview Roadmap</span>
              <span className="text-[10px] bg-purple-500/30 text-purple-200 px-1.5 py-0.5 rounded font-mono font-bold">
                Q 001 - 060 Active
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white">
              DSA Practice – <span className="bg-gradient-to-r from-amber-300 via-purple-200 to-indigo-200 bg-clip-text text-transparent">LeetCode</span>
            </h1>
            <p className="text-purple-200/80 text-sm leading-relaxed">
              Master the core Data Structures & Algorithms patterns asked in top product and tech interviews.
              Track your solved problems, practice directly on LeetCode, and monitor your topic-wise mastery.
            </p>
          </div>

          {/* Quick Summary Pill Card */}
          <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-4 sm:p-5 flex flex-col justify-between min-w-[240px]">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs text-purple-200 font-medium">Completion Rate</span>
              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-300/30 flex items-center space-x-1">
                <Trophy className="w-3 h-3 inline mr-1" />
                {percentage}%
              </span>
            </div>
            <div className="flex items-baseline space-x-2 mb-2">
              <span className="text-3xl font-extrabold text-white">{completedCount}</span>
              <span className="text-sm text-purple-300">/ {totalCount} Solved</span>
            </div>
            <div className="w-full bg-black/30 rounded-full h-2.5 overflow-hidden">
              <div
                className="bg-gradient-to-r from-purple-400 to-pink-400 h-2.5 rounded-full transition-all duration-500"
                style={{ width: `${percentage}%` }}
              />
            </div>
          </div>
        </div>

        {/* 3 Difficulty Metric Strips */}
        <div className="relative z-10 grid grid-cols-3 gap-3 pt-6 mt-6 border-t border-white/10">
          <div className="bg-white/5 rounded-xl p-3 border border-white/10 flex items-center justify-between">
            <div>
              <p className="text-[11px] text-emerald-300 font-semibold uppercase tracking-wider">Easy</p>
              <p className="text-base sm:text-lg font-bold text-white">{easyDone} <span className="text-xs text-white/60">/ {easyTotal}</span></p>
            </div>
            <span className="text-[11px] font-mono text-emerald-400">{Math.round((easyDone / (easyTotal || 1)) * 100)}%</span>
          </div>

          <div className="bg-white/5 rounded-xl p-3 border border-white/10 flex items-center justify-between">
            <div>
              <p className="text-[11px] text-amber-300 font-semibold uppercase tracking-wider">Medium</p>
              <p className="text-base sm:text-lg font-bold text-white">{medDone} <span className="text-xs text-white/60">/ {medTotal}</span></p>
            </div>
            <span className="text-[11px] font-mono text-amber-400">{Math.round((medDone / (medTotal || 1)) * 100)}%</span>
          </div>

          <div className="bg-white/5 rounded-xl p-3 border border-white/10 flex items-center justify-between">
            <div>
              <p className="text-[11px] text-rose-300 font-semibold uppercase tracking-wider">Hard</p>
              <p className="text-base sm:text-lg font-bold text-white">{hardDone} <span className="text-xs text-white/60">/ {hardTotal}</span></p>
            </div>
            <span className="text-[11px] font-mono text-rose-400">{Math.round((hardDone / (hardTotal || 1)) * 100)}%</span>
          </div>
        </div>
      </div>

      {/* Filter and Control Bar */}
      <div className="bg-white rounded-2xl border border-purple-100 shadow-sm p-4 space-y-4">
        {/* Search & Difficulty Filter Row */}
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          {/* Search Box */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search problem name, serial #, or LeetCode ID..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-purple-100 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 placeholder:text-slate-400"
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

          {/* Difficulty Dropdown */}
          <div className="flex items-center space-x-2">
            <select
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-purple-100 text-xs font-semibold text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
            >
              <option value="All">All Difficulties</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>

            {/* Status Dropdown */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-purple-100 text-xs font-semibold text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
            >
              <option value="All">All Statuses</option>
              <option value="Solved">Completed Only</option>
              <option value="Unsolved">Unsolved Only</option>
            </select>

            {completedIds.length > 0 && (
              <button
                onClick={resetAllProgress}
                title="Reset completed items"
                className="p-2.5 rounded-xl border border-rose-200 text-rose-500 hover:bg-rose-50 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Categories Pills */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-1 pt-1 scrollbar-none">
          {dsaCategories.map((cat) => {
            const isSelected = selectedCategory === cat;
            const count = cat === 'All Topics'
              ? dsaProblems.length
              : dsaProblems.filter((p) => p.category === cat).length;

            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`whitespace-nowrap px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all flex items-center space-x-1.5 flex-shrink-0 ${
                  isSelected
                    ? 'bg-purple-700 text-white shadow-md shadow-purple-900/20 font-semibold'
                    : 'bg-purple-50/70 text-purple-900 hover:bg-purple-100 border border-purple-100/60'
                }`}
              >
                <span>{cat}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                    isSelected ? 'bg-white/25 text-white' : 'bg-purple-200/60 text-purple-800'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Problems Table Card */}
      <div className="bg-white rounded-3xl border border-purple-100 shadow-sm overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-purple-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center space-x-2">
            <span className="font-bold text-slate-800 text-sm">
              Problems List
            </span>
            <span className="text-xs text-purple-600 bg-purple-50 px-2 py-0.5 rounded-full font-semibold border border-purple-100">
              Showing {filteredProblems.length} of {totalCount}
            </span>
          </div>

          <p className="text-xs text-slate-400 hidden sm:block">
            Click checkbox to mark completed • Direct LeetCode links
          </p>
        </div>

        {filteredProblems.length === 0 ? (
          <div className="py-16 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center mx-auto">
              <Filter className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-slate-700">No problems match your current filter</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              Try resetting your search query or selecting "All Topics" and "All Difficulties".
            </p>
            <button
              onClick={() => {
                setSelectedCategory('All Topics');
                setSelectedDifficulty('All');
                setStatusFilter('All');
                setSearchQuery('');
              }}
              className="text-xs font-semibold text-purple-600 hover:text-purple-700 underline"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-purple-100 text-[11px] font-bold text-slate-500 uppercase tracking-wider bg-purple-50/40">
                  <th className="py-3 px-4 w-12 text-center">Status</th>
                  <th className="py-3 px-4 w-16">#</th>
                  <th className="py-3 px-4">Problem Name</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4 w-28">Difficulty</th>
                  <th className="py-3 px-4 w-32 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-50 text-sm">
                {filteredProblems.map((prob) => {
                  const isCompleted = completedIds.includes(prob.serial);

                  return (
                    <tr
                      key={prob.serial}
                      className={`hover:bg-purple-50/40 transition-colors group ${
                        isCompleted ? 'bg-purple-50/20' : ''
                      }`}
                    >
                      {/* Checkbox */}
                      <td className="py-3 px-4 text-center">
                        <button
                          onClick={() => toggleComplete(prob.serial)}
                          className="focus:outline-none transition-transform active:scale-95 inline-flex items-center justify-center"
                          title={isCompleted ? 'Mark as Unsolved' : 'Mark as Solved'}
                        >
                          {isCompleted ? (
                            <div className="w-5 h-5 rounded-md bg-emerald-600 text-white flex items-center justify-center shadow-sm">
                              <Check className="w-3.5 h-3.5 stroke-[3]" />
                            </div>
                          ) : (
                            <div className="w-5 h-5 rounded-md border-2 border-slate-300 hover:border-purple-500 transition-colors bg-white" />
                          )}
                        </button>
                      </td>

                      {/* Serial Number */}
                      <td className="py-3 px-4 font-mono text-xs text-slate-400 font-semibold">
                        {prob.serial}
                      </td>

                      {/* Problem Title & LeetCode ID */}
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-2">
                          <span
                            className={`font-semibold tracking-tight ${
                              isCompleted
                                ? 'text-slate-500 line-through decoration-slate-400'
                                : 'text-slate-800 group-hover:text-purple-700'
                            }`}
                          >
                            {prob.title}
                          </span>
                          {prob.id && (
                            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-500 border border-slate-200">
                              #{prob.id}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Category */}
                      <td className="py-3 px-4">
                        <span className="inline-block text-xs font-medium text-purple-700 bg-purple-50 border border-purple-100/70 px-2.5 py-0.5 rounded-full">
                          {prob.category}
                        </span>
                      </td>

                      {/* Difficulty Badge */}
                      <td className="py-3 px-4">
                        <span
                          className={`inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${getDifficultyBadge(
                            prob.difficulty
                          )}`}
                        >
                          {prob.difficulty}
                        </span>
                      </td>

                      {/* External Link Action */}
                      <td className="py-3 px-4 text-right">
                        <a
                          href={prob.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-xl text-xs font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 hover:text-purple-900 border border-purple-200/70 transition-all shadow-xs"
                        >
                          <span>Solve</span>
                          <ExternalLink className="w-3.5 h-3.5 ml-0.5" />
                        </a>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Note Callout */}
      <div className="rounded-2xl bg-purple-50/70 border border-purple-200/60 p-4 flex items-start space-x-3 text-xs text-purple-900">
        <Sparkles className="w-4 h-4 text-purple-600 flex-shrink-0 mt-0.5" />
        <div>
          <span className="font-bold">Next Batch (Q 061–150):</span> Questions 001–060 (Arrays, Matrix, Two Pointers, Sliding Window, Strings, Stack & Queue, Linked List) are fully loaded and operational. When you are ready, the remaining topics (Trees, BST, Heaps, Binary Search, Graphs, Dynamic Programming & Greedy) will seamlessly complete the 150-question collection.
        </div>
      </div>
    </div>
  );
}
