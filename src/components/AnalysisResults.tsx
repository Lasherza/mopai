import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertCircle, CheckCircle2, TrendingUp, Download, FileText } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { AnalysisResponse } from "@/types/analysis";
import { toast } from "sonner";

interface AnalysisResultsProps {
  result: AnalysisResponse;
}

export const AnalysisResults = ({ result }: AnalysisResultsProps) => {
  const getScoreColor = (score: number) => {
    if (score >= 8) return "text-green-600 dark:text-green-400";
    if (score >= 6) return "text-yellow-600 dark:text-yellow-400";
    return "text-red-600 dark:text-red-400";
  };

  const getScoreBadge = (score: number) => {
    if (score >= 8) return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
    if (score >= 6) return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200";
    return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
  };

  const getChangeTypeBadge = (changeType: string) => {
    switch (changeType) {
      case "Standard Change":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200";
      case "Work Order":
        return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200";
      case "CAB Change":
        return "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200";
    }
  };

  const exportToPDF = async () => {
    try {
      const { jsPDF } = await import('jspdf');
      const doc = new jsPDF({ unit: 'pt', format: 'a4' });
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 40;
      const maxLineWidth = pageWidth - margin * 2;
      let y = margin;
      const lineHeight = 14;

      const ensureSpace = (height = lineHeight) => {
        if (y + height > pageHeight - margin) {
          doc.addPage();
          y = margin;
        }
      };

      const writeTitle = (text: string) => {
        doc.setFontSize(18);
        doc.setFont(undefined, 'bold');
        ensureSpace(24);
        doc.text(text, pageWidth / 2, y, { align: 'center' });
        y += 26;
        doc.setFont(undefined, 'normal');
      };

      const writeParagraph = (text: string) => {
        doc.setFontSize(11);
        const lines = doc.splitTextToSize(text, maxLineWidth);
        ensureSpace(lines.length * lineHeight);
        doc.text(lines, margin, y);
        y += lines.length * lineHeight + 8;
      };

      const writeSection = (title: string, content: string) => {
        doc.setFontSize(12);
        doc.setFont(undefined, 'bold');
        ensureSpace(lineHeight + 6);
        doc.text(title, margin, y);
        y += lineHeight;
        doc.setFont(undefined, 'normal');
        writeParagraph(content || 'No content provided.');
      };

      // Title
      writeTitle(result.title || 'MOP Analysis Report');

      // Date
      doc.setFontSize(10);
      doc.setFont(undefined, 'italic');
      ensureSpace(lineHeight);
      doc.text(new Date().toLocaleDateString(), margin, y);
      y += lineHeight + 6;
      doc.setFont(undefined, 'normal');

      // Domain, Change Type & Score
      doc.setFontSize(11);
      doc.setFont(undefined, 'bold');
      ensureSpace(lineHeight);
      doc.text(`Domain: ${result.domain}`, margin, y);
      y += lineHeight;
      if (result.changeType) {
        doc.text(`Change Type: ${result.changeType}`, margin, y);
        y += lineHeight;
      }
      if (result.system) {
        doc.text(`System: ${result.system}`, margin, y);
        y += lineHeight;
      }
      doc.text(`Overall Score: ${result.overallScore.toFixed(1)}/10`, margin, y);
      y += lineHeight + 8;
      doc.setFont(undefined, 'normal');

      // Benefit
      if (result.benefitOfChange) {
        writeSection('Benefit of Change', result.benefitOfChange);
      }

      // Executive Summary
      writeSection('Executive Summary', result.summary || 'No summary provided.');

      // Risk Assessment
      writeSection('Risk Assessment', result.riskAssessment || 'No risk assessment provided.');

      // Sections array
      const sections = [
        { title: 'Pre-Checks', data: result.preChecks },
        { title: 'Operation Steps', data: result.operationSteps },
        { title: 'Rollback Steps', data: result.rollbackSteps },
      ];
      if (result.postChecks) sections.push({ title: 'Post Checks', data: result.postChecks });

      sections.forEach((section) => {
        doc.setFontSize(12);
        doc.setFont(undefined, 'bold');
        ensureSpace(lineHeight);
        doc.text(`${section.title} — Score: ${section.data.score.toFixed(1)}/10`, margin, y);
        y += lineHeight;
        doc.setFont(undefined, 'normal');

        // Findings
        doc.setFont(undefined, 'bold');
        doc.text('Findings:', margin, y);
        doc.setFont(undefined, 'normal');
        y += lineHeight;
        if (section.data.findings && section.data.findings.length > 0) {
          section.data.findings.forEach((f) => {
            const lines = doc.splitTextToSize(`• ${f}`, maxLineWidth - 12);
            ensureSpace(lines.length * lineHeight);
            doc.text(lines, margin + 10, y);
            y += lines.length * lineHeight;
          });
        } else {
          writeParagraph('No findings.');
        }

        // Recommendations
        doc.setFont(undefined, 'bold');
        doc.text('Recommendations:', margin, y);
        doc.setFont(undefined, 'normal');
        y += lineHeight;
        if (section.data.recommendations && section.data.recommendations.length > 0) {
          section.data.recommendations.forEach((r) => {
            const lines = doc.splitTextToSize(`→ ${r}`, maxLineWidth - 12);
            ensureSpace(lines.length * lineHeight);
            doc.text(lines, margin + 10, y);
            y += lines.length * lineHeight;
          });
        } else {
          writeParagraph('No recommendations.');
        }

        y += 8;
      });

      // Footer
      ensureSpace(lineHeight * 2);
      doc.setFontSize(9);
      doc.setFont(undefined, 'italic');
      doc.text(`Generated by MOP Analysis Agent • ${new Date().toLocaleString()}`, margin, pageHeight - margin);

      const filename = `MOP_Analysis_${result.domain}_${new Date().toISOString().split('T')[0]}.pdf`;
      doc.save(filename);

      toast.success('PDF report exported successfully!');
    } catch (error) {
      console.error('PDF export error:', error);
      toast.error('Failed to export PDF');
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-8 duration-700">
      <Card className="p-6 md:p-8 bg-gradient-to-br from-card to-card/50 shadow-lg border-border/50">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
          <div>
            <h2 className="text-2xl font-bold text-foreground">
              {result.title || "Analysis Results"}
            </h2>
            <div className="flex flex-wrap items-center gap-2 mt-2">
              <span className="text-muted-foreground">Domain: {result.domain}</span>
              {result.changeType && (
                <>
                  <span className="text-muted-foreground">•</span>
                  <Badge className={getChangeTypeBadge(result.changeType)}>
                    {result.changeType}
                  </Badge>
                </>
              )}
            </div>
            {result.benefitOfChange && (
              <p className="text-muted-foreground mt-1">Benefit: {result.benefitOfChange}</p>
            )}
            {result.system && (
              <p className="text-muted-foreground mt-1">System: {result.system}</p>
            )}
          </div>
          <div className="flex items-center gap-3">
            <Badge className={`text-2xl px-4 py-2 ${getScoreBadge(result.overallScore)}`}>
              {result.overallScore.toFixed(1)}/10
            </Badge>
            <Button onClick={exportToPDF} variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              Export PDF
            </Button>
          </div>
        </div>

        <div className="space-y-6">
          <div className="p-4 rounded-lg bg-muted/30 border border-border/50">
            <h3 className="font-semibold mb-2 flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              Executive Summary
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">{result.summary}</p>
          </div>

          <div className="p-4 rounded-lg bg-destructive/5 border border-destructive/20">
            <h3 className="font-semibold mb-2 flex items-center gap-2 text-destructive">
              <AlertCircle className="h-5 w-5" />
              Risk Assessment
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">{result.riskAssessment}</p>
          </div>

          <div className={`grid gap-6 ${result.postChecks ? 'md:grid-cols-2 lg:grid-cols-4' : 'md:grid-cols-3'}`}>
            <SectionCard
              title="Pre-Checks"
              score={result.preChecks.score}
              findings={result.preChecks.findings}
              recommendations={result.preChecks.recommendations}
              getScoreColor={getScoreColor}
            />
            <SectionCard
              title="Operation Steps"
              score={result.operationSteps.score}
              findings={result.operationSteps.findings}
              recommendations={result.operationSteps.recommendations}
              getScoreColor={getScoreColor}
            />
            <SectionCard
              title="Rollback Steps"
              score={result.rollbackSteps.score}
              findings={result.rollbackSteps.findings}
              recommendations={result.rollbackSteps.recommendations}
              getScoreColor={getScoreColor}
            />
            {result.postChecks && (
              <SectionCard
                title="Post Checks"
                score={result.postChecks.score}
                findings={result.postChecks.findings}
                recommendations={result.postChecks.recommendations}
                getScoreColor={getScoreColor}
              />
            )}
          </div>

          {/* Basic Summary of Change - NOT included in PDF export */}
          <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
            <h3 className="font-semibold mb-3 flex items-center gap-2 text-primary">
              <FileText className="h-5 w-5" />
              Basic Summary of Change
            </h3>
            <p className="text-xs text-muted-foreground mb-2 italic">
              A simplified explanation of what this change aims to achieve (not included in PDF export)
            </p>
            <Textarea
              value={result.basicSummary || "No basic summary available."}
              readOnly
              className="min-h-[100px] bg-background/50 text-sm leading-relaxed resize-none cursor-default"
            />
          </div>
        </div>
      </Card>
    </div>
  );
};

interface SectionCardProps {
  title: string;
  score: number;
  findings: string[];
  recommendations: string[];
  getScoreColor: (score: number) => string;
}

const SectionCard = ({ title, score, findings, recommendations, getScoreColor }: SectionCardProps) => {
  return (
    <Card className="p-5 space-y-4 hover:shadow-md transition-shadow border-border/50">
      <div>
        <h3 className="font-semibold text-lg mb-2">{title}</h3>
        <div className="flex items-center justify-between mb-2">
          <span className={`text-3xl font-bold ${getScoreColor(score)}`}>
            {score.toFixed(1)}
          </span>
          <span className="text-sm text-muted-foreground">/ 10</span>
        </div>
        <Progress value={score * 10} className="h-2" />
      </div>

      <div className="space-y-3">
        <div>
          <h4 className="text-sm font-semibold mb-2 text-muted-foreground">Findings</h4>
          <ul className="space-y-1">
            {findings.map((finding, idx) => (
              <li key={idx} className="text-xs text-muted-foreground flex gap-2">
                <span className="text-primary">•</span>
                <span>{finding}</span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold mb-2 flex items-center gap-1 text-muted-foreground">
            <CheckCircle2 className="h-3 w-3" />
            Recommendations
          </h4>
          <ul className="space-y-1">
            {recommendations.map((rec, idx) => (
              <li key={idx} className="text-xs text-muted-foreground flex gap-2">
                <span className="text-secondary">→</span>
                <span>{rec}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Card>
  );
};
