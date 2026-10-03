import { CvData } from './template.types';
import { formatDate, escapeHtml } from './template.utils';

export function renderModernCv(data: CvData): string {
  const educationHtml = data.education?.length
    ? `<section class="section">
        <h2 class="section-title">Education</h2>
        <div class="items-list">
          ${data.education
            .map(
              (edu) => `
            <div class="item-card">
              <div class="item-top">
                <h3 class="item-title">${escapeHtml(edu.degree)}${edu.fieldOfStudy ? `<span class="item-field"> &ndash; ${escapeHtml(edu.fieldOfStudy)}</span>` : ''}</h3>
                <span class="item-date">${formatDate(edu.startDate)} &ndash; ${formatDate(edu.endDate)}</span>
              </div>
              <div class="item-sub">${escapeHtml(edu.institution)}</div>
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
        <h2 class="section-title">Research &amp; Work Experience</h2>
        <div class="items-list">
          ${data.experience
            .map(
              (exp) => `
            <div class="item-card">
              <div class="item-top">
                <h3 class="item-title">${escapeHtml(exp.role)}</h3>
                <span class="item-date">${formatDate(exp.startDate)} &ndash; ${formatDate(exp.endDate)}</span>
              </div>
              <div class="item-sub">${escapeHtml(exp.company)}</div>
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
        <h2 class="section-title">Featured Systems &amp; Projects</h2>
        <div class="items-list">
          ${data.projects
            .map(
              (proj) => `
            <div class="item-card">
              <div class="item-top">
                <h3 class="item-title">${escapeHtml(proj.title)}</h3>
                ${
                  proj.projectUrl
                    ? `<a class="item-link" href="${escapeHtml(proj.projectUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(proj.projectUrl)}</a>`
                    : ''
                }
              </div>
              ${proj.description ? `<p class="item-desc">${escapeHtml(proj.description)}</p>` : ''}
              ${
                proj.techStack?.length
                  ? `<div class="tech-tags">
                      ${proj.techStack.map((t) => `<span class="tech-tag">${escapeHtml(t)}</span>`).join('')}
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
        <h2 class="section-title">Publications &amp; Research</h2>
        <div class="items-list">
          ${data.publications
            .map(
              (pub) => `
            <div class="item-card">
              <div class="item-top">
                <h3 class="item-title">&ldquo;${escapeHtml(pub.title)}&rdquo;</h3>
                ${pub.year ? `<span class="item-date">${pub.year}</span>` : ''}
              </div>
              <div class="item-sub">${escapeHtml(pub.venue || '')}</div>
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
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <style>
    @page {
      size: A4;
      margin: 0;
    }
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    html, body {
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: #1e293b;
      background-color: #ffffff;
      line-height: 1.5;
      font-size: 13px;
      -webkit-font-smoothing: antialiased;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .cv-layout {
      display: flex;
      min-height: 297mm;
      width: 210mm;
      margin: 0 auto;
      background: #ffffff;
    }
    /* ─── Sidebar (Left Column) ──────────────────────────── */
    .sidebar {
      width: 32%;
      background-color: #0f172a;
      color: #f8fafc;
      padding: 1.75rem 1.25rem;
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
      flex-shrink: 0;
    }
    .sidebar-header {
      text-align: center;
    }
    .avatar-wrapper {
      margin: 0 auto 0.85rem auto;
      width: 86px;
      height: 86px;
      border-radius: 50%;
      overflow: hidden;
      border: 3px solid #38bdf8;
      box-shadow: 0 4px 10px rgba(0, 0, 0, 0.3);
    }
    .avatar {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .avatar-placeholder {
      width: 100%;
      height: 100%;
      background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .sidebar-title {
      font-size: 0.72rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      color: #38bdf8;
      border-bottom: 1px solid #334155;
      padding-bottom: 0.35rem;
      margin-bottom: 0.75rem;
    }
    .contact-list {
      display: flex;
      flex-direction: column;
      gap: 0.65rem;
      font-size: 0.78rem;
      color: #cbd5e1;
    }
    .contact-row {
      display: flex;
      align-items: flex-start;
      gap: 0.45rem;
      word-break: break-all;
    }
    .contact-row a {
      color: #e2e8f0;
      text-decoration: none;
      transition: color 0.15s ease;
    }
    .skills-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 0.35rem;
    }
    .skill-chip {
      font-size: 0.72rem;
      background: #1e293b;
      color: #e2e8f0;
      border: 1px solid #334155;
      padding: 0.2rem 0.55rem;
      border-radius: 4px;
      font-weight: 500;
    }
    .sidebar-bio {
      font-size: 0.775rem;
      color: #94a3b8;
      line-height: 1.55;
      text-align: justify;
    }
    /* ─── Main Content (Right Column) ────────────────────── */
    .main-content {
      width: 68%;
      padding: 1.75rem 1.65rem;
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }
    .main-header {
      border-bottom: 2px solid #e2e8f0;
      padding-bottom: 0.85rem;
    }
    .candidate-name {
      font-size: 2.25rem;
      font-weight: 800;
      color: #0f172a;
      letter-spacing: -0.03em;
      line-height: 1.12;
    }
    .candidate-headline {
      font-size: 0.95rem;
      font-weight: 600;
      color: #4f46e5;
      margin-top: 0.35rem;
    }
    .section {
      page-break-inside: auto;
    }
    .section-title {
      font-size: 0.85rem;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #0f172a;
      position: relative;
      padding-bottom: 0.3rem;
      margin-bottom: 0.85rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    .section-title::after {
      content: '';
      flex: 1;
      height: 2px;
      background: linear-gradient(90deg, #4f46e5 0%, #e2e8f0 100%);
    }
    .items-list {
      display: flex;
      flex-direction: column;
      gap: 0.85rem;
    }
    .item-card {
      page-break-inside: avoid;
      break-inside: avoid;
    }
    .item-top {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      margin-bottom: 0.15rem;
    }
    .item-title {
      font-size: 0.925rem;
      font-weight: 700;
      color: #0f172a;
    }
    .item-field {
      font-weight: 600;
      color: #475569;
    }
    .item-sub {
      font-size: 0.825rem;
      font-weight: 600;
      color: #64748b;
    }
    .item-date {
      font-size: 0.78rem;
      font-weight: 600;
      color: #64748b;
      white-space: nowrap;
      text-align: right;
    }
    .item-desc {
      font-size: 0.825rem;
      color: #334155;
      margin-top: 0.3rem;
      line-height: 1.55;
      white-space: pre-line;
    }
    .item-link {
      font-size: 0.775rem;
      color: #4f46e5;
      text-decoration: none;
      word-break: break-all;
    }
    .tech-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 0.3rem;
      margin-top: 0.4rem;
    }
    .tech-tag {
      font-size: 0.7rem;
      background: #f1f5f9;
      color: #475569;
      padding: 0.15rem 0.45rem;
      border-radius: 3px;
      font-weight: 600;
    }
    @media print {
      body {
        background: #ffffff;
      }
      .cv-layout {
        width: 100%;
        min-height: auto;
      }
      .sidebar {
        background-color: #0f172a !important;
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
      }
      .item-card {
        page-break-inside: avoid;
        break-inside: avoid;
      }
    }
  </style>
</head>
<body>
  <div class="cv-layout">
    <!-- Sidebar -->
    <aside class="sidebar">
      <div class="sidebar-header">
        <div class="avatar-wrapper">
          ${
            data.photoUrl
              ? `<img class="avatar" src="${escapeHtml(data.photoUrl)}" alt="${escapeHtml(data.name)}" />`
              : `<div class="avatar-placeholder"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg></div>`
          }
        </div>
      </div>

      <div>
        <h3 class="sidebar-title">Contact &amp; Links</h3>
        <div class="contact-list">
          <div class="contact-row">
            <span>✉</span>
            <span>${escapeHtml(data.email)}</span>
          </div>
          ${
            data.websiteUrl
              ? `<div class="contact-row">
                  <span>🌐</span>
                  <a href="${escapeHtml(data.websiteUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(data.websiteUrl)}</a>
                </div>`
              : ''
          }
          ${
            data.linkedinUrl
              ? `<div class="contact-row">
                  <span>🔗</span>
                  <a href="${escapeHtml(data.linkedinUrl)}" target="_blank" rel="noopener noreferrer">LinkedIn Profile</a>
                </div>`
              : ''
          }
          ${
            data.githubUrl
              ? `<div class="contact-row">
                  <span>💻</span>
                  <a href="${escapeHtml(data.githubUrl)}" target="_blank" rel="noopener noreferrer">GitHub Profile</a>
                </div>`
              : ''
          }
        </div>
      </div>

      ${
        data.skills?.length
          ? `<div>
              <h3 class="sidebar-title">Core Competencies</h3>
              <div class="skills-chips">
                ${data.skills.map((s) => `<span class="skill-chip">${escapeHtml(s)}</span>`).join('')}
              </div>
            </div>`
          : ''
      }

      ${
        data.bio
          ? `<div>
              <h3 class="sidebar-title">Profile Summary</h3>
              <p class="sidebar-bio">${escapeHtml(data.bio)}</p>
            </div>`
          : ''
      }
    </aside>

    <!-- Main Column -->
    <main class="main-content">
      <header class="main-header">
        <h1 class="candidate-name">${escapeHtml(data.name)}</h1>
        ${data.headline ? `<div class="candidate-headline">${escapeHtml(data.headline)}</div>` : ''}
      </header>

      ${educationHtml}
      ${experienceHtml}
      ${projectsHtml}
      ${publicationsHtml}
    </main>
  </div>
</body>
</html>`;
}
