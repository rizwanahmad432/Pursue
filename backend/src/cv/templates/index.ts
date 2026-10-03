import { CvData } from './template.types';
import { renderMinimalCv } from './minimal.template';
import { renderAcademicCv } from './academic.template';
import { renderModernCv } from './modern.template';
import { renderCompactCv } from './compact.template';

export * from './template.types';
export * from './template.utils';
export * from './minimal.template';
export * from './academic.template';
export * from './modern.template';
export * from './compact.template';

export function renderCvByTheme(themeName: string, data: CvData): string {
  const normalized = (themeName || '').trim().toLowerCase();

  switch (normalized) {
    case 'academic':
      return renderAcademicCv(data);
    case 'modern':
      return renderModernCv(data);
    case 'compact':
      return renderCompactCv(data);
    case 'minimal':
    default:
      return renderMinimalCv(data);
  }
}
