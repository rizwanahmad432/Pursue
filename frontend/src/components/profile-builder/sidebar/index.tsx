import { ProfileReadinessCard } from './profile-readiness-card';
import { OutreachInsightCard } from './outreach-insight-card';
import { CvPreviewCard } from './cv-preview-card';
import type { StudentProfileData } from '@/types/profile';

interface ProfileSidebarProps {
  profile?: StudentProfileData;
  studentName?: string;
}

export function ProfileSidebar({ profile, studentName }: ProfileSidebarProps) {
  return (
    <aside className="w-full space-y-5" aria-label="Profile readiness and CV preview sidebar">
      <ProfileReadinessCard profile={profile} />
      <OutreachInsightCard />
      <CvPreviewCard profile={profile} studentName={studentName} />
    </aside>
  );
}
