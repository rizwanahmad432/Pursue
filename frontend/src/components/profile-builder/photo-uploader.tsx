'use client';

import { useState, useRef, type ChangeEvent, type DragEvent } from 'react';
import {
  Camera,
  UploadCloud,
  Trash2,
  Loader2,
  AlertCircle,
  User,
} from 'lucide-react';
import axios from 'axios';
import { uploadPhoto } from '@/lib/profile-api';
import { toast } from '@/lib/toast';

interface PhotoUploaderProps {
  photoUrl?: string;
  onPhotoChange: (newUrl: string) => void;
  error?: string;
}

const MAX_PHOTO_BYTES = 10 * 1024 * 1024; // 10MB
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/jpg'];

export function PhotoUploader({
  photoUrl,
  onPhotoChange,
  error,
}: PhotoUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [isDragOver, setIsDragOver] = useState<boolean>(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const validateAndUpload = async (file: File) => {
    setLocalError(null);

    // 1. Validate file type
    if (!ALLOWED_IMAGE_TYPES.includes(file.type.toLowerCase()) && !file.type.startsWith('image/')) {
      setLocalError('Invalid file type. Please upload an image (JPEG, PNG, WebP, or GIF).');
      return;
    }

    // 2. Validate file size (10MB)
    if (file.size > MAX_PHOTO_BYTES) {
      setLocalError(`Photo size is ${(file.size / (1024 * 1024)).toFixed(1)}MB. Maximum allowed size is 10MB.`);
      return;
    }

    try {
      setIsUploading(true);
      const res = await uploadPhoto(file);
      onPhotoChange(res.photoUrl);
      toast.success('Profile photo uploaded successfully');
    } catch (err: unknown) {
      let msg = 'Failed to upload profile photo to Cloudinary';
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

  const handleRemove = () => {
    setLocalError(null);
    onPhotoChange('');
    toast.info('Profile photo removed');
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold text-slate-700 flex items-center gap-1.5">
        <Camera className="w-3.5 h-3.5 text-indigo-600" />
        <span>Profile Photo</span>
        <span className="text-[11px] font-normal text-slate-400">
          (JPEG, PNG, WebP • Max 10MB)
        </span>
      </label>

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Upload & Drag-and-drop Card */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`p-4 rounded-2xl border-2 transition-all flex flex-col sm:flex-row items-center gap-5 ${
          isDragOver
            ? 'border-indigo-500 bg-indigo-50/60 ring-2 ring-indigo-500/20'
            : 'border-slate-200/90 bg-slate-50/50 hover:bg-slate-50/80 hover:border-slate-300'
        }`}
      >
        {/* Avatar Display */}
        <div
          onClick={() => !isUploading && fileInputRef.current?.click()}
          className="relative group cursor-pointer w-20 h-20 rounded-full overflow-hidden border-2 border-white shadow-md ring-2 ring-slate-200 hover:ring-indigo-500 shrink-0 transition-all bg-white"
          title="Click to choose a photo"
        >
          {photoUrl ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={photoUrl}
              alt="Researcher Avatar"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform"
            />
          ) : (
            <div className="w-full h-full bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <User className="w-9 h-9 text-indigo-400" />
            </div>
          )}

          {/* Hover / Loading Overlay */}
          <div
            className={`absolute inset-0 bg-slate-900/50 transition-opacity flex flex-col items-center justify-center text-white text-[10px] font-semibold gap-1 ${
              isUploading
                ? 'opacity-100'
                : 'opacity-0 group-hover:opacity-100'
            }`}
          >
            {isUploading ? (
              <Loader2 className="w-5 h-5 animate-spin text-white" />
            ) : (
              <>
                <Camera className="w-4 h-4" />
                <span>Upload</span>
              </>
            )}
          </div>
        </div>

        {/* Action Controls & Description */}
        <div className="flex-1 text-center sm:text-left space-y-2">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
            <button
              type="button"
              disabled={isUploading}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-800 hover:border-indigo-400 hover:bg-indigo-50/40 transition-all shadow-2xs cursor-pointer disabled:opacity-50"
            >
              {isUploading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-600" />
              ) : (
                <UploadCloud className="w-3.5 h-3.5 text-indigo-600" />
              )}
              <span>{isUploading ? 'Uploading to Cloudinary...' : photoUrl ? 'Change Photo' : 'Upload Photo'}</span>
            </button>

            {photoUrl && !isUploading && (
              <button
                type="button"
                onClick={handleRemove}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 border border-rose-200/60 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Remove</span>
              </button>
            )}
          </div>

          <p className="text-[11px] text-slate-500 leading-relaxed">
            Drag and drop an image file here or click to browse. Photos are stored securely in Cloudinary and synchronized with your CV &amp; portfolio.
          </p>
        </div>
      </div>

      {/* Inline Errors */}
      {(localError || error) && (
        <div className="flex items-center gap-1.5 text-xs text-rose-600 mt-1 animate-in fade-in">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{localError || error}</span>
        </div>
      )}
    </div>
  );
}
