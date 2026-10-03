'use client';

import { useState, useRef, type ChangeEvent, type DragEvent } from 'react';
import {
  UploadCloud,
  Link2,
  Sparkles,
  X,
  Check,
  Camera,
  Trash2,
  User,
  Loader2,
  AlertCircle,
} from 'lucide-react';

interface MediaPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentPhotoUrl?: string;
  onSelectPhoto: (url: string) => void;
}

// Academic SVG Presets (encoded as data URIs)
const ACADEMIC_PRESETS = [
  {
    id: 'scholar-cap',
    label: 'Scholar Graduate',
    svg: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none"><rect width="100" height="100" rx="50" fill="%234f46e5"/><path d="M50 24L18 39l32 15 32-15-32-15z" fill="%23ffffff"/><path d="M82 45v18c0 4-4 8-10 11-6 4-14 6-22 6s-16-2-22-6c-6-3-10-7-10-11V45l32 15 32-15z" fill="%23c7d2fe"/><path d="M26 43v24" stroke="%23fcd34d" stroke-width="3" stroke-linecap="round"/><circle cx="26" cy="69" r="3.5" fill="%23fcd34d"/></svg>`,
  },
  {
    id: 'ai-neural',
    label: 'AI / Deep Learning',
    svg: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none"><rect width="100" height="100" rx="50" fill="%230ea5e9"/><circle cx="50" cy="30" r="8" fill="%23ffffff"/><circle cx="30" cy="60" r="8" fill="%23ffffff"/><circle cx="70" cy="60" r="8" fill="%23ffffff"/><circle cx="50" cy="76" r="6" fill="%23bae6fd"/><path d="M50 30L30 60M50 30L70 60M30 60L50 76M70 60L50 76M30 60L70 60" stroke="%23ffffff" stroke-width="2.5" stroke-dasharray="2 2"/></svg>`,
  },
  {
    id: 'science-atom',
    label: 'Quantum & Physics',
    svg: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none"><rect width="100" height="100" rx="50" fill="%238b5cf6"/><circle cx="50" cy="50" r="9" fill="%23ffffff"/><ellipse cx="50" cy="50" rx="34" ry="13" stroke="%23ddd6fe" stroke-width="2.5" transform="rotate(30 50 50)"/><ellipse cx="50" cy="50" rx="34" ry="13" stroke="%23ddd6fe" stroke-width="2.5" transform="rotate(-30 50 50)"/><ellipse cx="50" cy="50" rx="34" ry="13" stroke="%23ddd6fe" stroke-width="2.5" transform="rotate(90 50 50)"/></svg>`,
  },
  {
    id: 'cs-code',
    label: 'Systems & Code',
    svg: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none"><rect width="100" height="100" rx="50" fill="%2310b981"/><path d="M35 38L22 50l13 12M65 38l13 12-13 12M54 32l-8 36" stroke="%23ffffff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  },
  {
    id: 'biotech-dna',
    label: 'Life Sciences',
    svg: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none"><rect width="100" height="100" rx="50" fill="%23f43f5e"/><circle cx="50" cy="46" r="16" fill="%23ffe4e6"/><path d="M38 72c0-8 6-14 12-14s12 6 12 14" stroke="%23ffffff" stroke-width="3" stroke-linecap="round"/><circle cx="50" cy="38" r="7" fill="%23f43f5e"/><circle cx="70" cy="28" r="4" fill="%23fecdd3"/><circle cx="30" cy="28" r="4" fill="%23fecdd3"/></svg>`,
  },
  {
    id: 'math-geometry',
    label: 'Mathematics',
    svg: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none"><rect width="100" height="100" rx="50" fill="%23f59e0b"/><path d="M50 20L80 75H20L50 20z" stroke="%23ffffff" stroke-width="3" fill="none"/><circle cx="50" cy="55" r="14" stroke="%23fef3c7" stroke-width="2.5" fill="%23ffffff"/></svg>`,
  },
];

/**
 * Resizes an image file to max 400x400 square JPEG/WebP data URI for fast, lightweight saving.
 */
function processAndResizeImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = () => reject(new Error('Failed to decode image'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_DIM = 400;
        const width = img.width;
        const height = img.height;

        // Crop to square if aspect ratio is uneven
        const minDim = Math.min(width, height);
        const startX = (width - minDim) / 2;
        const startY = (height - minDim) / 2;

        const targetDim = Math.min(minDim, MAX_DIM);
        canvas.width = targetDim;
        canvas.height = targetDim;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(e.target?.result as string);
          return;
        }

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(
          img,
          startX,
          startY,
          minDim,
          minDim,
          0,
          0,
          targetDim,
          targetDim
        );

        // Export as WebP or JPEG
        const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
        resolve(dataUrl);
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export function MediaPickerModal({
  isOpen,
  onClose,
  currentPhotoUrl,
  onSelectPhoto,
}: MediaPickerModalProps) {
  const [activeTab, setActiveTab] = useState<'upload' | 'url' | 'presets'>('upload');
  const [previewUrl, setPreviewUrl] = useState<string>(currentPhotoUrl || '');
  const [urlInput, setUrlInput] = useState<string>(
    currentPhotoUrl && currentPhotoUrl.startsWith('http') ? currentPhotoUrl : ''
  );
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await handleProcessFile(file);
  };

  const handleProcessFile = async (file: File) => {
    setErrorMessage(null);

    // Validate size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setErrorMessage('File exceeds 5MB limit. Please choose a smaller image.');
      return;
    }

    // Validate type
    if (!file.type.startsWith('image/')) {
      setErrorMessage('Please select a valid image file (JPEG, PNG, WebP, GIF).');
      return;
    }

    try {
      setIsProcessing(true);
      const dataUri = await processAndResizeImage(file);
      setPreviewUrl(dataUri);
    } catch (err: unknown) {
      setErrorMessage((err as Error)?.message || 'Failed to process image file');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDrop = async (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      await handleProcessFile(file);
    }
  };

  const handleUrlApply = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) {
      setErrorMessage('Please enter an image URL.');
      return;
    }
    if (!/^https?:\/\/.+/i.test(trimmed)) {
      setErrorMessage('Please enter a valid URL starting with http:// or https://');
      return;
    }
    setErrorMessage(null);
    setPreviewUrl(trimmed);
  };

  const handleConfirm = () => {
    onSelectPhoto(previewUrl);
    onClose();
  };

  const handleClear = () => {
    setPreviewUrl('');
    setUrlInput('');
    setErrorMessage(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="media-picker-title"
    >
      <div className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 id="media-picker-title" className="text-base font-bold text-slate-900">
              Select Profile Photo
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Upload from your device, link a web image, or pick an academic avatar
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-100 px-6 pt-2 bg-slate-50/60 gap-4">
          <button
            type="button"
            onClick={() => setActiveTab('upload')}
            className={`pb-2.5 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'upload'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <UploadCloud className="w-3.5 h-3.5" />
            <span>Upload Image</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('url')}
            className={`pb-2.5 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'url'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Link2 className="w-3.5 h-3.5" />
            <span>Image URL</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('presets')}
            className={`pb-2.5 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'presets'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Academic Presets</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-4">
          {/* Error Message */}
          {errorMessage && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* TAB 1: UPLOAD FILE */}
          {activeTab === 'upload' && (
            <div className="space-y-4">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={handleFileChange}
                className="hidden"
              />

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragOver(true);
                }}
                onDragLeave={() => setIsDragOver(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`p-6 rounded-2xl border-2 border-dashed transition-all flex flex-col items-center justify-center text-center cursor-pointer ${
                  isDragOver
                    ? 'border-indigo-500 bg-indigo-50/50'
                    : 'border-slate-200 hover:border-indigo-400 hover:bg-slate-50/60'
                }`}
              >
                <div className="w-12 h-12 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center mb-3">
                  {isProcessing ? (
                    <Loader2 className="w-6 h-6 animate-spin" />
                  ) : (
                    <UploadCloud className="w-6 h-6" />
                  )}
                </div>

                <p className="text-sm font-semibold text-slate-800">
                  {isProcessing ? 'Optimizing photo...' : 'Drag & drop your photo here'}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  or <span className="text-indigo-600 font-semibold underline">Browse Files</span> from your device
                </p>
                <p className="text-[11px] text-slate-400 mt-3">
                  PNG, JPG, WebP, GIF up to 5MB (Auto-cropped to 400×400)
                </p>
              </div>
            </div>
          )}

          {/* TAB 2: WEB IMAGE URL */}
          {activeTab === 'url' && (
            <div className="space-y-3">
              <label className="block text-xs font-semibold text-slate-700">
                Direct Image Link (HTTPS)
              </label>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="https://avatars.githubusercontent.com/u/..."
                  className="flex-1 px-3.5 py-2 rounded-xl text-xs bg-white border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
                />
                <button
                  type="button"
                  onClick={handleUrlApply}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 transition-colors"
                >
                  Preview
                </button>
              </div>
              <p className="text-[11px] text-slate-400">
                Paste a public link from GitHub, LinkedIn, university lab site, or Gravatar.
              </p>
            </div>
          )}

          {/* TAB 3: ACADEMIC PRESETS */}
          {activeTab === 'presets' && (
            <div className="space-y-2">
              <p className="text-xs text-slate-600">
                Select a verified scholarly silhouette or research icon:
              </p>
              <div className="grid grid-cols-3 gap-3 pt-1">
                {ACADEMIC_PRESETS.map((preset) => {
                  const isSelected = previewUrl === preset.svg;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setPreviewUrl(preset.svg);
                        setErrorMessage(null);
                      }}
                      className={`p-3 rounded-2xl border flex flex-col items-center gap-2 transition-all text-center group ${
                        isSelected
                          ? 'border-indigo-600 bg-indigo-50/50 shadow-xs ring-2 ring-indigo-500/20'
                          : 'border-slate-200 hover:border-indigo-300 hover:bg-slate-50'
                      }`}
                    >
                      <div className="w-14 h-14 rounded-full overflow-hidden shadow-xs border border-slate-100 group-hover:scale-105 transition-transform">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={preset.svg}
                          alt={preset.label}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <span className="text-[11px] font-semibold text-slate-700 leading-tight">
                        {preset.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* LIVE CIRCULAR PREVIEW */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="relative w-16 h-16 rounded-full overflow-hidden border-2 border-indigo-100 bg-slate-100 shrink-0 shadow-xs flex items-center justify-center">
                {previewUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={previewUrl}
                    alt="Active preview"
                    className="w-full h-full object-cover"
                    onError={() => {
                      setErrorMessage('Could not load image preview. Please check the URL or file.');
                    }}
                  />
                ) : (
                  <User className="w-8 h-8 text-slate-400" />
                )}
              </div>
              <div>
                <p className="text-xs font-bold text-slate-800">
                  {previewUrl ? 'Photo Selected' : 'No Photo Selected'}
                </p>
                <p className="text-[11px] text-slate-500">
                  {previewUrl ? 'Will be displayed on CV and Portfolio' : 'Using default monogram'}
                </p>
              </div>
            </div>

            {previewUrl && (
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Remove</span>
              </button>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 bg-slate-50/80 border-t border-slate-100 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-100 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition-all"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Apply Photo</span>
          </button>
        </div>
      </div>
    </div>
  );
}

interface ProfilePhotoPickerProps {
  photoUrl?: string;
  onPhotoChange: (newUrl: string) => void;
  error?: string;
}

export function ProfilePhotoPicker({
  photoUrl,
  onPhotoChange,
  error,
}: ProfilePhotoPickerProps) {
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold text-slate-700 flex items-center gap-1.5">
        <Camera className="w-3.5 h-3.5 text-indigo-600" />
        <span>Researcher Profile Photo</span>
      </label>

      <div className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/50 flex flex-col sm:flex-row items-center gap-5">
        {/* Avatar Display with Camera Overlay */}
        <div
          onClick={() => setIsModalOpen(true)}
          className="relative group cursor-pointer w-20 h-20 rounded-full overflow-hidden border-2 border-white shadow-md ring-2 ring-slate-200 hover:ring-indigo-500 shrink-0 transition-all"
          title="Click to change photo"
        >
          {photoUrl ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={photoUrl}
              alt="Researcher Avatar"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform"
            />
          ) : (
            <div className="w-full h-full bg-indigo-100 text-indigo-600 flex items-center justify-center">
              <User className="w-9 h-9" />
            </div>
          )}

          {/* Hover Overlay */}
          <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white text-[10px] font-semibold gap-1">
            <Camera className="w-4 h-4" />
            <span>Change</span>
          </div>
        </div>

        {/* Controls & Description */}
        <div className="flex-1 text-center sm:text-left space-y-1.5">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-800 hover:border-indigo-300 hover:bg-indigo-50/40 transition-all shadow-2xs cursor-pointer"
            >
              <UploadCloud className="w-3.5 h-3.5 text-indigo-600" />
              <span>{photoUrl ? 'Change Photo' : 'Upload Researcher Photo'}</span>
            </button>

            {photoUrl && (
              <button
                type="button"
                onClick={() => onPhotoChange('')}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 border border-rose-200/60 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Remove</span>
              </button>
            )}
          </div>

          <p className="text-[11px] text-slate-500 leading-relaxed">
            Click to upload a high-res photo, drop an image file, paste a link, or pick an academic icon. Auto-optimized for CVs &amp; portfolios.
          </p>
        </div>
      </div>

      {error && <p className="text-xs text-rose-500 mt-1">{error}</p>}

      <MediaPickerModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        currentPhotoUrl={photoUrl}
        onSelectPhoto={onPhotoChange}
      />
    </div>
  );
}
