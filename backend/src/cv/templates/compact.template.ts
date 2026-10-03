import { CvData } from './template.types';
import { formatDate, escapeHtml } from './template.utils';

export function renderCompactCv(data: CvData): string {
  const contacts: string[] = [];
  if (data.email) contacts.push(`<span>✉ ${escapeHtml(data.email)}</span>`);
  if (data.websiteUrl)
    contacts.push(
      `<a href="${escapeHtml(data.websiteUrl)}" target="_blank" rel="noopener noreferrer">🌐 ${escapeHtml(data.websiteUrl)}</a>`,
    );
  if (data.linkedinUrl)
    contacts.push(
      `<a href="${escapeHtml(data.linkedinUrl)}" target="_blank" rel="noopener noreferrer">🔗 LinkedIn</a>`,
    );
  if (data.githubUrl)
    contacts.push(
      `<a href="${escapeHtml(data.githubUrl)}" target="_blank" rel="noopener noreferrer">💻 GitHub</a>`,
    );

  const skillsHtml = data.skills?.length
    ? `<section class="section">
        <h2 class="section-title">Technical Skills &amp; Competencies</h2>
        <div class="skills-line">
          ${data.skills.map((s) => `<span class="skill-pill">${escapeHtml(s)}</span>`).join('')}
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
              <div class="item-line">
                <div class="item-title-grp">
                  <span class="item-title">${escapeHtml(edu.degree)}${edu.fieldOfStudy ? `, ${escapeHtml(edu.fieldOfStudy)}` : ''}</span>
                  <span class="item-divider">|</span>
                  <span class="item-org">${escapeHtml(edu.institution)}</span>
                </div>
                <span class="item-date">${formatDate(edu.startDate)} &ndash; ${formatDate(edu.endDate)}</span>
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
        <h2 class="section-title">Experience &amp; Appointments</h2>
        <div class="items-list">
          ${data.experience
            .map(
              (exp) => `
            <div class="item-block">
              <div class="item-line">
                <div class="item-title-grp">
                  <span class="item-title">${escapeHtml(exp.role)}</span>
                  <span class="item-divider">|</span>
                  <span class="item-org">${escapeHtml(exp.company)}</span>
                </div>
                <span class="item-date">${formatDate(exp.startDate)} &ndash; ${formatDate(exp.endDate)}</span>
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
        <h2 class="section-title">Key Projects &amp; Software</h2>
        <div class="items-list">
          ${data.projects
            .map(
              (proj) => `
            <div class="item-block">
              <div class="item-line">
                <div class="item-title-grp">
                  <span class="item-title">${escapeHtml(proj.title)}</span>
                  ${
                    proj.projectUrl
                      ? `<a class="item-link" href="${escapeHtml(proj.projectUrl)}" target="_blank" rel="noopener noreferrer">[Link]</a>`
                      : ''
                  }
                </div>
                ${
                  proj.techStack?.length
                    ? `<span class="item-tech">${proj.techStack.map(escapeHtml).join(' • ')}</span>`
                    : ''
                }
              </div>
              ${proj.description ? `<p class="item-desc">${escapeHtml(proj.description)}</p>` : ''}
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
              <div class="item-line">
                <div class="item-title-grp">
                  <span class="item-title">&ldquo;${escapeHtml(pub.title)}&rdquo;</span>
                  ${pub.venue ? `<span class="item-org">&ndash; ${escapeHtml(pub.venue)}</span>` : ''}
                </div>
                ${pub.year ? `<span class="item-date">${pub.year}</span>` : ''}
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
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
  <style>
    @page {
      size: A4;
      margin: 10mm 12mm;
    }
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    html, body {
      font-family: 'IBM Plex Sans', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: #0f172a;
      background-color: #ffffff;
      line-height: 1.4;
      font-size: 12.5px;
      -webkit-font-smoothing: antialiased;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .cv-container {
      max-width: 800px;
      margin: 0 auto;
      padding: 0.25rem;
    }
    /* ─── Compact Header ─────────────────────────────────── */
    .header {
      border-bottom: 2px solid #0f172a;
      padding-bottom: 0.5rem;
      margin-bottom: 0.85rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .name-block {
      flex: 1;
    }
    .name {
      font-size: 1.95rem;
      font-weight: 800;
      color: #0f172a;
      letter-spacing: -0.025em;
      line-height: 1.1;
    }
    .headline {
      font-size: 0.88rem;
      font-weight: 600;
      color: #2563eb;
      margin-top: 0.15rem;
    }
    .contacts-row {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem 0.85rem;
      font-size: 0.76rem;
      color: #475569;
      margin-top: 0.35rem;
    }
    .contacts-row a {
      color: #2563eb;
      text-decoration: none;
    }
    .avatar-wrapper {
      margin-left: 1rem;
      flex-shrink: 0;
    }
    .avatar {
      width: 58px;
      height: 58px;
      border-radius: 50%;
      object-fit: cover;
      border: 1.5px solid #cbd5e1;
    }
    .avatar-placeholder {
      width: 58px;
      height: 58px;
      border-radius: 50%;
      background: #eff6ff;
      border: 1.5px solid #bfdbfe;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    /* ─── Compact Sections ───────────────────────────────── */
    .section {
      margin-bottom: 0.85rem;
      page-break-inside: auto;
    }
    .section-title {
      font-size: 0.78rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.07em;
      color: #1e40af;
      border-bottom: 2px solid #2563eb;
      padding-bottom: 0.2rem;
      margin-bottom: 0.5rem;
    }
    .bio-text {
      font-size: 0.8rem;
      color: #334155;
      line-height: 1.45;
      text-align: justify;
    }
    /* ─── Compact Items ──────────────────────────────────── */
    .items-list {
      display: flex;
      flex-direction: column;
      gap: 0.55rem;
    }
    .item-block {
      page-break-inside: avoid;
      break-inside: avoid;
    }
    .item-line {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 0.5rem;
    }
    .item-title-grp {
      display: flex;
      align-items: baseline;
      flex-wrap: wrap;
      gap: 0.35rem;
    }
    .item-title {
      font-size: 0.875rem;
      font-weight: 700;
      color: #0f172a;
    }
    .item-divider {
      color: #94a3b8;
      font-size: 0.8rem;
    }
    .item-org {
      font-size: 0.825rem;
      font-weight: 500;
      color: #475569;
    }
    .item-date {
      font-size: 0.775rem;
      font-weight: 600;
      color: #64748b;
      white-space: nowrap;
      text-align: right;
      flex-shrink: 0;
    }
    .item-tech {
      font-size: 0.75rem;
      color: #2563eb;
      font-weight: 500;
    }
    .item-desc {
      font-size: 0.8rem;
      color: #334155;
      margin-top: 0.2rem;
      line-height: 1.45;
      white-space: pre-line;
    }
    .item-link {
      font-size: 0.75rem;
      color: #2563eb;
      text-decoration: none;
    }
    /* ─── Skills ─────────────────────────────────────────── */
    .skills-line {
      display: flex;
      flex-wrap: wrap;
      gap: 0.3rem;
    }
    .skill-pill {
      font-size: 0.72rem;
      background: #f1f5f9;
      border: 1px solid #e2e8f0;
      color: #1e293b;
      padding: 0.12rem 0.45rem;
      border-radius: 3px;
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
      <div class="name-block">
        <h1 class="name">${escapeHtml(data.name)}</h1>
        ${data.headline ? `<div class="headline">${escapeHtml(data.headline)}</div>` : ''}
        <div class="contacts-row">
          ${contacts.join(' &bull; ')}
        </div>
      </div>
      <div class="avatar-wrapper">
        ${
          data.photoUrl
            ? `<img class="avatar" src="${escapeHtml(data.photoUrl)}" alt="${escapeHtml(data.name)}" />`
            : `<div class="avatar-placeholder"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg></div>`
        }
      </div>
    </header>

    ${
      data.bio
        ? `<section class="section">
            <h2 class="section-title">Summary &amp; Statement</h2>
            <p class="bio-text">${escapeHtml(data.bio)}</p>
          </section>`
        : ''
    }

    ${educationHtml}
    ${experienceHtml}
    ${publicationsHtml}
    ${projectsHtml}
    ${skillsHtml}
  </div>
</body>
</html>`;
}
