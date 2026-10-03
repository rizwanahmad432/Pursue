import { z } from 'zod';

const optionalUrl = z
  .string()
  .trim()
  .refine(
    (val) => !val || /^https?:\/\/.+/i.test(val),
    { message: 'Must be a valid URL starting with http:// or https://' }
  )
  .optional()
  .or(z.literal(''));

const optionalPhotoUrl = z
  .string()
  .trim()
  .refine(
    (val) =>
      !val ||
      /^https?:\/\/.+/i.test(val) ||
      /^data:image\/[a-zA-Z0-9+.-]+;base64,.+/i.test(val) ||
      val.startsWith('blob:'),
    { message: 'Must be a valid image URL or image file' }
  )
  .optional()
  .or(z.literal(''));

export const basicInfoSchema = z.object({
  headline: z.string().max(160, 'Headline must be under 160 characters').optional().or(z.literal('')),
  bio: z.string().max(1000, 'Bio must be under 1000 characters').optional().or(z.literal('')),
  photoUrl: optionalPhotoUrl,
  linkedinUrl: optionalUrl,
  githubUrl: optionalUrl,
  websiteUrl: optionalUrl,
  phone: z.string().max(20, 'Phone must be under 20 characters').optional().or(z.literal('')),
  address: z.string().max(300, 'Address must be under 300 characters').optional().or(z.literal('')),
  skills: z.array(z.string()),
});

export type BasicInfoFormValues = z.infer<typeof basicInfoSchema>;

export const educationSchema = z.object({
  institution: z.string().min(1, 'Institution is required'),
  degree: z.string().min(1, 'Degree is required'),
  fieldOfStudy: z.string().optional().or(z.literal('')),
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().optional().or(z.literal('')),
  isCurrentlyStudying: z.boolean(),
  description: z.string().max(1000, 'Description must be under 1000 characters').optional().or(z.literal('')),
});

export type EducationFormValues = z.infer<typeof educationSchema>;

export const experienceSchema = z.object({
  company: z.string().min(1, 'Company / Organization is required'),
  role: z.string().min(1, 'Role / Position is required'),
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().optional().or(z.literal('')),
  isCurrentlyWorking: z.boolean(),
  description: z.string().max(1000, 'Description must be under 1000 characters').optional().or(z.literal('')),
});

export type ExperienceFormValues = z.infer<typeof experienceSchema>;

export const projectSchema = z.object({
  title: z.string().min(1, 'Project title is required'),
  organization: z.string().optional().or(z.literal('')),
  statusBadge: z.string().optional().or(z.literal('')),
  startDate: z.string().optional().or(z.literal('')),
  endDate: z.string().optional().or(z.literal('')),
  isOngoing: z.boolean(),
  description: z.string().max(500, 'Description cannot exceed 500 characters').optional().or(z.literal('')),
  techStack: z.array(z.string()),
  projectUrl: optionalUrl,
});

export type ProjectFormValues = z.infer<typeof projectSchema>;

export const publicationSchema = z.object({
  title: z.string().min(1, 'Publication title is required'),
  venue: z.string().optional().or(z.literal('')),
  year: z.number().optional(),
  link: optionalUrl,
});

export type PublicationFormValues = z.infer<typeof publicationSchema>;
