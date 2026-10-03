import { CvData } from './template.types';
import { formatDate, escapeHtml } from './template.utils';

export function renderMinimalCv(data: CvData): string {
  const skillsHtml = data.skills?.length
    ? `<section class="section">
        <h2 class="section-title">Core Skills &amp; Methodologies</h2>
        <div class="skills-grid">
          ${data.skills.map((s) => `<span class="skill-chip">${escapeHtml(s)}</span>`).join('')}
        </div>
      </section>`
    : '';

  const educationHtml = data.education?.length
    ? `<section class="section">
        <h2 class="section-title">Education</h2>
        <div class="items-list">
          ${data.education
            .map(
              (edu) => `
            <div class="item-block">
              <div class="item-header">
                <div>
                  <h3 class="item-title">${escapeHtml(edu.degree)}${edu.fieldOfStudy ? `<span class="item-field"> &ndash; ${escapeHtml(edu.fieldOfStudy)}</span>` : ''}</h3>
                  <div class="item-institution">${escapeHtml(edu.institution)}</div>
                </div>
                <div class="item-date">
                  ${formatDate(edu.startDate)} &ndash; ${formatDate(edu.endDate)}
                </div>
              </div>
              ${edu.description ? `<p class="item-desc">${escapeHtml(edu.description)}</p>` : ''}
            </div>
          `,
            )
            .join('')}
        </div>
      </section>`
    : '';

  const experienceHtml = data.experience?.length
    ? `<section class="section">
        <h2 class="section-title">Experience &amp; Research</h2>
        <div class="items-list">
          ${data.experience
            .map(
              (exp) => `
            <div class="item-block">
              <div class="item-header">
                <div>
                  <h3 class="item-title">${escapeHtml(exp.role)}</h3>
                  <div class="item-institution">${escapeHtml(exp.company)}</div>
                </div>
                <div class="item-date">
                  ${formatDate(exp.startDate)} &ndash; ${formatDate(exp.endDate)}
                </div>
              </div>
              ${exp.description ? `<p class="item-desc">${escapeHtml(exp.description)}</p>` : ''}
            </div>
          `,
            )
            .join('')}
        </div>
      </section>`
    : '';

  const projectsHtml = data.projects?.length
    ? `<section class="section">
        <h2 class="section-title">Featured Projects &amp; Systems</h2>
        <div class="items-list">
          ${data.projects
            .map(
              (proj) => `
            <div class="item-block">
              <div class="item-header">
                <div>
                  <h3 class="item-title">${escapeHtml(proj.title)}</h3>
                  ${
                    proj.projectUrl
                      ? `<a class="item-link" href="${escapeHtml(proj.projectUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(proj.projectUrl)}</a>`
                      : ''
                  }
                </div>
              </div>
              ${proj.description ? `<p class="item-desc">${escapeHtml(proj.description)}</p>` : ''}
              ${
                proj.techStack?.length
                  ? `<div class="tech-chips">
                      ${proj.techStack.map((t) => `<span class="tech-chip">${escapeHtml(t)}</span>`).join('')}
                    </div>`
                  : ''
              }
            </div>
          `,
            )
            .join('')}
        </div>
      </section>`
    : '';

  const publicationsHtml = data.publications?.length
    ? `<section class="section">
        <h2 class="section-title">Publications &amp; Preprints</h2>
        <div class="items-list">
          ${data.publications
            .map(
              (pub) => `
            <div class="item-block">
              <div class="item-header">
                <div>
                  <h3 class="item-title">&ldquo;${escapeHtml(pub.title)}&rdquo;</h3>
                  <div class="item-institution">${escapeHtml(pub.venue || '')}</div>
                </div>
                ${pub.year ? `<div class="item-date">${pub.year}</div>` : ''}
              </div>
              ${
                pub.link
                  ? `<a class="item-link" href="${escapeHtml(pub.link)}" target="_blank" rel="noopener noreferrer">${escapeHtml(pub.link)}</a>`
                  : ''
              }
            </div>
          `,
            )
            .join('')}
        </div>
      </section>`
    : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(data.name)} - Curriculum Vitae</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
  <style>
    @page {
      size: A4;
      margin: 12mm 14mm;
    }
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    html, body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: #0f172a;
      background-color: #ffffff;
      line-height: 1.5;
      font-size: 13.5px;
      -webkit-font-smoothing: antialiased;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .cv-container {
      max-width: 780px;
      margin: 0 auto;
      padding: 0.5rem 0.5rem;
    }
    /* ─── Header ─────────────────────────────────────────── */
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      border-bottom: 2px solid #4338ca;
      padding-bottom: 1rem;
      margin-bottom: 1.25rem;
    }
    .header-main {
      flex: 1;
    }
    .header-name {
      font-size: 2.15rem;
      font-weight: 800;
      color: #0f172a;
      letter-spacing: -0.03em;
      line-height: 1.15;
    }
    .header-headline {
      font-size: 0.975rem;
      font-weight: 600;
      color: #4338ca;
      margin-top: 0.35rem;
      letter-spacing: -0.01em;
    }
    .header-contacts {
      margin-top: 0.75rem;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.6rem 1.1rem;
      font-size: 0.8rem;
      color: #475569;
    }
    .contact-item {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
    }
    .contact-link {
      color: #4338ca;
      text-decoration: none;
      font-weight: 500;
    }
    .avatar-wrapper {
      margin-left: 1.5rem;
      flex-shrink: 0;
    }
    .avatar {
      width: 76px;
      height: 76px;
      border-radius: 50%;
      object-fit: cover;
      border: 2px solid #e2e8f0;
      box-shadow: 0 2px 6px rgba(0,0,0,0.08);
    }
    .avatar-placeholder {
      width: 76px;
      height: 76px;
      border-radius: 50%;
      background: linear-gradient(135deg, #eef2ff 0%, #e0e7ff 100%);
      border: 2px solid #c7d2fe;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 2px 6px rgba(67, 56, 202, 0.08);
    }
    /* ─── Section Styling ────────────────────────────────── */
    .section {
      margin-bottom: 1.35rem;
      page-break-inside: auto;
    }
    .section-title {
      font-size: 0.85rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #4338ca;
      border-left: 3px solid #4338ca;
      padding-left: 0.5rem;
      margin-bottom: 0.9rem;
      line-height: 1.2;
    }
    .bio-text {
      font-size: 0.875rem;
      color: #334155;
      line-height: 1.6;
      text-align: justify;
    }
    /* ─── Item Blocks ────────────────────────────────────── */
    .items-list {
      display: flex;
      flex-direction: column;
      gap: 0.85rem;
    }
    .item-block {
      page-break-inside: avoid;
      break-inside: avoid;
    }
    .item-header {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      margin-bottom: 0.2rem;
    }
    .item-title {
      font-size: 0.925rem;
      font-weight: 600;
      color: #0f172a;
    }
    .item-field {
      font-weight: 500;
      color: #475569;
    }
    .item-institution {
      font-size: 0.825rem;
      font-weight: 500;
      color: #64748b;
      margin-top: 0.1rem;
    }
    .item-date {
      font-size: 0.8rem;
      color: #64748b;
      font-weight: 500;
      white-space: nowrap;
      text-align: right;
    }
    .item-desc {
      font-size: 0.85rem;
      color: #334155;
      margin-top: 0.35rem;
      line-height: 1.55;
      white-space: pre-line;
    }
    .item-link {
      font-size: 0.775rem;
      color: #4338ca;
      text-decoration: none;
      word-break: break-all;
      display: inline-block;
      margin-top: 0.15rem;
    }
    /* ─── Chips & Tags ───────────────────────────────────── */
    .tech-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 0.35rem;
      margin-top: 0.45rem;
    }
    .tech-chip {
      font-size: 0.72rem;
      background: #f1f5f9;
      color: #475569;
      padding: 0.18rem 0.5rem;
      border-radius: 4px;
      font-weight: 500;
      border: 1px solid #e2e8f0;
    }
    .skills-grid {
      display: flex;
      flex-wrap: wrap;
      gap: 0.45rem;
    }
    .skill-chip {
      font-size: 0.775rem;
      background: #f8fafc;
      border: 1px solid #cbd5e1;
      color: #1e293b;
      padding: 0.25rem 0.65rem;
      border-radius: 5px;
      font-weight: 500;
    }
    @media print {
      body {
        background: #ffffff;
      }
      .cv-container {
        max-width: 100%;
        padding: 0;
      }
      .item-block {
        page-break-inside: avoid;
        break-inside: avoid;
      }
    }
  </style>
</head>
<body>
  <div class="cv-container">
    <header class="header">
      <div class="header-main">
        <h1 class="header-name">${escapeHtml(data.name)}</h1>
        ${data.headline ? `<div class="header-headline">${escapeHtml(data.headline)}</div>` : ''}
        <div class="header-contacts">
          <div class="contact-item">✉ ${escapeHtml(data.email)}</div>
          ${data.websiteUrl ? `<div class="contact-item">🌐 <a class="contact-link" href="${escapeHtml(data.websiteUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(data.websiteUrl)}</a></div>` : ''}
          ${data.linkedinUrl ? `<div class="contact-item">🔗 <a class="contact-link" href="${escapeHtml(data.linkedinUrl)}" target="_blank" rel="noopener noreferrer">LinkedIn</a></div>` : ''}
          ${data.githubUrl ? `<div class="contact-item">💻 <a class="contact-link" href="${escapeHtml(data.githubUrl)}" target="_blank" rel="noopener noreferrer">GitHub</a></div>` : ''}
        </div>
      </div>
      <div class="avatar-wrapper">
        ${
          data.photoUrl
            ? `<img class="avatar" src="${escapeHtml(data.photoUrl)}" alt="${escapeHtml(data.name)}" />`
            : `<div class="avatar-placeholder"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#6366f1" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg></div>`
        }
      </div>
    </header>

    ${
      data.bio
        ? `<section class="section">
            <h2 class="section-title">Research Overview / Summary</h2>
            <p class="bio-text">${escapeHtml(data.bio)}</p>
          </section>`
        : ''
    }

    ${educationHtml}
    ${experienceHtml}
    ${projectsHtml}
    ${publicationsHtml}
    ${skillsHtml}
  </div>
</body>
</html>`;
}
