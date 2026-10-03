export interface CvData {
  name: string;
  email: string;
  headline?: string | null;
  bio?: string | null;
  photoUrl?: string | null;
  linkedinUrl?: string | null;
  githubUrl?: string | null;
  websiteUrl?: string | null;
  skills: string[];
  education: Array<{
    id: string;
    institution: string;
    degree: string;
    fieldOfStudy?: string | null;
    startDate: Date | string;
    endDate?: Date | string | null;
    description?: string | null;
  }>;
  experience: Array<{
    id: string;
    company: string;
    role: string;
    startDate: Date | string;
    endDate?: Date | string | null;
    description?: string | null;
  }>;
  projects: Array<{
    id: string;
    title: string;
    description?: string | null;
    techStack: string[];
    projectUrl?: string | null;
  }>;
  publications: Array<{
    id: string;
    title: string;
    venue?: string | null;
    year?: number | null;
    link?: string | null;
  }>;
}
