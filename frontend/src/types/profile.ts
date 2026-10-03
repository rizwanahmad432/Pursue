export interface Education {
  id: string;
  studentProfileId: string;
  institution: string;
  degree: string;
  fieldOfStudy?: string | null;
  startDate: string;
  endDate?: string | null;
  description?: string | null;
  createdAt?: string;
  updatedAt?: string;
  order?: number;
}

export interface Experience {
  id: string;
  studentProfileId: string;
  company: string;
  role: string;
  startDate: string;
  endDate?: string | null;
  description?: string | null;
  createdAt?: string;
  updatedAt?: string;
  order?: number;
}

export interface Project {
  id: string;
  studentProfileId: string;
  title: string;
  description?: string | null;
  techStack: string[];
  projectUrl?: string | null;
  statusBadge?: string | null;
  createdAt?: string;
  updatedAt?: string;
  order?: number;
}

export interface Publication {
  id: string;
  studentProfileId: string;
  title: string;
  venue?: string | null;
  year?: number | null;
  link?: string | null;
  createdAt?: string;
  updatedAt?: string;
  order?: number;
}

export interface StudentProfileData {
  id: string;
  studentId: string;
  headline?: string | null;
  bio?: string | null;
  photoUrl?: string | null;
  linkedinUrl?: string | null;
  githubUrl?: string | null;
  websiteUrl?: string | null;
  phone?: string | null;
  address?: string | null;
  skills: string[];
  currentStep: number;
  education: Education[];
  experience: Experience[];
  projects: Project[];
  publications: Publication[];
  targetDegree?: string | null;
  targetField?: string | null;
  targetCountry?: string | null;
  photoPublicId?: string | null;
  uploadedCvUrl?: string | null;
  uploadedCvPublicId?: string | null;
  useUploadedCv?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ParsedEducationItem {
  institution: string;
  degree: string;
  fieldOfStudy?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  description?: string | null;
}

export interface ParsedExperienceItem {
  company: string;
  role: string;
  startDate?: string | null;
  endDate?: string | null;
  description?: string | null;
}

export interface ParsedProjectItem {
  title: string;
  description?: string | null;
  techStack?: string[];
  projectUrl?: string | null;
}

export interface ParsedPublicationItem {
  title: string;
  venue?: string | null;
  year?: number | null;
  link?: string | null;
}

export interface ParsedCvData {
  headline: string | null;
  bio: string | null;
  education: ParsedEducationItem[];
  experience: ParsedExperienceItem[];
  projects: ParsedProjectItem[];
  publications: ParsedPublicationItem[];
  skills: string[];
}

export interface UpdateApplicationPreferencesPayload {
  targetDegree?: string;
  targetField?: string;
  targetCountry?: string;
}

export interface UpdateBasicInfoPayload {
  headline?: string;
  bio?: string;
  photoUrl?: string;
  linkedinUrl?: string;
  githubUrl?: string;
  websiteUrl?: string;
  phone?: string;
  address?: string;
  skills?: string[];
}

export interface EducationPayload {
  institution: string;
  degree: string;
  fieldOfStudy?: string;
  startDate: string;
  endDate?: string;
  description?: string;
}

export interface ExperiencePayload {
  company: string;
  role: string;
  startDate: string;
  endDate?: string;
  description?: string;
}

export interface ProjectPayload {
  title: string;
  description?: string;
  techStack: string[];
  projectUrl?: string;
}

export interface PublicationPayload {
  title: string;
  venue?: string;
  year?: number;
  link?: string;
}
