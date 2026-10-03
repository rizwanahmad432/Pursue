'use client';

import { useState, useRef, type ChangeEvent, type DragEvent } from 'react';
import {
  FileText,
  UploadCloud,
  Sparkles,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Plus,
  Trash2,
  X,
  Edit2,
  GraduationCap,
  Briefcase,
  FolderGit2,
  BookOpen,
  RefreshCw,
} from 'lucide-react';
import axios from 'axios';
import { uploadCv, parseUploadedCv, importParsedCv, deleteUploadedCv } from '@/lib/profile-api';
import { toast } from '@/lib/toast';
import type { StudentProfileData, ParsedCvData } from '@/types/profile';

interface CvUploadCardProps {
  profile?: StudentProfileData;
  onProfileUpdated?: () => void;
  className?: string;
  onClose?: () => void;
}

const MAX_CV_BYTES = 10 * 1024 * 1024; // 10MB

export function CvUploadCard({
  profile,
  onProfileUpdated,
  className = '',
  onClose,
}: CvUploadCardProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [isParsing, setIsParsing] = useState<boolean>(false);
  const [isImporting, setIsImporting] = useState<boolean>(false);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<boolean>(false);
  const [isDragOver, setIsDragOver] = useState<boolean>(false);
  const [localError, setLocalError] = useState<string | null>(null);

  // Review modal state
  const [isReviewOpen, setIsReviewOpen] = useState<boolean>(false);
  const [parsedData, setParsedData] = useState<ParsedCvData | null>(null);
  const [activeReviewTab, setActiveReviewTab] = useState<'education' | 'experience' | 'projects' | 'publications' | 'basic'>('education');
  const [newSkillInput, setNewSkillInput] = useState<string>('');

  const currentUploadedCvUrl = profile?.uploadedCvUrl;

  const handleDeleteCv = async () => {
    try {
      setIsDeleting(true);
      await deleteUploadedCv();
      toast.success('Uploaded CV deleted successfully');
      setShowDeleteConfirm(false);
      onProfileUpdated?.();
    } catch (err: unknown) {
      let msg = 'Failed to delete CV';
      if (axios.isAxiosError(err) && err.response?.data?.message) {
        msg = String(err.response.data.message);
      } else if (err instanceof Error) {
        msg = err.message;
      }
      toast.error(msg);
    } finally {
      setIsDeleting(false);
    }
  };

  const validateAndUpload = async (file: File) => {
    setLocalError(null);

    // 1. Validate file type
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setLocalError('Invalid file type. Only PDF documents (.pdf) are allowed.');
      return;
    }

    // 2. Validate file size
    if (file.size > MAX_CV_BYTES) {
      setLocalError(`File size is ${(file.size / (1024 * 1024)).toFixed(1)}MB. Maximum allowed size is 10MB.`);
      return;
    }

    try {
      setIsUploading(true);
      await uploadCv(file);
      toast.success('CV PDF uploaded to secure cloud storage');
      onProfileUpdated?.();

      // Automatically offer to parse with AI
      try {
        setIsParsing(true);
        const parsed = await parseUploadedCv();
        setParsedData(parsed);
        setIsReviewOpen(true);
        toast.info('AI extracted profile details. Review and import below.');
      } catch (parseErr: unknown) {
        // If auto-parse fails, keep upload intact and show manual parse error
        let parseMsg = 'Could not auto-parse PDF text with AI.';
        if (axios.isAxiosError(parseErr) && parseErr.response?.data?.message) {
          parseMsg = String(parseErr.response.data.message);
        } else if (parseErr instanceof Error) {
          parseMsg = parseErr.message;
        }
        setLocalError(parseMsg);
      } finally {
        setIsParsing(false);
      }
    } catch (err: unknown) {
      let msg = 'Failed to upload CV to Cloudinary';
      if (axios.isAxiosError(err) && err.response?.data?.message) {
        msg = String(err.response.data.message);
      } else if (err instanceof Error) {
        msg = err.message;
      }
      setLocalError(msg);
      toast.error(msg);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await validateAndUpload(file);
    }
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = async (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      await validateAndUpload(file);
    }
  };

  const handleManualParse = async () => {
    if (!currentUploadedCvUrl) {
      setLocalError('Please upload a CV PDF first.');
      return;
    }

    setLocalError(null);
    try {
      setIsParsing(true);
      const parsed = await parseUploadedCv();
      setParsedData(parsed);
      setIsReviewOpen(true);
      toast.success('AI successfully analyzed your CV');
    } catch (err: unknown) {
      let msg = 'AI CV parsing failed. Please verify that your PDF contains selectable text.';
      if (axios.isAxiosError(err) && err.response?.data?.message) {
        msg = String(err.response.data.message);
      } else if (err instanceof Error) {
        msg = err.message;
      }
      setLocalError(msg);
      toast.error(msg);
    } finally {
      setIsParsing(false);
    }
  };

  const handleAddSkill = () => {
    if (!parsedData) return;
    const trimmed = newSkillInput.trim();
    if (!trimmed) return;
    if (!parsedData.skills.includes(trimmed)) {
      setParsedData({
        ...parsedData,
        skills: [...parsedData.skills, trimmed],
      });
    }
    setNewSkillInput('');
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    if (!parsedData) return;
    setParsedData({
      ...parsedData,
      skills: parsedData.skills.filter((s) => s !== skillToRemove),
    });
  };

  const handleImportSubmit = async () => {
    if (!parsedData) return;

    try {
      setIsImporting(true);
      await importParsedCv(parsedData);
      toast.success('CV data successfully imported into your profile!');
      setIsReviewOpen(false);
      onProfileUpdated?.();
    } catch (err: unknown) {
      let msg = 'Failed to import parsed CV data';
      if (axios.isAxiosError(err) && err.response?.data?.message) {
        msg = String(err.response.data.message);
      } else if (err instanceof Error) {
        msg = err.message;
      }
      toast.error(msg);
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <>
      {/* ── Hidden File Input ────────────────────────────────────────── */}
      <input
        ref={fileInputRef}
        type="file"
        accept="application/pdf"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* ── Main CV Upload Card Container ────────────────────────────── */}
      <div
        className={`rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50/50 via-white to-blue-50/30 p-5 sm:p-6 transition-all ${className}`}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-sm shadow-indigo-600/20">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm sm:text-base font-bold text-slate-900">
                  Already have an academic CV?
                </h3>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-100 text-indigo-700">
                  <Sparkles className="w-2.5 h-2.5" />
                  <span>AI Auto-Fill</span>
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-0.5">
                Upload your existing PDF to extract education, research experience, papers, and skills into your profile in seconds.
              </p>
            </div>
          </div>

          {/* Action Area */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {currentUploadedCvUrl ? (
              <>
                <button
                  type="button"
                  onClick={handleManualParse}
                  disabled={isParsing || isUploading}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white shadow-sm shadow-indigo-600/25 transition-all disabled:opacity-50"
                >
                  {isParsing ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5" />
                  )}
                  <span>{isParsing ? 'Parsing with AI...' : 'Parse with AI'}</span>
                </button>

                <button
                  type="button"
                  disabled={isUploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors shadow-2xs"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
                  <span>Replace PDF</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowDeleteConfirm(true)}
                  disabled={isDeleting || isUploading || isParsing}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 hover:border-rose-300 transition-colors shadow-2xs"
                  title="Delete uploaded CV PDF"
                >
                  {isDeleting ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                  )}
                  <span>Delete CV</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                disabled={isUploading || isParsing}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm shadow-indigo-600/20 transition-all disabled:opacity-50"
              >
                {isUploading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <UploadCloud className="w-3.5 h-3.5" />
                )}
                <span>{isUploading ? 'Uploading PDF...' : 'Upload Existing CV (PDF)'}</span>
              </button>
            )}

            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100/80 rounded-xl transition-colors ml-1"
                title="Close CV uploader"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* ── Delete Confirmation Banner ─────────────────────────────────── */}
        {showDeleteConfirm && (
          <div className="mb-4 p-4 rounded-xl bg-rose-50/90 border border-rose-200 text-rose-900 space-y-2 animate-in fade-in">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-600 mt-0.5 shrink-0" />
              <div className="text-xs">
                <p className="font-bold text-rose-950">Delete this uploaded CV PDF?</p>
                <p className="text-rose-800 mt-0.5">
                  Your uploaded file will be permanently removed from cloud storage. The platform will automatically revert to using your generated academic CV.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 justify-end pt-1">
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(false)}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:bg-rose-100/60 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteCv}
                disabled={isDeleting}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white shadow-2xs transition-colors"
              >
                {isDeleting ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  <Trash2 className="w-3 h-3" />
                )}
                <span>Confirm Delete</span>
              </button>
            </div>
          </div>
        )}

        {/* ── Dropzone Area ────────────────────────────────────────────── */}
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => !isUploading && !isParsing && fileInputRef.current?.click()}
          className={`cursor-pointer rounded-xl border-2 border-dashed p-4 text-center transition-all ${
            isDragOver
              ? 'border-indigo-500 bg-indigo-50/70 ring-2 ring-indigo-500/20'
              : 'border-slate-200 bg-white/70 hover:bg-white hover:border-indigo-300'
          }`}
        >
          {currentUploadedCvUrl ? (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-left">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-800">
                    Existing CV PDF Stored on Cloudinary
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Ready to parse with AI or serve as your downloadable CV
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={currentUploadedCvUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-indigo-600 hover:bg-indigo-50 border border-indigo-200 transition-colors"
                >
                  <ExternalLink className="w-3 h-3" />
                  <span>View Uploaded PDF</span>
                </a>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowDeleteConfirm(true);
                  }}
                  disabled={isDeleting}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50 border border-rose-200 transition-colors"
                  title="Delete this CV PDF"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-2 text-slate-500">
              <UploadCloud className="w-7 h-7 text-indigo-500 mb-1" />
              <p className="text-xs font-semibold text-slate-800">
                Drop your resume or CV PDF here, or <span className="text-indigo-600 underline">browse</span>
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Supports PDF up to 10MB • Auto-extracts to all profile sections
              </p>
            </div>
          )}
        </div>

        {/* ── Error Banner ─────────────────────────────────────────────── */}
        {localError && (
          <div className="flex items-center gap-2 mt-3 p-3 rounded-xl bg-rose-50 border border-rose-200/80 text-xs text-rose-700">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span className="flex-1">{localError}</span>
            <button
              type="button"
              onClick={() => setLocalError(null)}
              className="text-rose-400 hover:text-rose-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* ── Editable AI Review Modal ─────────────────────────────────── */}
      {isReviewOpen && parsedData && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-3xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div>
                <div className="flex items-center gap-2">
                  <span className="p-1 rounded-md bg-indigo-100 text-indigo-600">
                    <Sparkles className="w-4 h-4" />
                  </span>
                  <h3 className="text-base font-bold text-slate-900">
                    Review &amp; Refine AI-Parsed CV
                  </h3>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Review the extracted details below. Edit any inaccuracies before importing. Importing is additive and will not delete your existing entries.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsReviewOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Navigation Tabs */}
            <div className="flex border-b border-slate-100 px-6 bg-white overflow-x-auto gap-4">
              <button
                type="button"
                onClick={() => setActiveReviewTab('education')}
                className={`py-3 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 shrink-0 ${
                  activeReviewTab === 'education'
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <GraduationCap className="w-4 h-4" />
                <span>Education ({parsedData.education?.length || 0})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveReviewTab('experience')}
                className={`py-3 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 shrink-0 ${
                  activeReviewTab === 'experience'
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Briefcase className="w-4 h-4" />
                <span>Experience ({parsedData.experience?.length || 0})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveReviewTab('projects')}
                className={`py-3 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 shrink-0 ${
                  activeReviewTab === 'projects'
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <FolderGit2 className="w-4 h-4" />
                <span>Projects ({parsedData.projects?.length || 0})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveReviewTab('publications')}
                className={`py-3 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 shrink-0 ${
                  activeReviewTab === 'publications'
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <BookOpen className="w-4 h-4" />
                <span>Publications ({parsedData.publications?.length || 0})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveReviewTab('basic')}
                className={`py-3 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 shrink-0 ${
                  activeReviewTab === 'basic'
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Edit2 className="w-4 h-4" />
                <span>Headline, Bio &amp; Skills</span>
              </button>
            </div>

            {/* Tab Contents (Scrollable) */}
            <div className="p-6 overflow-y-auto space-y-4 flex-1">
              {/* ── EDUCATION TAB ── */}
              {activeReviewTab === 'education' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-slate-700">
                      Degrees &amp; Academic Institutions
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setParsedData({
                          ...parsedData,
                          education: [
                            ...(parsedData.education || []),
                            {
                              institution: 'New University',
                              degree: 'Bachelor of Science',
                              fieldOfStudy: '',
                              startDate: '2022-09-01',
                              endDate: null,
                            },
                          ],
                        });
                      }}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Degree</span>
                    </button>
                  </div>

                  {parsedData.education?.length === 0 ? (
                    <p className="text-xs text-slate-400 italic py-4 text-center">
                      No education records detected. Click &quot;Add Degree&quot; to insert one.
                    </p>
                  ) : (
                    parsedData.education?.map((edu, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2.5 relative group"
                      >
                        <div className="flex justify-between items-start">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Entry #{idx + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setParsedData({
                                ...parsedData,
                                education: parsedData.education.filter((_, i) => i !== idx),
                              });
                            }}
                            className="text-slate-400 hover:text-rose-600 p-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <div>
                            <label className="block text-[11px] font-medium text-slate-600 mb-1">
                              Institution
                            </label>
                            <input
                              type="text"
                              value={edu.institution}
                              onChange={(e) => {
                                const updated = [...parsedData.education];
                                updated[idx].institution = e.target.value;
                                setParsedData({ ...parsedData, education: updated });
                              }}
                              className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-medium text-slate-600 mb-1">
                              Degree
                            </label>
                            <input
                              type="text"
                              value={edu.degree}
                              onChange={(e) => {
                                const updated = [...parsedData.education];
                                updated[idx].degree = e.target.value;
                                setParsedData({ ...parsedData, education: updated });
                              }}
                              className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white"
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          <div>
                            <label className="block text-[11px] font-medium text-slate-600 mb-1">
                              Field of Study
                            </label>
                            <input
                              type="text"
                              value={edu.fieldOfStudy || ''}
                              onChange={(e) => {
                                const updated = [...parsedData.education];
                                updated[idx].fieldOfStudy = e.target.value;
                                setParsedData({ ...parsedData, education: updated });
                              }}
                              className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-medium text-slate-600 mb-1">
                              Start Date
                            </label>
                            <input
                              type="text"
                              value={edu.startDate || ''}
                              placeholder="e.g. 2021-09-01"
                              onChange={(e) => {
                                const updated = [...parsedData.education];
                                updated[idx].startDate = e.target.value;
                                setParsedData({ ...parsedData, education: updated });
                              }}
                              className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-medium text-slate-600 mb-1">
                              End Date
                            </label>
                            <input
                              type="text"
                              value={edu.endDate || ''}
                              placeholder="Leave blank if ongoing"
                              onChange={(e) => {
                                const updated = [...parsedData.education];
                                updated[idx].endDate = e.target.value;
                                setParsedData({ ...parsedData, education: updated });
                              }}
                              className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white"
                            />
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* ── EXPERIENCE TAB ── */}
              {activeReviewTab === 'experience' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-slate-700">
                      Research, Lab &amp; Professional Experience
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setParsedData({
                          ...parsedData,
                          experience: [
                            ...(parsedData.experience || []),
                            {
                              company: 'Research Lab / Org',
                              role: 'Research Assistant',
                              startDate: '2023-06-01',
                              endDate: null,
                              description: '',
                            },
                          ],
                        });
                      }}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Experience</span>
                    </button>
                  </div>

                  {parsedData.experience?.length === 0 ? (
                    <p className="text-xs text-slate-400 italic py-4 text-center">
                      No experience records detected.
                    </p>
                  ) : (
                    parsedData.experience?.map((exp, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2.5"
                      >
                        <div className="flex justify-between items-start">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Entry #{idx + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setParsedData({
                                ...parsedData,
                                experience: parsedData.experience.filter((_, i) => i !== idx),
                              });
                            }}
                            className="text-slate-400 hover:text-rose-600 p-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <div>
                            <label className="block text-[11px] font-medium text-slate-600 mb-1">
                              Organization / Lab / Company
                            </label>
                            <input
                              type="text"
                              value={exp.company}
                              onChange={(e) => {
                                const updated = [...parsedData.experience];
                                updated[idx].company = e.target.value;
                                setParsedData({ ...parsedData, experience: updated });
                              }}
                              className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-medium text-slate-600 mb-1">
                              Role / Position
                            </label>
                            <input
                              type="text"
                              value={exp.role}
                              onChange={(e) => {
                                const updated = [...parsedData.experience];
                                updated[idx].role = e.target.value;
                                setParsedData({ ...parsedData, experience: updated });
                              }}
                              className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-slate-600 mb-1">
                            Description &amp; Key Highlights
                          </label>
                          <textarea
                            rows={2}
                            value={exp.description || ''}
                            onChange={(e) => {
                              const updated = [...parsedData.experience];
                              updated[idx].description = e.target.value;
                              setParsedData({ ...parsedData, experience: updated });
                            }}
                            className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white resize-none"
                          />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* ── PROJECTS TAB ── */}
              {activeReviewTab === 'projects' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-slate-700">
                      Technical &amp; Academic Projects
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setParsedData({
                          ...parsedData,
                          projects: [
                            ...(parsedData.projects || []),
                            {
                              title: 'New Project',
                              description: '',
                              techStack: [],
                              projectUrl: null,
                            },
                          ],
                        });
                      }}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Project</span>
                    </button>
                  </div>

                  {parsedData.projects?.length === 0 ? (
                    <p className="text-xs text-slate-400 italic py-4 text-center">
                      No project records detected.
                    </p>
                  ) : (
                    parsedData.projects?.map((proj, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2.5"
                      >
                        <div className="flex justify-between items-start">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Project #{idx + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setParsedData({
                                ...parsedData,
                                projects: parsedData.projects.filter((_, i) => i !== idx),
                              });
                            }}
                            className="text-slate-400 hover:text-rose-600 p-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-slate-600 mb-1">
                            Title
                          </label>
                          <input
                            type="text"
                            value={proj.title}
                            onChange={(e) => {
                              const updated = [...parsedData.projects];
                              updated[idx].title = e.target.value;
                              setParsedData({ ...parsedData, projects: updated });
                            }}
                            className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-slate-600 mb-1">
                            Description
                          </label>
                          <textarea
                            rows={2}
                            value={proj.description || ''}
                            onChange={(e) => {
                              const updated = [...parsedData.projects];
                              updated[idx].description = e.target.value;
                              setParsedData({ ...parsedData, projects: updated });
                            }}
                            className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white resize-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-slate-600 mb-1">
                            Tech Stack (comma-separated)
                          </label>
                          <input
                            type="text"
                            value={(proj.techStack || []).join(', ')}
                            onChange={(e) => {
                              const updated = [...parsedData.projects];
                              updated[idx].techStack = e.target.value
                                .split(',')
                                .map((s) => s.trim())
                                .filter(Boolean);
                              setParsedData({ ...parsedData, projects: updated });
                            }}
                            className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white"
                          />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* ── PUBLICATIONS TAB ── */}
              {activeReviewTab === 'publications' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-slate-700">
                      Papers, Preprints &amp; Articles
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setParsedData({
                          ...parsedData,
                          publications: [
                            ...(parsedData.publications || []),
                            {
                              title: 'Research Paper Title',
                              venue: 'NeurIPS / arXiv',
                              year: new Date().getFullYear(),
                              link: null,
                            },
                          ],
                        });
                      }}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Publication</span>
                    </button>
                  </div>

                  {parsedData.publications?.length === 0 ? (
                    <p className="text-xs text-slate-400 italic py-4 text-center">
                      No publication records detected.
                    </p>
                  ) : (
                    parsedData.publications?.map((pub, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2.5"
                      >
                        <div className="flex justify-between items-start">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Publication #{idx + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setParsedData({
                                ...parsedData,
                                publications: parsedData.publications.filter((_, i) => i !== idx),
                              });
                            }}
                            className="text-slate-400 hover:text-rose-600 p-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-slate-600 mb-1">
                            Title
                          </label>
                          <input
                            type="text"
                            value={pub.title}
                            onChange={(e) => {
                              const updated = [...parsedData.publications];
                              updated[idx].title = e.target.value;
                              setParsedData({ ...parsedData, publications: updated });
                            }}
                            className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white"
                          />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <div>
                            <label className="block text-[11px] font-medium text-slate-600 mb-1">
                              Venue (Conference/Journal)
                            </label>
                            <input
                              type="text"
                              value={pub.venue || ''}
                              onChange={(e) => {
                                const updated = [...parsedData.publications];
                                updated[idx].venue = e.target.value;
                                setParsedData({ ...parsedData, publications: updated });
                              }}
                              className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-medium text-slate-600 mb-1">
                              Year
                            </label>
                            <input
                              type="number"
                              value={pub.year || ''}
                              onChange={(e) => {
                                const updated = [...parsedData.publications];
                                updated[idx].year = e.target.value ? parseInt(e.target.value, 10) : null;
                                setParsedData({ ...parsedData, publications: updated });
                              }}
                              className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white"
                            />
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* ── BASIC INFO & SKILLS TAB ── */}
              {activeReviewTab === 'basic' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Extracted Academic Headline
                    </label>
                    <input
                      type="text"
                      value={parsedData.headline || ''}
                      placeholder="e.g. Undergraduate Researcher in Machine Learning"
                      onChange={(e) => setParsedData({ ...parsedData, headline: e.target.value })}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Extracted Bio / Summary
                    </label>
                    <textarea
                      rows={4}
                      value={parsedData.bio || ''}
                      placeholder="Research summary..."
                      onChange={(e) => setParsedData({ ...parsedData, bio: e.target.value })}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white resize-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Extracted Skills
                    </label>
                    <div className="flex flex-wrap gap-1.5 mb-2.5">
                      {parsedData.skills?.map((skill, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs bg-indigo-50 text-indigo-700 border border-indigo-200/60"
                        >
                          <span>{skill}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveSkill(skill)}
                            className="hover:text-indigo-900"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Add skill tag..."
                        value={newSkillInput}
                        onChange={(e) => setNewSkillInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSkill())}
                        className="flex-1 px-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-white"
                      />
                      <button
                        type="button"
                        onClick={handleAddSkill}
                        className="px-3 py-1.5 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
              <span className="text-[11px] text-slate-500">
                Additive: New records will be appended without erasing your existing items.
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsReviewOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleImportSubmit}
                  disabled={isImporting}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm shadow-indigo-600/25 transition-all disabled:opacity-50"
                >
                  {isImporting ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  )}
                  <span>{isImporting ? 'Importing to Profile...' : 'Import to Profile'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
