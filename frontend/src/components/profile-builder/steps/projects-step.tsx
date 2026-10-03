'use client';

import { useState, useId } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  GripVertical,
  Pencil,
  Trash2,
  Plus,
  ExternalLink,
  Calendar,
  Building2,
  Tag,
  X,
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
import { projectSchema, type ProjectFormValues } from '@/lib/validations/profile-schemas';
import type { Project, ProjectPayload } from '@/types/profile';

interface ProjectsStepProps {
  projects: Project[];
  onAdd: (payload: ProjectPayload) => Promise<unknown>;
  onUpdate: (id: string, payload: Partial<ProjectPayload>) => Promise<unknown>;
  onDelete: (id: string) => Promise<unknown>;
  onBack: () => void;
  onNext: () => void;
  syncTimeText?: string;
  isSaving?: boolean;
}

// ─── Sortable Card Component ──────────────────────────────────────────────────

function SortableProjectCard({
  project,
  isReorderMode,
  onEdit,
  onDelete,
}: {
  project: Project;
  isReorderMode: boolean;
  onEdit: (project: Project) => void;
  onDelete: (id: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: project.id });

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
          {/* Drag Handle */}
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
            {/* Title & Status Badge */}
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <h3 className="text-base font-bold text-slate-900 tracking-tight">
                {project.title}
              </h3>
              {project.statusBadge && (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200/80">
                  {project.statusBadge}
                </span>
              )}
            </div>

            {/* Description */}
            {project.description && (
              <p className="text-sm text-slate-600 mt-2 leading-relaxed whitespace-pre-line">
                {project.description}
              </p>
            )}

            {/* Tech Stack Chips */}
            {project.techStack && project.techStack.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-3.5">
                {project.techStack.map((tech, idx) => (
                  <span
                    key={`${tech}-${idx}`}
                    className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200/60"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            )}

            {/* Link if provided */}
            {project.projectUrl && (
              <div className="mt-3.5">
                <a
                  href={project.projectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700 transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span className="truncate">{project.projectUrl}</span>
                </a>
              </div>
            )}
          </div>
        </div>

        {/* Action icons */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onEdit(project)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-slate-100 transition-colors"
            title="Edit Project"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(project.id)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
            title="Delete Project"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Projects Step Component ─────────────────────────────────────────────

export function ProjectsStep({
  projects,
  onAdd,
  onUpdate,
  onDelete,
  onBack,
  onNext,
  syncTimeText = 'just now',
  isSaving = false,
}: ProjectsStepProps) {
  const dndId = useId();
  const [items, setItems] = useState<Project[]>(projects);
  const [isReorderMode, setIsReorderMode] = useState<boolean>(false);
  const [isFormOpen, setIsFormOpen] = useState<boolean>(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [tagInput, setTagInput] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);

  // Sync items when projects prop updates
  if (projects.length !== items.length && !isFormOpen) {
    setItems(projects);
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
    setValue,
    formState: { errors },
  } = useForm<ProjectFormValues>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      title: '',
      organization: '',
      statusBadge: 'Active Lead',
      description: '',
      startDate: '',
      endDate: '',
      isOngoing: false,
      techStack: [],
      projectUrl: '',
    },
  });

  const descriptionValue = watch('description') || '';
  const isOngoingValue = watch('isOngoing');
  const techStackValue = watch('techStack') || [];

  const openNewForm = () => {
    setEditingId(null);
    reset({
      title: '',
      organization: '',
      statusBadge: 'Active Lead',
      description: '',
      startDate: '',
      endDate: '',
      isOngoing: false,
      techStack: [],
      projectUrl: '',
    });
    setTagInput('');
    setIsFormOpen(true);
  };

  const openEditForm = (p: Project) => {
    setEditingId(p.id);
    reset({
      title: p.title,
      organization: '',
      statusBadge: p.statusBadge || 'Active Lead',
      description: p.description || '',
      startDate: '',
      endDate: '',
      isOngoing: false,
      techStack: p.techStack || [],
      projectUrl: p.projectUrl || '',
    });
    setTagInput('');
    setIsFormOpen(true);
  };

  const handleAddTag = () => {
    const trimmed = tagInput.trim();
    if (!trimmed) return;
    if (!techStackValue.includes(trimmed)) {
      setValue('techStack', [...techStackValue, trimmed]);
    }
    setTagInput('');
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setValue(
      'techStack',
      techStackValue.filter((t) => t !== tagToRemove)
    );
  };

  const handleFormSubmit = async (values: ProjectFormValues) => {
    try {
      setSubmitting(true);
      const payload: ProjectPayload = {
        title: values.title,
        description: values.description || undefined,
        techStack: values.techStack,
        projectUrl: values.projectUrl || undefined,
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
        const newArr = arrayMove(prev, oldIndex, newIndex);
        // TODO: persist order field to backend once ordering endpoint/schema is modeled
        return newArr;
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Section Header Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 tracking-tight">
            Curated Research Projects
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Highlight high-impact research, codebases, engineering artifacts, and systems you have built.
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

      {/* Projects List */}
      <DndContext
        id={dndId}
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext items={items.map((i) => i.id)} strategy={verticalListSortingStrategy}>
          <div className="space-y-3.5">
            {items.map((project) => (
              <SortableProjectCard
                key={project.id}
                project={project}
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
              {editingId ? 'Edit Research Project' : 'Add New Research Project'}
            </h3>
          </div>

          <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-5">
            {/* Project Title & Organization */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Project Title <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Distributed LLM Memory Engine"
                  {...register('title')}
                  className="w-full px-3.5 py-2 rounded-xl text-sm bg-white border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
                />
                {errors.title && (
                  <p className="text-xs text-rose-500 mt-1">{errors.title.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-slate-400" />
                  <span>Organization / Lab / Course</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. MIT CSAIL / EECS 6.824"
                  {...register('organization')}
                  className="w-full px-3.5 py-2 rounded-xl text-sm bg-white border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
                />
              </div>
            </div>

            {/* Status Pill & Dates */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Status Pill
                </label>
                <input
                  type="text"
                  placeholder="e.g. Active Lead, Pre-print"
                  {...register('statusBadge')}
                  className="w-full px-3.5 py-2 rounded-xl text-sm bg-white border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span>Start Date</span>
                </label>
                <input
                  type="date"
                  {...register('startDate')}
                  className="w-full px-3.5 py-2 rounded-xl text-sm bg-white border border-slate-200 text-slate-900 focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-slate-700">
                    End Date
                  </label>
                  <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      {...register('isOngoing')}
                      className="rounded text-indigo-600 focus:ring-indigo-500 w-3.5 h-3.5"
                    />
                    <span>Ongoing (Present)</span>
                  </label>
                </div>
                <input
                  type="date"
                  disabled={isOngoingValue}
                  {...register('endDate')}
                  className="w-full px-3.5 py-2 rounded-xl text-sm bg-white border border-slate-200 text-slate-900 disabled:bg-slate-100 disabled:text-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
                />
              </div>
            </div>

            {/* Project Description with Char Counter & Tip */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  Project Description
                </label>
                <span
                  className={`text-xs font-mono ${
                    descriptionValue.length > 500 ? 'text-rose-500 font-bold' : 'text-slate-400'
                  }`}
                >
                  {descriptionValue.length} / 500 characters
                </span>
              </div>
              <textarea
                rows={3}
                placeholder="Architected a novel multi-GPU memory pooling engine using unified virtual address spaces..."
                {...register('description')}
                className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 leading-relaxed resize-none"
              />
              <p className="mt-1.5 text-xs text-slate-400 italic">
                Tip: Quantify your results (e.g., &quot;achieved 4.2x throughput speedup using custom CUDA kernels&quot;).
              </p>
              {errors.description && (
                <p className="text-xs text-rose-500 mt-1">{errors.description.message}</p>
              )}
            </div>

            {/* Tech Stack Chip Input */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-slate-400" />
                <span>Tech Stack &amp; Methodologies</span>
              </label>

              <div className="flex flex-wrap items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                {techStackValue.map((tech) => (
                  <span
                    key={tech}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-white text-indigo-700 border border-indigo-200/80 shadow-2xs"
                  >
                    <span>{tech}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(tech)}
                      className="hover:text-rose-500 transition-colors"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}

                <div className="inline-flex items-center gap-1.5">
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddTag();
                      }
                    }}
                    placeholder="+ Add tag (e.g. PyTorch)"
                    className="px-2 py-1 text-xs bg-transparent border-0 focus:outline-none text-slate-900 placeholder:text-slate-400 min-w-[140px]"
                  />
                  {tagInput.trim() && (
                    <button
                      type="button"
                      onClick={handleAddTag}
                      className="px-2 py-0.5 rounded text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 transition-colors"
                    >
                      Add
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Link URL */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                <span>Project / Repository / Paper Link URL</span>
              </label>
              <input
                type="url"
                placeholder="https://github.com/your-username/distributed-memory-engine"
                {...register('projectUrl')}
                className="w-full px-3.5 py-2 rounded-xl text-sm bg-white border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
              />
              {errors.projectUrl && (
                <p className="text-xs text-rose-500 mt-1">{errors.projectUrl.message}</p>
              )}
            </div>

            {/* Form Action Buttons */}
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
                    <span>Save Project Entry</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      ) : (
        /* "+ Add Another Project (N/5 Recommended)" ghost button */
        <button
          type="button"
          onClick={openNewForm}
          className="w-full py-4 rounded-2xl border-2 border-dashed border-slate-200/90 hover:border-indigo-300 hover:bg-indigo-50/20 transition-all flex items-center justify-center gap-2 text-xs font-bold text-indigo-700 cursor-pointer group"
        >
          <div className="w-6 h-6 rounded-full bg-indigo-50 group-hover:bg-indigo-100 text-indigo-600 flex items-center justify-center transition-colors">
            <Plus className="w-3.5 h-3.5" />
          </div>
          <span>+ Add Another Project ({items.length}/5 Recommended)</span>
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
          <span>Back to Experience</span>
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
              <span>Save &amp; Continue to Publications</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
