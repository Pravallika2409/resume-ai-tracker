// PDF report export using jsPDF. Renders a clean, multi-section text-based report.
import { jsPDF } from 'jspdf';
import type { AnalysisResult } from '@/types/analysis';

export function downloadReportPdf(
  result: AnalysisResult,
  jobTitle?: string,
  resumeName?: string,
  date: string = new Date().toISOString(),
) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 40;
  const maxW = pageW - margin * 2;
  let y = margin;

  const ensureSpace = (h: number) => {
    if (y + h > pageH - margin) {
      doc.addPage();
      y = margin;
    }
  };

  const heading = (text: string, size = 14) => {
    ensureSpace(size + 8);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(size);
    doc.setTextColor(30, 64, 175);
    doc.text(text, margin, y);
    y += size + 6;
  };

  const body = (text: string, size = 10) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(size);
    doc.setTextColor(51, 65, 85);
    const lines = doc.splitTextToSize(text, maxW);
    for (const line of lines) {
      ensureSpace(size + 4);
      doc.text(line, margin, y);
      y += size + 4;
    }
  };

  const bullet = (text: string, size = 10) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(size);
    doc.setTextColor(51, 65, 85);
    const lines = doc.splitTextToSize(`• ${text}`, maxW - 12);
    for (const line of lines) {
      ensureSpace(size + 4);
      doc.text(line, margin + 8, y);
      y += size + 4;
    }
  };

  const divider = () => {
    ensureSpace(12);
    doc.setDrawColor(226, 232, 240);
    doc.line(margin, y, pageW - margin, y);
    y += 12;
  };

  // Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(15, 23, 42);
  doc.text('Resume AI Tracker — Analysis Report', margin, y);
  y += 24;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  const meta = [
    jobTitle ? `Job Title: ${jobTitle}` : null,
    resumeName ? `Resume: ${resumeName}` : null,
    `Date: ${new Date(date).toLocaleString()}`,
  ].filter(Boolean).join('   |   ');
  doc.text(meta, margin, y);
  y += 16;
  divider();

  // Scores
  heading('Scores');
  body(`ATS Score: ${result.atsScore}/100`);
  body(`Skill Match: ${result.skillMatchPct}%`);
  body(`Keyword Match: ${result.keywordMatchPct}%`);
  body(`Hiring Probability: ${result.hiringProbability}%`);
  body(`Interview Readiness: ${result.interviewReadiness}%`);
  body(`Formatting Score: ${result.formattingScore}/100`);
  body(`Grammar Score: ${result.grammarScore}/100`);
  y += 6;
  divider();

  // Strengths & weaknesses
  heading('Strengths');
  result.strengths.forEach((s) => bullet(s));
  y += 4;
  heading('Weaknesses');
  result.weaknesses.forEach((s) => bullet(s));
  y += 4;
  divider();

  // Recruiter feedback
  heading('Recruiter Feedback');
  body(result.recruiterFeedback);
  y += 4;
  divider();

  // Experience & education
  heading('Experience Gap');
  body(result.experienceGap);
  y += 4;
  heading('Education Match');
  body(result.educationMatch);
  y += 4;
  divider();

  // Skills
  heading('Matching Skills');
  body(result.matchingSkills.join(', ') || 'None');
  y += 4;
  heading('Missing Technical Skills');
  result.missingTechnicalSkills.forEach((s) => bullet(`${s.name} — ${s.importance} importance, ${s.difficulty}, ${s.learningTime}. ${s.why}`));
  y += 4;
  heading('Missing Soft Skills');
  result.missingSoftSkills.forEach((s) => bullet(`${s.name} — ${s.importance}. ${s.why}`));
  y += 4;
  heading('Missing Keywords');
  body(result.missingKeywords.join(', ') || 'None');
  y += 4;
  divider();

  // Certifications & projects
  heading('Certification Suggestions');
  result.certificationSuggestions.forEach((c) => bullet(c));
  y += 4;
  heading('Projects Missing');
  result.projectsMissing.forEach((p) => bullet(p));
  y += 4;
  divider();

  // Section completeness
  heading('Section Completeness');
  result.sectionCompleteness.forEach((s) => bullet(`${s.section}: ${s.present ? 'Present' : 'Missing'} — ${s.note}`));
  y += 4;
  divider();

  // Resume suggestions
  heading('Resume Improvement Suggestions');
  body('Better Summary:');
  body(result.resumeSuggestions.betterSummary);
  y += 2;
  body('Action Verbs: ' + result.resumeSuggestions.actionVerbs.join(', '));
  y += 2;
  body('ATS Keywords to Add: ' + (result.resumeSuggestions.atsKeywords.join(', ') || 'None'));
  y += 2;
  body('Formatting Improvements:');
  result.resumeSuggestions.formattingImprovements.forEach((f) => bullet(f));
  y += 2;
  body('Quantifiable Achievements:');
  result.resumeSuggestions.quantifiableAchievements.forEach((f) => bullet(f));
  y += 4;
  divider();

  // Learning roadmaps
  heading('Learning Roadmaps');
  result.learningRoadmaps.forEach((rm) => {
    heading(`${rm.skill} (${rm.estimatedPrepTime})`, 11);
    body(rm.whyNeeded);
    body('Steps:');
    rm.steps.forEach((s, i) => bullet(`${i + 1}. ${s.title} — ${s.detail}`));
    body('Resources: ' + rm.resources.map((r) => r.label).join('; '));
    y += 4;
  });
  divider();

  // Interview prep
  heading('Interview Preparation');
  (['technical', 'hr', 'project', 'scenario', 'coding'] as const).forEach((type) => {
    heading(`${type[0].toUpperCase() + type.slice(1)} Questions`, 11);
    result.interviewPrep[type].forEach((q, i) => {
      body(`Q${i + 1}. ${q.question}`);
      body(`A: ${q.answer}`);
      y += 2;
    });
  });
  divider();

  // Final recommendations
  heading('Final Recommendations');
  result.finalRecommendations.forEach((r) => bullet(r));
  y += 4;
  divider();

  // Optimized resume
  heading('AI-Optimized Resume');
  body(result.optimizedResume);

  doc.save(`resume-analysis-${Date.now()}.pdf`);
}
