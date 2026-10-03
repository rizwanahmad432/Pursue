'use client';

import { useState, useId } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  GripVertical,
  Pencil,
  Trash2,
  Plus,
  BookOpen,
  Calendar,
  ExternalLink,
  CheckCircle,
  Loader2,
  ArrowLeft,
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
import { publicationSchema, type PublicationFormValues } from '@/lib/validations/profile-schemas';
import type { Publication, PublicationPayload } from '@/types/profile';

interface PublicationsStepProps {
  publications: Publication[];
  onAdd: (payload: PublicationPayload) => Promise<unknown>;
  onUpdate: (id: string, payload: Partial<PublicationPayload>) => Promise<unknown>;
  onDelete: (id: string) => Promise<unknown>;
  onBack: () => void;
  onFinish: () => void;
  syncTimeText?: string;
  isSaving?: boolean;
}

function SortablePublicationCard({
  item,
  isReorderMode,
  onEdit,
  onDelete,
}: {
  item: Publication;
  isReorderMode: boolean;
  onEdit: (item: Publication) => void;
  onDelete: (id: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: item.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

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
              <BookOpen className="w-4 h-4 text-indigo-600 shrink-0" />
              <h3 className="text-base font-bold text-slate-900 tracking-tight">
                {item.title}
              </h3>
            </div>

            <p className="text-xs font-semibold text-slate-600 mt-1">
              {item.venue ? item.venue : 'Scholarly Manuscript'}
              {item.year ? ` • ${item.year}` : ''}
            </p>

            {item.link && (
              <div className="mt-3">
                <a
                  href={item.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700 transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span className="truncate">{item.link}</span>
                </a>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onEdit(item)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-slate-100 transition-colors"
            title="Edit Publication"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(item.id)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
            title="Delete Publication"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export function PublicationsStep({
  publications,
  onAdd,
  onUpdate,
  onDelete,
  onBack,
  onFinish,
  syncTimeText = 'just now',
  isSaving = false,
}: PublicationsStepProps) {
  const dndId = useId();
  const [items, setItems] = useState<Publication[]>(publications);
  const [isReorderMode, setIsReorderMode] = useState<boolean>(false);
  const [isFormOpen, setIsFormOpen] = useState<boolean>(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);

  if (publications.length !== items.length && !isFormOpen) {
    setItems(publications);
  }

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PublicationFormValues>({
    resolver: zodResolver(publicationSchema),
    defaultValues: {
      title: '',
      venue: '',
      year: new Date().getFullYear(),
      link: '',
    },
  });

  const openNewForm = () => {
    setEditingId(null);
    reset({
      title: '',
      venue: '',
      year: new Date().getFullYear(),
      link: '',
    });
    setIsFormOpen(true);
  };

  const openEditForm = (item: Publication) => {
    setEditingId(item.id);
    reset({
      title: item.title,
      venue: item.venue || '',
      year: item.year || new Date().getFullYear(),
      link: item.link || '',
    });
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (values: PublicationFormValues) => {
    try {
      setSubmitting(true);
      const payload: PublicationPayload = {
        title: values.title,
        venue: values.venue || undefined,
        year: values.year,
        link: values.link || undefined,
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
            Publications, Preprints &amp; Papers
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Showcase peer-reviewed papers, workshop manuscripts, arXiv pre-prints, or book chapters.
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

      {/* Publications List */}
      <DndContext
        id={dndId}
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext items={items.map((i) => i.id)} strategy={verticalListSortingStrategy}>
          <div className="space-y-3.5">
            {items.map((item) => (
              <SortablePublicationCard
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
              {editingId ? 'Edit Publication Record' : 'Add New Publication Record'}
            </h3>
          </div>

          <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-slate-400" />
                <span>Paper / Manuscript Title <span className="text-rose-500">*</span></span>
              </label>
              <input
                type="text"
                placeholder="e.g. Scalable Attention Mechanics in Latent Continuous State Spaces"
                {...register('title')}
                className="w-full px-3.5 py-2 rounded-xl text-sm bg-white border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
              />
              {errors.title && (
                <p className="text-xs text-rose-500 mt-1">{errors.title.message}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Venue / Conference / Journal / Pre-print
                </label>
                <input
                  type="text"
                  placeholder="e.g. NeurIPS 2025 (Oral Presentation) or arXiv:2502.12345"
                  {...register('venue')}
                  className="w-full px-3.5 py-2 rounded-xl text-sm bg-white border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span>Publication Year</span>
                </label>
                <input
                  type="number"
                  placeholder="2025"
                  {...register('year', { valueAsNumber: true })}
                  className="w-full px-3.5 py-2 rounded-xl text-sm bg-white border border-slate-200 text-slate-900 focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                <span>Paper / DOI / arXiv URL</span>
              </label>
              <input
                type="url"
                placeholder="https://arxiv.org/abs/2502.12345"
                {...register('link')}
                className="w-full px-3.5 py-2 rounded-xl text-sm bg-white border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
              />
              {errors.link && (
                <p className="text-xs text-rose-500 mt-1">{errors.link.message}</p>
              )}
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
                    <span>Save Publication Entry</span>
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
          <span>+ Add Another Publication ({items.length}/5 Recommended)</span>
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
          <span>Back to Projects</span>
        </button>

        <span className="text-xs text-slate-400 font-medium order-last sm:order-none">
          Draft synchronized at {syncTimeText}
        </span>

        <button
          type="button"
          onClick={onFinish}
          disabled={isSaving}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-all shadow-sm shadow-emerald-600/25 disabled:opacity-50"
        >
          {isSaving ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Finalizing Dossier...</span>
            </>
          ) : (
            <>
              <CheckCircle className="w-4 h-4" />
              <span>Save &amp; Complete Dossier</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
