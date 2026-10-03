import { CvData } from './template.types';
import { formatDate, escapeHtml } from './template.utils';

export function renderAcademicCv(data: CvData): string {
  const contacts: string[] = [];
  if (data.email) contacts.push(`<span>${escapeHtml(data.email)}</span>`);
  if (data.websiteUrl)
    contacts.push(
      `<a href="${escapeHtml(data.websiteUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(data.websiteUrl)}</a>`,
    );
  if (data.linkedinUrl)
    contacts.push(
      `<a href="${escapeHtml(data.linkedinUrl)}" target="_blank" rel="noopener noreferrer">LinkedIn</a>`,
    );
  if (data.githubUrl)
    contacts.push(
      `<a href="${escapeHtml(data.githubUrl)}" target="_blank" rel="noopener noreferrer">GitHub</a>`,
    );

  const educationHtml = data.education?.length
    ? `<section class="section">
        <h2 class="section-title">Education</h2>
        <div class="entries">
          ${data.education
            .map(
              (edu) => `
            <div class="entry">
              <div class="entry-row">
                <span class="entry-institution">${escapeHtml(edu.institution)}</span>
                <span class="entry-date">${formatDate(edu.startDate)} &ndash; ${formatDate(edu.endDate)}</span>
              </div>
              <div class="entry-row">
                <span class="entry-degree"><em>${escapeHtml(edu.degree)}${edu.fieldOfStudy ? `, ${escapeHtml(edu.fieldOfStudy)}` : ''}</em></span>
              </div>
              ${edu.description ? `<p class="entry-desc">${escapeHtml(edu.description)}</p>` : ''}
            </div>
          `,
            )
            .join('')}
        </div>
      </section>`
    : '';

  const experienceHtml = data.experience?.length
    ? `<section class="section">
        <h2 class="section-title">Academic &amp; Research Appointments</h2>
        <div class="entries">
          ${data.experience
            .map(
              (exp) => `
            <div class="entry">
              <div class="entry-row">
                <span class="entry-institution">${escapeHtml(exp.company)}</span>
                <span class="entry-date">${formatDate(exp.startDate)} &ndash; ${formatDate(exp.endDate)}</span>
              </div>
              <div class="entry-row">
                <span class="entry-degree"><em>${escapeHtml(exp.role)}</em></span>
              </div>
              ${exp.description ? `<p class="entry-desc">${escapeHtml(exp.description)}</p>` : ''}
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
        <ol class="publications-list">
          ${data.publications
            .map(
              (pub) => `
            <li class="pub-item">
              <span class="pub-title">&ldquo;${escapeHtml(pub.title)}&rdquo;</span>
              ${pub.venue ? `<span class="pub-venue">, in <em>${escapeHtml(pub.venue)}</em></span>` : ''}
              ${pub.year ? `<span class="pub-year">, ${pub.year}</span>` : ''}.
              ${
                pub.link
                  ? ` [<a href="${escapeHtml(pub.link)}" class="pub-link" target="_blank" rel="noopener noreferrer">Paper Link</a>]`
                  : ''
              }
            </li>
          `,
            )
            .join('')}
        </ol>
      </section>`
    : '';

  const projectsHtml = data.projects?.length
    ? `<section class="section">
        <h2 class="section-title">Research Systems &amp; Open Source Software</h2>
        <div class="entries">
          ${data.projects
            .map(
              (proj) => `
            <div class="entry">
              <div class="entry-row">
                <span class="entry-institution">${escapeHtml(proj.title)}</span>
                ${
                  proj.projectUrl
                    ? `<a href="${escapeHtml(proj.projectUrl)}" class="pub-link" target="_blank" rel="noopener noreferrer">[Repository]</a>`
                    : ''
                }
              </div>
              ${
                proj.techStack?.length
                  ? `<div class="entry-sub">Methodologies: <em>${proj.techStack.map(escapeHtml).join(', ')}</em></div>`
                  : ''
              }
              ${proj.description ? `<p class="entry-desc">${escapeHtml(proj.description)}</p>` : ''}
            </div>
          `,
            )
            .join('')}
        </div>
      </section>`
    : '';

  const skillsHtml = data.skills?.length
    ? `<section class="section">
        <h2 class="section-title">Academic &amp; Technical Competencies</h2>
        <p class="skills-inline">
          ${data.skills.map((s) => `<span class="skill-name">${escapeHtml(s)}</span>`).join(' &bull; ')}
        </p>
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
  <link href="https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&display=swap" rel="stylesheet">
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
      font-family: 'EB Garamond', "Linux Libertine", "Times New Roman", Times, Georgia, serif;
      color: #111827;
      background-color: #ffffff;
      line-height: 1.45;
      font-size: 14px;
      -webkit-font-smoothing: antialiased;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .cv-container {
      max-width: 800px;
      margin: 0 auto;
      padding: 0.5rem;
    }
    /* ─── Header ─────────────────────────────────────────── */
    .header {
      text-align: center;
      margin-bottom: 1.25rem;
      border-bottom: 1.5px solid #111827;
      padding-bottom: 0.85rem;
    }
    .name {
      font-size: 2.25rem;
      font-weight: 700;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      color: #0f172a;
      margin-bottom: 0.25rem;
    }
    .headline {
      font-size: 0.98rem;
      font-style: italic;
      color: #334155;
      margin-bottom: 0.5rem;
    }
    .contacts {
      font-size: 0.825rem;
      color: #64748b;
      display: flex;
      justify-content: center;
      flex-wrap: wrap;
      gap: 0.85rem;
    }
    .contacts a {
      color: #1e3a8a;
      text-decoration: underline;
    }
    /* ─── Sections ───────────────────────────────────────── */
    .section {
      margin-bottom: 1.25rem;
      page-break-inside: auto;
    }
    .section-title {
      font-size: 0.9rem;
      font-weight: 700;
      letter-spacing: 0.07em;
      text-transform: uppercase;
      border-bottom: 1.5px solid #1e3a8a;
      padding-bottom: 0.25rem;
      margin-bottom: 0.75rem;
      color: #1e3a8a;
    }
    .bio-text {
      font-size: 0.9rem;
      line-height: 1.6;
      color: #1f2937;
      text-align: justify;
    }
    /* ─── Entries ────────────────────────────────────────── */
    .entries {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }
    .entry {
      page-break-inside: avoid;
      break-inside: avoid;
    }
    .entry-row {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
    }
    .entry-institution {
      font-weight: 700;
      font-size: 0.95rem;
      color: #000000;
    }
    .entry-degree {
      font-size: 0.9rem;
      color: #374151;
    }
    .entry-date {
      font-size: 0.85rem;
      font-variant-numeric: tabular-nums;
      color: #4b5563;
    }
    .entry-sub {
      font-size: 0.825rem;
      color: #4b5563;
      margin-top: 0.15rem;
    }
    .entry-desc {
      font-size: 0.875rem;
      color: #1f2937;
      margin-top: 0.25rem;
      line-height: 1.5;
      text-align: justify;
      white-space: pre-line;
    }
    .publications-list {
      margin-left: 1.4rem;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }
    .pub-item {
      font-size: 0.9rem;
      line-height: 1.5;
      page-break-inside: avoid;
      break-inside: avoid;
    }
    .pub-title {
      font-weight: 600;
    }
    .pub-venue {
      font-style: italic;
    }
    .pub-link {
      font-size: 0.8rem;
      color: #1e3a8a;
      text-decoration: underline;
    }
    .skills-inline {
      font-size: 0.9rem;
      line-height: 1.65;
      color: #1f2937;
    }
    .skill-name {
      font-weight: 500;
    }
    @media print {
      body {
        background: #ffffff;
      }
      .cv-container {
        padding: 0;
        max-width: 100%;
      }
      .entry {
        page-break-inside: avoid;
        break-inside: avoid;
      }
      .pub-item {
        page-break-inside: avoid;
        break-inside: avoid;
      }
    }
  </style>
</head>
<body>
  <div class="cv-container">
    <header class="header">
      <h1 class="name">${escapeHtml(data.name)}</h1>
      ${data.headline ? `<div class="headline">${escapeHtml(data.headline)}</div>` : ''}
      <div class="contacts">
        ${contacts.join(' &bull; ')}
      </div>
    </header>

    ${
      data.bio
        ? `<section class="section">
            <h2 class="section-title">Research Statement &amp; Overview</h2>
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
