import { create } from 'zustand';
import type { ProfessorSearchResult } from '@/types/academic';

export interface SelectedUniversity {
  id: string;
  name: string;
  city?: string | null;
  country?: string;
  worksCount?: number;
}

interface WizardState {
  currentStep: number;
  targetDegree: string;
  targetField: string;
  targetCountry: string;
  selectedUniversity: SelectedUniversity | null;
  selectedProfessor: ProfessorSearchResult | null;

  setStep: (step: number) => void;
  setDegreeAndField: (degree: string, field: string) => void;
  setCountry: (country: string) => void;
  setSelectedUniversity: (uni: SelectedUniversity | null) => void;
  setSelectedProfessor: (prof: ProfessorSearchResult | null) => void;
  reset: () => void;
}

export const useWizardStore = create<WizardState>((set) => ({
  currentStep: 1,
  targetDegree: '',
  targetField: '',
  targetCountry: '',
  selectedUniversity: null,
  selectedProfessor: null,

  setStep: (currentStep) => set({ currentStep }),

  setDegreeAndField: (targetDegree, targetField) =>
    set({ targetDegree, targetField }),

  setCountry: (targetCountry) => set({ targetCountry }),

  setSelectedUniversity: (selectedUniversity) =>
    set({ selectedUniversity }),

  setSelectedProfessor: (selectedProfessor) =>
    set({ selectedProfessor }),

  reset: () =>
    set({
      currentStep: 1,
      targetDegree: '',
      targetField: '',
      targetCountry: '',
      selectedUniversity: null,
      selectedProfessor: null,
    }),
}));
