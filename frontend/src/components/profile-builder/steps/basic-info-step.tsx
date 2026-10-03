'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  User,
  Globe,
  Tag,
  X,
  Loader2,
  ArrowRight,
  Mail,
  Phone,
  MapPin,
} from 'lucide-react';
import { PhotoUploader } from '../photo-uploader';
import { basicInfoSchema, type BasicInfoFormValues } from '@/lib/validations/profile-schemas';
import type { StudentProfileData, UpdateBasicInfoPayload } from '@/types/profile';
import { useAuthStore } from '@/store/auth-store';

function LinkedinIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24">
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9h2.79v8.37H6.46v-8.37M7.86 6.37a1.62 1.62 0 1 0 0 3.24 1.62 1.62 0 0 0 0-3.24" />
    </svg>
  );
}

function GithubIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
      />
    </svg>
  );
}

interface BasicInfoStepProps {
  profile?: StudentProfileData;
  onSave: (payload: UpdateBasicInfoPayload) => Promise<unknown>;
  onNext: () => void;
  syncTimeText?: string;
  isSaving?: boolean;
}

export function BasicInfoStep({
  profile,
  onSave,
  onNext,
  syncTimeText = 'just now',
  isSaving = false,
}: BasicInfoStepProps) {
  const [skillInput, setSkillInput] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const { user } = useAuthStore();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<BasicInfoFormValues>({
    resolver: zodResolver(basicInfoSchema),
    defaultValues: {
      headline: profile?.headline || '',
      bio: profile?.bio || '',
      photoUrl: profile?.photoUrl || '',
      linkedinUrl: profile?.linkedinUrl || '',
      githubUrl: profile?.githubUrl || '',
      websiteUrl: profile?.websiteUrl || '',
      phone: profile?.phone || '',
      address: profile?.address || '',
      skills: profile?.skills || [],
    },
  });

  const bioValue = watch('bio') || '';
  const skillsValue = watch('skills') || [];
  const photoUrlValue = watch('photoUrl') || '';

  const handleAddSkill = () => {
    const trimmed = skillInput.trim();
    if (!trimmed) return;
    if (!skillsValue.includes(trimmed)) {
      setValue('skills', [...skillsValue, trimmed], { shouldDirty: true });
    }
    setSkillInput('');
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setValue(
      'skills',
      skillsValue.filter((s) => s !== skillToRemove),
      { shouldDirty: true }
    );
  };

  const handleFormSubmit = async (values: BasicInfoFormValues) => {
    try {
      setSubmitting(true);
      await onSave({
        headline: values.headline || undefined,
        bio: values.bio || undefined,
        photoUrl: values.photoUrl || undefined,
        linkedinUrl: values.linkedinUrl || undefined,
        githubUrl: values.githubUrl || undefined,
        websiteUrl: values.websiteUrl || undefined,
        phone: values.phone || undefined,
        address: values.address || undefined,
        skills: values.skills,
      });
      onNext();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
      {/* Integrated Card Header */}
      <div className="px-6 py-5 border-b border-slate-100">
        <h2 className="text-lg font-bold text-slate-900 tracking-tight">
          Researcher Identity &amp; Positioning
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          Establish your academic positioning, contact handles, bio, and primary technical skill tags.
        </p>
      </div>

      {/* Card Body with Cleanly Aligned Form Fields */}
      <div className="p-6 space-y-6">
        {/* Personal & Contact Information */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Personal &amp; Contact Information
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Full Name (read-only from account) */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-indigo-600" />
                <span>Full Name</span>
              </label>
              <input
                type="text"
                value={user?.name || ''}
                disabled
                className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 border border-slate-200 text-slate-500 cursor-not-allowed"
              />
              <p className="text-[10px] text-slate-400 mt-1">Synced from your account settings</p>
            </div>

            {/* Email (read-only from account) */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-indigo-600" />
                <span>Email Address</span>
              </label>
              <input
                type="email"
                value={user?.email || ''}
                disabled
                className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 border border-slate-200 text-slate-500 cursor-not-allowed"
              />
              <p className="text-[10px] text-slate-400 mt-1">Synced from your account settings</p>
            </div>

            {/* Phone Number */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-indigo-600" />
                <span>Phone Number</span>
              </label>
              <input
                type="tel"
                placeholder="e.g. +92 300 1234567"
                {...register('phone')}
                className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 transition-all"
              />
              {errors.phone && (
                <p className="text-xs text-rose-500 mt-1">{errors.phone.message}</p>
              )}
            </div>

            {/* Address */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-indigo-600" />
                <span>Address</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Wagra, Be Pocha, Balochistan"
                {...register('address')}
                className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 transition-all"
              />
              {errors.address && (
                <p className="text-xs text-rose-500 mt-1">{errors.address.message}</p>
              )}
            </div>
          </div>
        </div>

        <div className="border-t border-slate-100" />

        {/* Academic Headline */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
            <User className="w-3.5 h-3.5 text-indigo-600" />
            <span>Academic Headline</span>
          </label>
          <input
            type="text"
            placeholder="e.g. PhD Candidate in AI Systems @ MIT CSAIL • Machine Learning Researcher"
            {...register('headline')}
            className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 transition-all"
          />
          {errors.headline && (
            <p className="text-xs text-rose-500 mt-1">{errors.headline.message}</p>
          )}
        </div>

        {/* Bio with Char Counter */}
        <div>
          <div className="flex justify-between items-center mb-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              Scholarly Bio &amp; Research Statement
            </label>
            <span
              className={`text-xs font-mono ${
                bioValue.length > 1000 ? 'text-rose-500 font-bold' : 'text-slate-400'
              }`}
            >
              {bioValue.length} / 1000 characters
            </span>
          </div>
          <textarea
            rows={4}
            placeholder="I specialize in high-performance distributed machine learning and LLM memory hierarchy optimization. My research focuses on bridging systems engineering with neural architectures..."
            {...register('bio')}
            className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 leading-relaxed resize-none transition-all"
          />
          {errors.bio && (
            <p className="text-xs text-rose-500 mt-1">{errors.bio.message}</p>
          )}
        </div>

        {/* Researcher Photo via Cloudinary Uploader */}
        <PhotoUploader
          photoUrl={photoUrlValue}
          onPhotoChange={async (newUrl) => {
            setValue('photoUrl', newUrl, { shouldDirty: true, shouldValidate: true });
            try {
              await onSave({ photoUrl: newUrl });
            } catch (err) {
              console.error('Failed to autosave photo:', err);
            }
          }}
          error={errors.photoUrl?.message}
        />

        {/* Online Handles Grid */}
        <div className="pt-2 border-t border-slate-100">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3.5">
            Web &amp; Repository Handles
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                <LinkedinIcon className="w-3.5 h-3.5 text-[#0A66C2]" />
                <span className="truncate">LinkedIn URL</span>
              </label>
              <input
                type="url"
                placeholder="https://linkedin.com/in/username"
                {...register('linkedinUrl')}
                className="w-full px-3 py-2 rounded-xl text-xs bg-white border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 transition-all"
              />
              {errors.linkedinUrl && (
                <p className="text-xs text-rose-500 mt-1">{errors.linkedinUrl.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                <GithubIcon className="w-3.5 h-3.5 text-slate-800" />
                <span className="truncate">GitHub URL</span>
              </label>
              <input
                type="url"
                placeholder="https://github.com/username"
                {...register('githubUrl')}
                className="w-full px-3 py-2 rounded-xl text-xs bg-white border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 transition-all"
              />
              {errors.githubUrl && (
                <p className="text-xs text-rose-500 mt-1">{errors.githubUrl.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-indigo-600" />
                <span className="truncate">Website / Scholar</span>
              </label>
              <input
                type="url"
                placeholder="https://yourname.github.io"
                {...register('websiteUrl')}
                className="w-full px-3 py-2 rounded-xl text-xs bg-white border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 transition-all"
              />
              {errors.websiteUrl && (
                <p className="text-xs text-rose-500 mt-1">{errors.websiteUrl.message}</p>
              )}
            </div>
          </div>
        </div>

        {/* Technical Skills Tag Input */}
        <div className="pt-2 border-t border-slate-100">
          <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
            <Tag className="w-3.5 h-3.5 text-indigo-600" />
            <span>Core Skills &amp; Methodologies</span>
          </label>

          <div className="p-3 rounded-xl bg-slate-50/80 border border-slate-200/90 space-y-2.5">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSkill();
                  }
                }}
                placeholder="Type a skill and press Enter (e.g. PyTorch, CUDA, LaTeX, Distributed Systems)"
                className="flex-1 px-3.5 py-2 text-xs rounded-lg bg-white border border-slate-200 focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 text-slate-900 placeholder:text-slate-400"
              />
              <button
                type="button"
                onClick={handleAddSkill}
                disabled={!skillInput.trim()}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-40 transition-colors shadow-2xs"
              >
                + Add
              </button>
            </div>

            {skillsValue.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {skillsValue.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-white text-indigo-700 border border-indigo-200/80 shadow-2xs"
                  >
                    <span>{skill}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSkill(skill)}
                      className="text-slate-400 hover:text-rose-600 transition-colors"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Integrated Card Footer */}
      <div className="px-6 py-4 bg-slate-50/80 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
        <span className="text-xs text-slate-400 font-medium order-last sm:order-none">
          Draft synchronized at {syncTimeText}
        </span>

        <button
          type="submit"
          disabled={submitting || isSaving}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-all shadow-sm shadow-indigo-600/25 disabled:opacity-50 ml-auto"
        >
          {submitting || isSaving ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Saving Identity...</span>
            </>
          ) : (
            <>
              <span>Save &amp; Continue to Education</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
