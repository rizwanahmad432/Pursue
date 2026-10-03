'use client';

import { useState, useId } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  GripVertical,
  Pencil,
  Trash2,
  Plus,
  Briefcase,
  Calendar,
  Building2,
  Loader2,
  ArrowLeft,
  ArrowRight,
  Check,
} from 'lucide-react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { experienceSchema, type ExperienceFormValues } from '@/lib/validations/profile-schemas';
import type { Experience, ExperiencePayload } from '@/types/profile';

interface ExperienceStepProps {
  experience: Experience[];
  onAdd: (payload: ExperiencePayload) => Promise<unknown>;
  onUpdate: (id: string, payload: Partial<ExperiencePayload>) => Promise<unknown>;
  onDelete: (id: string) => Promise<unknown>;
  onBack: () => void;
  onNext: () => void;
  syncTimeText?: string;
  isSaving?: boolean;
}

function SortableExperienceCard({
  item,
  isReorderMode,
  onEdit,
  onDelete,
}: {
  item: Experience;
  isReorderMode: boolean;
  onEdit: (item: Experience) => void;
  onDelete: (id: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: item.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const startYear = new Date(item.startDate).toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  });
  const endYear = item.endDate
    ? new Date(item.endDate).toLocaleDateString('en-US', {
        month: 'short',
        year: 'numeric',
      })
    : 'Present';

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group relative bg-white rounded-2xl border transition-all duration-150 p-5 shadow-xs ${
        isDragging
          ? 'border-indigo-400 shadow-md ring-2 ring-indigo-500/20 z-10'
          : 'border-slate-200/90 hover:border-slate-300'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0">
          {isReorderMode && (
            <button
              type="button"
              {...attributes}
              {...listeners}
              className="mt-0.5 p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-grab active:cursor-grabbing"
              title="Drag to reorder"
            >
              <GripVertical className="w-4 h-4" />
            </button>
          )}

          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <Briefcase className="w-4 h-4 text-indigo-600 shrink-0" />
              <h3 className="text-base font-bold text-slate-900 tracking-tight truncate">
                {item.role}
              </h3>
            </div>

            <p className="text-sm font-semibold text-slate-700">
              {item.company}
            </p>

            <p className="text-xs font-medium text-slate-500 mt-1">
              {startYear} – {endYear}
            </p>

            {item.description && (
              <p className="text-sm text-slate-600 mt-2.5 leading-relaxed whitespace-pre-line">
                {item.description}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onEdit(item)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-slate-100 transition-colors"
            title="Edit Experience"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(item.id)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
            title="Delete Experience"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export function ExperienceStep({
  experience,
  onAdd,
  onUpdate,
  onDelete,
  onBack,
  onNext,
  syncTimeText = 'just now',
  isSaving = false,
}: ExperienceStepProps) {
  const dndId = useId();
  const [items, setItems] = useState<Experience[]>(experience);
  const [isReorderMode, setIsReorderMode] = useState<boolean>(false);
  const [isFormOpen, setIsFormOpen] = useState<boolean>(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);

  if (experience.length !== items.length && !isFormOpen) {
    setItems(experience);
  }

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<ExperienceFormValues>({
    resolver: zodResolver(experienceSchema),
    defaultValues: {
      company: '',
      role: '',
      startDate: '',
      endDate: '',
      isCurrentlyWorking: false,
      description: '',
    },
  });

  const isCurrentlyWorkingValue = watch('isCurrentlyWorking');

  const openNewForm = () => {
    setEditingId(null);
    reset({
      company: '',
      role: '',
      startDate: '',
      endDate: '',
      isCurrentlyWorking: false,
      description: '',
    });
    setIsFormOpen(true);
  };

  const openEditForm = (item: Experience) => {
    setEditingId(item.id);
    reset({
      company: item.company,
      role: item.role,
      startDate: item.startDate ? item.startDate.split('T')[0] : '',
      endDate: item.endDate ? item.endDate.split('T')[0] : '',
      isCurrentlyWorking: !item.endDate,
      description: item.description || '',
    });
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (values: ExperienceFormValues) => {
    try {
      setSubmitting(true);
      const payload: ExperiencePayload = {
        company: values.company,
        role: values.role,
        startDate: values.startDate,
        endDate: values.isCurrentlyWorking ? undefined : values.endDate || undefined,
        description: values.description || undefined,
      };

      if (editingId) {
        await onUpdate(editingId, payload);
      } else {
        await onAdd(payload);
      }
      setIsFormOpen(false);
      setEditingId(null);
      reset();
    } finally {
      setSubmitting(false);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setItems((prev) => {
        const oldIndex = prev.findIndex((i) => i.id === active.id);
        const newIndex = prev.findIndex((i) => i.id === over.id);
        return arrayMove(prev, oldIndex, newIndex);
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Section Header Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 tracking-tight">
            Research &amp; Professional Experience
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            List your lab appointments, engineering internships, fellowships, or teaching roles.
          </p>
        </div>

        {items.length > 1 && (
          <button
            type="button"
            onClick={() => setIsReorderMode(!isReorderMode)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
              isReorderMode
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-indigo-300 hover:bg-white'
            }`}
          >
            <GripVertical className="w-3.5 h-3.5" />
            <span>{isReorderMode ? 'Done Reordering' : 'Drag to Reorder'}</span>
          </button>
        )}
      </div>

      {/* Experience List */}
      <DndContext
        id={dndId}
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext items={items.map((i) => i.id)} strategy={verticalListSortingStrategy}>
          <div className="space-y-3.5">
            {items.map((item) => (
              <SortableExperienceCard
                key={item.id}
                item={item}
                isReorderMode={isReorderMode}
                onEdit={openEditForm}
                onDelete={onDelete}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>

      {/* Inline Add / Edit Form Card */}
      {isFormOpen ? (
        <div className="bg-white rounded-2xl border-2 border-indigo-200/90 p-6 shadow-sm animate-in fade-in-50 duration-200">
          <div className="flex items-center gap-2 pb-4 mb-5 border-b border-dashed border-indigo-200 text-indigo-700">
            <div className="w-7 h-7 rounded-lg bg-indigo-50 border border-indigo-200 flex items-center justify-center">
              <Plus className="w-4 h-4 text-indigo-600" />
            </div>
            <h3 className="text-base font-bold text-slate-900">
              {editingId ? 'Edit Experience Appointment' : 'Add New Experience Appointment'}
            </h3>
          </div>

          <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-slate-400" />
                  <span>Company / Organization / Lab <span className="text-rose-500">*</span></span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Berkeley AI Research (BAIR)"
                  {...register('company')}
                  className="w-full px-3.5 py-2 rounded-xl text-sm bg-white border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
                />
                {errors.company && (
                  <p className="text-xs text-rose-500 mt-1">{errors.company.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                  <span>Role / Research Position <span className="text-rose-500">*</span></span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Graduate Student Researcher"
                  {...register('role')}
                  className="w-full px-3.5 py-2 rounded-xl text-sm bg-white border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
                />
                {errors.role && (
                  <p className="text-xs text-rose-500 mt-1">{errors.role.message}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span>Start Date <span className="text-rose-500">*</span></span>
                </label>
                <input
                  type="date"
                  {...register('startDate')}
                  className="w-full px-3.5 py-2 rounded-xl text-sm bg-white border border-slate-200 text-slate-900 focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
                />
                {errors.startDate && (
                  <p className="text-xs text-rose-500 mt-1">{errors.startDate.message}</p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-slate-700">
                    End Date
                  </label>
                  <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      {...register('isCurrentlyWorking')}
                      className="rounded text-indigo-600 focus:ring-indigo-500 w-3.5 h-3.5"
                    />
                    <span>Currently working</span>
                  </label>
                </div>
                <input
                  type="date"
                  disabled={isCurrentlyWorkingValue}
                  {...register('endDate')}
                  className="w-full px-3.5 py-2 rounded-xl text-sm bg-white border border-slate-200 text-slate-900 disabled:bg-slate-100 disabled:text-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Key Contributions &amp; Scope
              </label>
              <textarea
                rows={3}
                placeholder="Led distributed model parallel training experiments on 64 H100 GPUs, reducing synchronization overhead by 31%..."
                {...register('description')}
                className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 leading-relaxed resize-none"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  setIsFormOpen(false);
                  setEditingId(null);
                  reset();
                }}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white transition-colors shadow-sm disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Saving Entry...</span>
                  </>
                ) : (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Save Experience Entry</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={openNewForm}
          className="w-full py-4 rounded-2xl border-2 border-dashed border-slate-200/90 hover:border-indigo-300 hover:bg-indigo-50/20 transition-all flex items-center justify-center gap-2 text-xs font-bold text-indigo-700 cursor-pointer group"
        >
          <div className="w-6 h-6 rounded-full bg-indigo-50 group-hover:bg-indigo-100 text-indigo-600 flex items-center justify-center transition-colors">
            <Plus className="w-3.5 h-3.5" />
          </div>
          <span>+ Add Another Experience ({items.length}/5 Recommended)</span>
        </button>
      )}

      {/* Bottom Bar Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 px-6 py-4 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors shadow-2xs"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Education</span>
        </button>

        <span className="text-xs text-slate-400 font-medium order-last sm:order-none">
          Draft synchronized at {syncTimeText}
        </span>

        <button
          type="button"
          onClick={onNext}
          disabled={isSaving}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-all shadow-sm shadow-indigo-600/25 disabled:opacity-50"
        >
          {isSaving ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Saving...</span>
            </>
          ) : (
            <>
              <span>Save &amp; Continue to Projects</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
