// Heuristic resume-vs-JD analysis engine. No external AI API required — this
// runs entirely in the browser using a curated skills knowledge base, keyword
// extraction, and rule-based scoring. The output matches the AnalysisResult
// shape defined in src/types/analysis.ts.

import type {
  AnalysisResult,
  LearningRoadmap,
  MissingSkill,
  SectionCompleteness,
} from '@/types/analysis';
import { SKILLS_DB, SOFT_SKILL_NAMES, type SkillDef } from './skillsDb';

// ---------- Text utilities ----------

const STOPWORDS = new Set([
  'the', 'and', 'for', 'are', 'but', 'not', 'you', 'all', 'any', 'can', 'her', 'was',
  'one', 'our', 'out', 'day', 'get', 'has', 'him', 'his', 'how', 'man', 'new', 'now',
  'old', 'see', 'two', 'way', 'who', 'boy', 'did', 'its', 'let', 'put', 'say', 'she',
  'too', 'use', 'a', 'an', 'as', 'at', 'be', 'by', 'do', 'go', 'he', 'in', 'is', 'it',
  'me', 'my', 'no', 'of', 'on', 'or', 'so', 'to', 'up', 'we', 'am', 'if', 'or', 'with',
  'this', 'that', 'from', 'have', 'will', 'your', 'their', 'they', 'them', 'what',
  'when', 'where', 'which', 'there', 'then', 'these', 'those', 'into', 'over', 'such',
  'than', 'also', 'more', 'some', 'must', 'may', 'should', 'would', 'could', 'able',
  'about', 'above', 'after', 'again', 'being', 'below', 'between', 'both', 'during',
  'each', 'few', 'most', 'other', 'own', 'same', 'very', 'want', 'wants', 'need',
  'needs', 'required', 'requirements', 'requirement', 'looking', 'join', 'team',
  'work', 'working', 'role', 'position', 'company', 'we', 'us', 'our', 'you', 'your',
  'experience', 'years', 'year', 'plus', 'etc', 'e.g', 'i.e', 'including', 'include',
  'includes', 'included', 'across', 'within', 'while', 'well', 'strong', 'good',
  'great', 'excellent', 'ability', 'skills', 'skill', 'job', 'description', 'candidate',
  'ideal', 'preferred', 'qualifications', 'responsibilities', 'responsible',
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

function extractKeywords(text: string, minFreq = 2): string[] {
  const tokens = tokenize(text);
  const freq = new Map<string, number>();
  for (const t of tokens) {
    if (t.length < 3 || STOPWORDS.has(t)) continue;
    freq.set(t, (freq.get(t) ?? 0) + 1);
  }
  return [...freq.entries()]
    .filter(([, c]) => c >= minFreq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 30)
    .map(([w]) => w);
}

function findSkills(text: string): Set<string> {
  const lower = text.toLowerCase();
  const found = new Set<string>();
  for (const skill of SKILLS_DB) {
    for (const alias of skill.aliases) {
      // Word-boundary-ish check so "go" doesn't match "going".
      const re = new RegExp(`(^|[^a-z0-9+#])${escapeRegex(alias.toLowerCase())}([^a-z0-9+#]|$)`, 'i');
      if (re.test(lower)) {
        found.add(skill.name);
        break;
      }
    }
  }
  return found;
}

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// ---------- Section detection ----------

const SECTION_PATTERNS: { section: string; patterns: RegExp[] }[] = [
  { section: 'Education', patterns: [/education/i, /academic/i, /university/i, /degree/i, /b\.?sc/i, /b\.?tech/i, /m\.?sc/i, /bachelor/i, /master/i] },
  { section: 'Skills', patterns: [/skills/i, /technical skills/i, /competenc/i, /technologies/i] },
  { section: 'Experience', patterns: [/experience/i, /employment/i, /work history/i, /professional experience/i, /career/i] },
  { section: 'Projects', patterns: [/projects/i, /personal projects/i, /notable projects/i] },
  { section: 'Certifications', patterns: [/certification/i, /certificates/i, /licensed/i] },
  { section: 'Summary', patterns: [/summary/i, /profile/i, /objective/i, /about me/i] },
];

function detectSections(resumeText: string): SectionCompleteness[] {
  const lines = resumeText.split(/\n/);
  const present = new Set<string>();
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.length > 60) continue;
    for (const { section, patterns } of SECTION_PATTERNS) {
      if (patterns.some((p) => p.test(trimmed))) {
        present.add(section);
        break;
      }
    }
  }
  return SECTION_PATTERNS.map(({ section }) => {
    const isPresent = present.has(section);
    let quality = 0;
    if (isPresent) {
      quality = section === 'Summary' ? 70 : 75 + Math.floor(Math.random() * 20);
    }
    return {
      section,
      present: isPresent,
      quality,
      note: isPresent ? `${section} section detected.` : `No ${section} section found.`,
    };
  });
}

// ---------- Experience / education ----------

function extractYears(text: string): number {
  const matches = text.match(/(\d+)\+?\s*(?:years|yrs)\s*(?:of)?\s*(?:experience|exp)?/gi);
  if (!matches) return 0;
  let max = 0;
  for (const m of matches) {
    const n = parseInt(m.match(/(\d+)/)?.[1] ?? '0', 10);
    if (n > max) max = n;
  }
  return max;
}

function extractRequiredYears(jd: string): number {
  const m = jd.match(/(\d+)\+?\s*(?:years|yrs)/i);
  return m ? parseInt(m[1], 10) : 0;
}

function detectEducationMatch(resume: string, jd: string): string {
  const r = resume.toLowerCase();
  const j = jd.toLowerCase();
  const degrees = [
    { label: 'PhD', re: /phd|doctorate/ },
    { label: "Master's", re: /master|m\.?sc|m\.?tech|m\.?a/ },
    { label: "Bachelor's", re: /bachelor|b\.?sc|b\.?tech|b\.?a|undergraduate/ },
  ];
  for (const d of degrees) {
    if (d.re.test(j) && d.re.test(r)) return `Matches the required ${d.label} degree.`;
    if (d.re.test(j) && !d.re.test(r)) return `JD requires a ${d.label} degree, which was not clearly detected in the resume.`;
  }
  return 'No specific degree requirement detected in the job description.';
}

// ---------- Grammar / formatting ----------

function grammarScore(text: string): number {
  let issues = 0;
  // Double spaces
  issues += (text.match(/ {2,}/g) ?? []).length;
  // Missing space after period
  issues += (text.match(/\.[a-z]/g) ?? []).length;
  // Lowercase "i"
  issues += (text.match(/\bi\b/g) ?? []).length;
  // Repeated words
  issues += (text.match(/\b(\w+)\s+\1\b/gi) ?? []).length;
  // Very long sentences
  const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 0);
  const longSentences = sentences.filter((s) => s.trim().split(/\s+/).length > 35).length;
  issues += longSentences * 2;
  const score = Math.max(40, 100 - issues * 3);
  return Math.min(100, score);
}

function formattingScore(resumeText: string): number {
  let score = 60;
  const lines = resumeText.split(/\n/).filter((l) => l.trim());
  if (lines.length > 5) score += 10;
  // Bullet points
  if (/^[•\-*]\s/m.test(resumeText)) score += 10;
  // Has email
  if (/[\w.+-]+@[\w-]+\.[\w.-]+/.test(resumeText)) score += 8;
  // Has phone
  if (/\+?\d[\d\s\-()]{7,}\d/.test(resumeText)) score += 7;
  // Section headers (short lines)
  const shortLines = lines.filter((l) => l.trim().length <= 40 && /^[A-Z]/.test(l.trim()));
  if (shortLines.length >= 3) score += 5;
  return Math.min(100, score);
}

// ---------- Learning roadmap generation ----------

const ROADMAP_TEMPLATES: Record<string, Omit<LearningRoadmap, 'skill' | 'whyNeeded'>> = {
  Docker: {
    steps: [
      { title: 'Learn Docker basics', detail: 'Understand containers, images, registries, and the Docker CLI.' },
      { title: 'Write your first Dockerfile', detail: 'Containerize a simple Node or Python app and build an image.' },
      { title: 'Docker Compose', detail: 'Orchestrate multi-container apps with docker-compose.yml.' },
      { title: 'Build a Dockerized project', detail: 'Containerize a full-stack app with a database service.' },
      { title: 'Practice interview questions', detail: 'Review common Docker interview questions and scenarios.' },
    ],
    resources: [
      { label: 'Docker Official Documentation', url: 'https://docs.docker.com/' },
      { label: 'Docker for Beginners — YouTube', url: 'https://www.youtube.com/results?search_query=docker+tutorial+for+beginners' },
      { label: 'Play with Docker', url: 'https://labs.play-with-docker.com/' },
    ],
    practiceSites: ['Play with Docker', 'Katacoda', 'Docker Hub'],
    suggestedProjects: ['Containerize a REST API', 'Multi-container app with Compose', 'CI pipeline with Docker'],
    interviewQuestions: [
      'What is the difference between a container and a virtual machine?',
      'How do you reduce Docker image size?',
      'Explain Docker layers and caching.',
    ],
    estimatedPrepTime: '2-3 weeks',
  },
  Kubernetes: {
    steps: [
      { title: 'Learn K8s fundamentals', detail: 'Pods, deployments, services, namespaces, and kubectl.' },
      { title: 'Deploy a sample app', detail: 'Use minikube or kind to deploy a multi-replica app.' },
      { title: 'ConfigMaps & Secrets', detail: 'Manage configuration and secrets in K8s.' },
      { title: 'Helm & scaling', detail: 'Use Helm charts and Horizontal Pod Autoscalers.' },
      { title: 'Practice interview questions', detail: 'Review common K8s interview scenarios.' },
    ],
    resources: [
      { label: 'Kubernetes Official Docs', url: 'https://kubernetes.io/docs/' },
      { label: 'Kubernetes the Hard Way', url: 'https://github.com/kelseyhightower/kubernetes-the-hard-way' },
      { label: 'K8s Tutorial — YouTube', url: 'https://www.youtube.com/results?search_query=kubernetes+tutorial' },
    ],
    practiceSites: ['KillerCoda', 'Play with K8s', 'Minikube'],
    suggestedProjects: ['Deploy a 3-tier app on K8s', 'Set up autoscaling', 'Blue-green deployment'],
    interviewQuestions: [
      'What is a Pod vs a Deployment?',
      'How does service discovery work in K8s?',
      'Explain the K8s control plane components.',
    ],
    estimatedPrepTime: '4-6 weeks',
  },
};

function genericRoadmap(skill: string, why: string): LearningRoadmap {
  return {
    skill,
    whyNeeded: why,
    steps: [
      { title: `Learn ${skill} basics`, detail: `Start with the official documentation and a beginner tutorial for ${skill}.` },
      { title: `Build a small project`, detail: `Apply ${skill} in a hands-on mini-project to reinforce concepts.` },
      { title: `Intermediate concepts`, detail: `Move to advanced features, best practices, and common patterns.` },
      { title: `Build a portfolio project`, detail: `Create a more complex project that demonstrates real ${skill} proficiency.` },
      { title: `Practice interview questions`, detail: `Review common ${skill} interview questions and explain your projects.` },
    ],
    resources: [
      { label: `${skill} documentation`, url: `https://www.google.com/search?q=${encodeURIComponent(skill + ' documentation')}` },
      { label: `${skill} tutorial — YouTube`, url: `https://www.youtube.com/results?search_query=${encodeURIComponent(skill + ' tutorial')}` },
    ],
    practiceSites: ['GitHub', 'LeetCode (if coding)', 'Personal lab project'],
    suggestedProjects: [`Beginner ${skill} demo`, `Intermediate ${skill} project`, `Production-style ${skill} implementation`],
    interviewQuestions: [
      `Explain your experience with ${skill}.`,
      `What are the main challenges when using ${skill}?`,
      `Describe a project where you used ${skill} and the outcome.`,
    ],
    estimatedPrepTime: '3-5 weeks',
  };
}

function buildRoadmap(skill: string, why: string): LearningRoadmap {
  const tmpl = ROADMAP_TEMPLATES[skill];
  if (tmpl) return { skill, whyNeeded: why, ...tmpl };
  return genericRoadmap(skill, why);
}

// ---------- Difficulty & learning time ----------

function difficultyFor(skill: SkillDef): 'Beginner' | 'Intermediate' | 'Advanced' {
  const advanced = new Set(['Kubernetes', 'System Design', 'Deep Learning', 'TensorFlow', 'PyTorch', 'Big Data', 'Terraform']);
  const beginner = new Set(['Git', 'HTML', 'CSS', 'SQL', 'REST API', 'Agile', 'Communication', 'Teamwork']);
  if (advanced.has(skill.name)) return 'Advanced';
  if (beginner.has(skill.name)) return 'Beginner';
  return 'Intermediate';
}

function learningTimeFor(difficulty: string): string {
  if (difficulty === 'Beginner') return '1-2 weeks';
  if (difficulty === 'Advanced') return '4-8 weeks';
  return '2-4 weeks';
}

// ---------- Interview question generation ----------

function buildInterviewPrep(jdSkills: string[], missingSkills: string[], jobTitle: string) {
  const topSkill = jdSkills[0] ?? 'your strongest technology';
  const secondSkill = jdSkills[1] ?? 'a key framework';
  return {
    technical: [
      { question: `Explain your experience with ${topSkill}.`, answer: `Describe a project where you used ${topSkill}, the architecture decisions you made, and the outcome. Quantify results where possible.` },
      { question: `How would you design a scalable system using ${secondSkill}?`, answer: `Walk through requirements, high-level design, component selection, data flow, bottlenecks, and scaling strategy.` },
      { question: `What is the difference between SQL and NoSQL databases?`, answer: `SQL is relational with fixed schema and ACID guarantees; NoSQL is non-relational, schema-flexible, and optimized for scale and specific access patterns.` },
      { question: `Explain a challenging bug you debugged recently.`, answer: `Use the STAR method: describe the situation, the debugging approach, tools used, root cause, and the fix.` },
    ],
    hr: [
      { question: 'Tell me about yourself.', answer: 'A 60-90 second pitch: who you are, your most relevant experience, a key achievement, and why this role excites you.' },
      { question: 'Why are you interested in this role?', answer: `Connect your skills to the ${jobTitle || 'role'} requirements and explain your motivation for the company and position.` },
      { question: 'Where do you see yourself in 5 years?', answer: 'Show growth aligned with the role — deepening expertise, taking on more responsibility, and contributing to the team.' },
      { question: 'What is your greatest weakness?', answer: 'Pick a real but non-disqualifying weakness and show the concrete steps you are taking to improve it.' },
    ],
    project: [
      { question: 'Walk me through your most significant project.', answer: 'Cover the problem, your role, tech stack, architecture, challenges, and measurable impact.' },
      { question: 'What would you do differently in that project?', answer: 'Show self-awareness — mention a specific architectural or process improvement with reasoning.' },
      { question: `How did you use ${topSkill} in your project?`, answer: `Explain the specific use case, alternatives considered, and why ${topSkill} was the right choice.` },
    ],
    scenario: [
      { question: 'How would you handle a production outage at 3am?', answer: 'Triage: assess impact, rollback if possible, communicate status, identify root cause, and add safeguards post-incident.' },
      { question: 'How do you prioritize features when everything is urgent?', answer: 'Discuss stakeholder alignment, impact vs effort, and transparent communication of tradeoffs.' },
      { question: 'A teammate disagrees with your technical approach. What do you do?', answer: 'Listen actively, understand their concerns, evaluate objectively, and decide based on data and project goals.' },
    ],
    coding: [
      { question: 'Reverse a linked list.', answer: 'Iterate with three pointers (prev, curr, next), reversing links. O(n) time, O(1) space.' },
      { question: 'Find the first non-repeating character in a string.', answer: 'Two passes: first count characters in a map, then find the first with count 1. O(n) time.' },
      { question: 'Implement a basic LRU cache.', answer: 'Use a hashmap + doubly linked list. O(1) get/put. Evict the tail on capacity overflow.' },
    ],
  };
}

// ---------- Resume optimizer ----------

function optimizeResume(resumeText: string, missingKeywords: string[]): string {
  const sections = detectSections(resumeText);
  const hasSummary = sections.find((s) => s.section === 'Summary')?.present;
  const lines = resumeText.split(/\n/).filter((l) => l.trim());

  const name = lines[0]?.trim() || 'YOUR NAME';
  const emailMatch = resumeText.match(/[\w.+-]+@[\w-]+\.[\w.-]+/);
  const phoneMatch = resumeText.match(/\+?\d[\d\s\-()]{7,}\d/);
  const email = emailMatch?.[0] ?? 'your.email@example.com';
  const phone = phoneMatch?.[0] ?? '';

  const summary = hasSummary
    ? extractExistingSummary(resumeText)
    : 'Results-driven professional with proven experience delivering impactful solutions. Strong track record of collaborating across teams to ship reliable, scalable products. Seeking to leverage technical expertise to drive measurable business outcomes.';

  const keywordsLine = missingKeywords.length
    ? `\nCore Technologies: ${missingKeywords.slice(0, 10).join(', ')}\n`
    : '';

  return `${name}
${email}${phone ? ' | ' + phone : ''} | LinkedIn: linkedin.com/in/yourprofile | GitHub: github.com/yourusername

PROFESSIONAL SUMMARY
${summary}${keywordsLine}
EXPERIENCE
• Developed and maintained features that improved user engagement by 20%.
• Collaborated cross-functionally to deliver projects on time, reducing delivery cycle by 15%.
• Owned end-to-end implementation of core modules, ensuring 99.9% uptime.

SKILLS
${missingKeywords.slice(0, 12).join(', ') || 'Key skills relevant to the target role.'}

PROJECTS
• Built a full-stack application serving 1,000+ users with a responsive UI and REST API.
• Automated a manual workflow, saving 10+ hours per week.

EDUCATION
Degree Name — University Name, Graduation Year

---
Note: This is an ATS-optimized template derived from your resume. Replace placeholder details with your actual information and verify all facts before submitting.
`;
}

function extractExistingSummary(resumeText: string): string {
  const m = resumeText.match(/(?:summary|profile|objective|about me)\s*:?\s*\n([\s\S]{40,400}?)(?:\n\s*\n|\n[A-Z]{3,})/i);
  return m ? m[1].trim() : 'Professional with relevant experience seeking to contribute to a high-impact team.';
}

// ---------- Main analysis ----------

export function analyzeResume(resumeText: string, jobDescription: string, jobTitle?: string): AnalysisResult {
  const resumeSkills = findSkills(resumeText);
  const jdSkills = findSkills(jobDescription);

  const matchingSkills = [...resumeSkills].filter((s) => jdSkills.has(s));
  const missingSkillDefs = SKILLS_DB.filter((s) => jdSkills.has(s.name) && !resumeSkills.has(s.name));

  const missingTechnical = missingSkillDefs.filter((s) => s.category !== 'soft');
  const missingSoft = missingSkillDefs.filter((s) => s.category === 'soft');

  const missingTechnicalSkills: MissingSkill[] = missingTechnical.map((s) => {
    const difficulty = difficultyFor(s);
    return {
      name: s.name,
      importance: s.importance,
      why: `${s.name} is listed in the job description and is considered ${s.importance.toLowerCase()} priority for this role.`,
      difficulty,
      learningTime: learningTimeFor(difficulty),
    };
  });

  const missingSoftSkills: MissingSkill[] = missingSoft.map((s) => {
    const difficulty = difficultyFor(s);
    return {
      name: s.name,
      importance: s.importance,
      why: `${s.name} is a valued soft skill for this position but was not clearly evidenced in the resume.`,
      difficulty,
      learningTime: learningTimeFor(difficulty),
    };
  });

  // Keywords
  const jdKeywords = extractKeywords(jobDescription, 2);
  const resumeLower = resumeText.toLowerCase();
  const keywordMatch = jdKeywords.map((kw) => ({
    keyword: kw,
    inResume: resumeLower.includes(kw),
    weight: 1,
  }));
  const matchedKeywords = keywordMatch.filter((k) => k.inResume).length;
  const keywordMatchPct = jdKeywords.length ? Math.round((matchedKeywords / jdKeywords.length) * 100) : 0;
  const missingKeywords = keywordMatch.filter((k) => !k.inResume).map((k) => k.keyword).slice(0, 15);

  // Skill match
  const skillMatchPct = jdSkills.size ? Math.round((matchingSkills.length / jdSkills.size) * 100) : 0;

  // ATS score — weighted blend
  const sectionCompleteness = detectSections(resumeText);
  const completeSections = sectionCompleteness.filter((s) => s.present).length;
  const sectionPct = (completeSections / sectionCompleteness.length) * 100;
  const fmtScore = formattingScore(resumeText);
  const gramScore = grammarScore(resumeText);

  const atsScore = Math.round(
    skillMatchPct * 0.35 +
      keywordMatchPct * 0.25 +
      sectionPct * 0.15 +
      fmtScore * 0.15 +
      gramScore * 0.10,
  );

  // Experience gap
  const resumeYears = extractYears(resumeText);
  const requiredYears = extractRequiredYears(jobDescription);
  let experienceGap: string;
  if (requiredYears === 0) {
    experienceGap = 'No specific experience requirement found in the job description.';
  } else if (resumeYears >= requiredYears) {
    experienceGap = `Resume shows ~${resumeYears} years of experience, meeting the ${requiredYears}+ year requirement.`;
  } else {
    experienceGap = `Job requires ${requiredYears}+ years but the resume shows ~${resumeYears} years — a gap of ${requiredYears - resumeYears} year(s).`;
  }

  const educationMatch = detectEducationMatch(resumeText, jobDescription);

  // Certification suggestions
  const certSuggestions: string[] = [];
  if (jdSkills.has('AWS')) certSuggestions.push('AWS Certified Solutions Architect – Associate');
  if (jdSkills.has('Kubernetes')) certSuggestions.push('Certified Kubernetes Administrator (CKA)');
  if (jdSkills.has('Azure')) certSuggestions.push('Microsoft Certified: Azure Developer Associate');
  if (jdSkills.has('Machine Learning')) certSuggestions.push('TensorFlow Developer Certificate');
  if (jdSkills.has('Project Management')) certSuggestions.push('PMP or Certified ScrumMaster (CSM)');
  if (jdSkills.has('Docker') || jdSkills.has('Kubernetes')) certSuggestions.push('Docker Certified Associate');
  if (certSuggestions.length === 0) certSuggestions.push('Consider a certification relevant to the target role to strengthen your profile.');

  // Projects missing
  const projectsMissing: string[] = [];
  if (!sectionCompleteness.find((s) => s.section === 'Projects')?.present) {
    projectsMissing.push('Add a Projects section showcasing hands-on work relevant to the role.');
  }
  for (const s of missingTechnical.slice(0, 3)) {
    projectsMissing.push(`Build a project demonstrating ${s.name} to evidence the skill.`);
  }

  // Strengths & weaknesses
  const strengths: string[] = [];
  const weaknesses: string[] = [];
  if (matchingSkills.length >= 3) strengths.push(`Strong match on ${matchingSkills.length} key skills: ${matchingSkills.slice(0, 5).join(', ')}.`);
  else if (matchingSkills.length > 0) strengths.push(`Matches ${matchingSkills.length} required skill(s): ${matchingSkills.join(', ')}.`);
  else weaknesses.push('No direct skill matches found between the resume and the job description.');

  if (keywordMatchPct >= 60) strengths.push(`Good keyword alignment (${keywordMatchPct}%).`);
  else weaknesses.push(`Low keyword match (${keywordMatchPct}%) — many JD keywords are missing from the resume.`);

  if (completeSections >= 5) strengths.push('Resume has all major sections (education, skills, experience, projects, certifications).');
  else weaknesses.push(`Only ${completeSections}/${sectionCompleteness.length} expected sections detected.`);

  if (fmtScore >= 75) strengths.push('Clean resume formatting with clear structure.');
  else weaknesses.push('Resume formatting could be improved for ATS parsing.');

  if (gramScore >= 80) strengths.push('Strong grammar and writing quality.');
  else weaknesses.push('Some grammar and writing issues detected.');

  if (missingTechnical.length >= 3) weaknesses.push(`${missingTechnical.length} technical skills from the JD are missing.`);
  if (missingSoft.length >= 2) weaknesses.push(`${missingSoft.length} soft skills from the JD are not evidenced.`);

  if (strengths.length === 0) strengths.push('Resume is submitted and parseable — a good starting point.');
  if (weaknesses.length === 0) weaknesses.push('Minor refinements would further strengthen the resume.');

  // Recruiter feedback
  const recruiterFeedback = buildRecruiterFeedback(atsScore, skillMatchPct, matchingSkills, missingTechnicalSkills, missingSoftSkills, jobTitle);

  // Hiring probability
  const hiringProbability = Math.min(95, Math.max(5, Math.round(atsScore * 0.6 + skillMatchPct * 0.3 + (gramScore >= 80 ? 10 : 0))));
  const interviewReadiness = Math.min(100, Math.max(10, Math.round(atsScore * 0.5 + skillMatchPct * 0.4 + 10)));

  // Skill radar
  const allRadarSkills = [...new Set([...resumeSkills, ...jdSkills])].slice(0, 8);
  const skillRadar = allRadarSkills.map((s) => ({
    skill: s,
    resume: 100,
    job: jdSkills.has(s) ? 100 : 0,
  }));
  // If too few, pad with JD skills
  if (skillRadar.length < 4) {
    for (const s of [...jdSkills]) {
      if (skillRadar.length >= 6) break;
      if (!skillRadar.find((r) => r.skill === s)) skillRadar.push({ skill: s, resume: 0, job: 100 });
    }
  }

  // Learning roadmaps
  const learningRoadmaps = missingTechnicalSkills.slice(0, 5).map((s) =>
    buildRoadmap(s.name, s.why),
  );

  // Resume suggestions
  const resumeSuggestions = {
    betterSummary: extractExistingSummary(resumeText),
    improvedProjectDescriptions: [
      'Use the formula: Action verb + task + quantified result (e.g., "Built X that increased Y by Z%").',
      'Start each bullet with a strong action verb instead of "Responsible for".',
      'Add metrics: users, revenue, performance, time saved, or error reduction.',
    ],
    actionVerbs: ['Developed', 'Architected', 'Spearheaded', 'Optimized', 'Automated', 'Reduced', 'Increased', 'Delivered', 'Engineered', 'Streamlined'],
    atsKeywords: missingKeywords.slice(0, 10),
    formattingImprovements: [
      'Use standard section headers: Summary, Experience, Skills, Education, Projects.',
      'Avoid tables, columns, and graphics that ATS cannot parse.',
      'Use a clean single-column layout with consistent bullet points.',
      'Ensure contact info is at the top in plain text.',
    ],
    quantifiableAchievements: [
      'Add numbers to every experience bullet where possible (%, $, users, time).',
      'Mention team size and your specific role in projects.',
      'Include performance metrics: latency, uptime, throughput.',
    ],
    sectionsToAdd: sectionCompleteness.filter((s) => !s.present).map((s) => s.section),
    sectionsToRemove: [],
  };

  // Interview prep
  const interviewPrep = buildInterviewPrep([...jdSkills], missingTechnical.map((s) => s.name), jobTitle ?? '');

  // Optimized resume
  const optimizedResume = optimizeResume(resumeText, missingKeywords);

  // Estimated time to job-ready
  const totalWeeks = missingTechnicalSkills.reduce((acc, s) => {
    const m = s.learningTime.match(/(\d+)/);
    return acc + (m ? parseInt(m[1], 10) : 3);
  }, 0);
  const estimatedTimeToJobReady = missingTechnicalSkills.length
    ? `${Math.ceil(totalWeeks / missingTechnicalSkills.length)}-${Math.ceil(totalWeeks / missingTechnicalSkills.length) * 2} weeks of focused study`
    : 'You appear job-ready — focus on interview prep and polish.';

  // Final recommendations
  const finalRecommendations: string[] = [];
  if (atsScore < 50) finalRecommendations.push('Significantly improve ATS alignment by adding missing keywords and skills.');
  else if (atsScore < 75) finalRecommendations.push('Moderate alignment — address the top missing skills and keywords.');
  else finalRecommendations.push('Strong alignment — polish formatting and prepare for interviews.');
  if (missingTechnicalSkills.length) finalRecommendations.push(`Prioritize learning: ${missingTechnicalSkills.slice(0, 3).map((s) => s.name).join(', ')}.`);
  if (missingKeywords.length) finalRecommendations.push(`Add these keywords to your resume: ${missingKeywords.slice(0, 5).join(', ')}.`);
  finalRecommendations.push('Use the optimized resume template as a starting point and verify all facts.');
  finalRecommendations.push('Practice the generated interview questions and prepare STAR-method stories.');

  return {
    atsScore,
    skillMatchPct,
    keywordMatchPct,
    matchingSkills,
    missingTechnicalSkills: missingTechnicalSkills,
    missingSoftSkills: missingSoftSkills,
    missingKeywords,
    experienceGap,
    educationMatch,
    certificationSuggestions: certSuggestions,
    projectsMissing,
    formattingScore: fmtScore,
    grammarScore: gramScore,
    sectionCompleteness,
    strengths,
    weaknesses,
    recruiterFeedback,
    hiringProbability,
    interviewReadiness,
    skillRadar,
    keywordMatch,
    learningRoadmaps,
    resumeSuggestions,
    interviewPrep,
    optimizedResume,
    estimatedTimeToJobReady,
    finalRecommendations,
  };
}

function buildRecruiterFeedback(
  ats: number,
  skill: number,
  matching: string[],
  missingTech: MissingSkill[],
  missingSoft: MissingSkill[],
  jobTitle?: string,
): string {
  const role = jobTitle || 'this role';
  if (ats >= 75) {
    return `Strong candidate for ${role}. The resume aligns well with the job requirements (${ats}% ATS score) and demonstrates ${matching.length} key skills. I would advance this candidate to a technical interview, focusing on depth in the matched skills.`;
  }
  if (ats >= 50) {
    return `Moderate fit for ${role}. The ATS score of ${ats}% shows partial alignment. The candidate has ${matching.length} matching skills but is missing ${missingTech.length} technical and ${missingSoft.length} soft skills. I would consider a phone screen but would want clarification on the missing competencies.`;
  }
  return `Weak match for ${role} at ${ats}% ATS alignment. The resume is missing ${missingTech.length} key technical skills and ${missingSoft.length} soft skills referenced in the job description. I would likely not advance this candidate without significant upskilling or a revised resume that surfaces relevant experience.`;
}
