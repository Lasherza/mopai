import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertCircle, CheckCircle2, TrendingUp, Download, FileText, ClipboardList, ChevronDown, Send, Loader2 } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { AnalysisResponse, ChangeManagementMetadata } from "@/types/analysis";
import { createFreeScoutTicket, buildTicketFromAnalysis, postAnalysisNote } from "@/lib/freescout";
import { toast } from "sonner";

const FREESCOUT_MIN_SCORE = 7;

interface AnalysisResultsProps {
  result: AnalysisResponse;
}

export const AnalysisResults = ({ result }: AnalysisResultsProps) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [ticketSubmitted, setTicketSubmitted] = useState(false);
  const [showEmailDialog, setShowEmailDialog] = useState(false);
  const [showBelowThresholdDialog, setShowBelowThresholdDialog] = useState(false);
  const [submitterEmail, setSubmitterEmail] = useState("");

  const isSoftwareEngineering = result.changeManagement?.cmCategory === "Software Engineering";
  const isTestCategory = result.changeManagement?.cmCategory === "Test";
  const meetsScoreThreshold = isSoftwareEngineering || isTestCategory || result.overallScore >= FREESCOUT_MIN_SCORE;

  // Reset ticket submission state when the analysis result changes
  useEffect(() => {
    setTicketSubmitted(false);
    setSubmitterEmail("");
  }, [result]);

  // Auto-show the below-threshold dialog when analysis results load with a failing score
  useEffect(() => {
    if (!meetsScoreThreshold) {
      setShowBelowThresholdDialog(true);
    }
  }, [result.overallScore]);

  const handleSubmitTicketClick = () => {
    if (meetsScoreThreshold) {
      setShowEmailDialog(true);
    } else {
      setShowBelowThresholdDialog(true);
    }
  };

  const handleTicketSubmit = async () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(submitterEmail)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = buildTicketFromAnalysis(
        result,
        result.changeManagement || {},
        submitterEmail,
      );
      const ticket = await createFreeScoutTicket(payload);

      // Post analysis scoring as internal note
      if (ticket.id) {
        postAnalysisNote(ticket.id, result, result.changeManagement?.cmCategory).catch((err) =>
          console.error("Failed to post analysis note:", err)
        );
      }

      setTicketSubmitted(true);
      setShowEmailDialog(false);
      toast.success(`Ticket created successfully (ID: ${ticket.id || "N/A"})`);
    } catch (error) {
      console.error("FreeScout ticket creation failed:", error);
      toast.error(error instanceof Error ? error.message : "Failed to create ticket. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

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

      // PDF Layout Constants
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = { top: 50, right: 40, bottom: 50, left: 40 };
      const contentWidth = pageWidth - margin.left - margin.right;
      let y = margin.top + 20;

      // Color System (RGB)
      const colors = {
        primary: [18, 150, 179],
        secondary: [37, 173, 191],
        scoreHigh: [34, 197, 94],
        scoreMedium: [234, 179, 8],
        scoreLow: [239, 68, 68],
        textDark: [30, 41, 59],
        textMedium: [71, 85, 105],
        textLight: [148, 163, 184],
        bgSection: [241, 245, 249],
        bgInfo: [219, 234, 254],
        bgWarning: [254, 243, 199],
        bgSuccess: [240, 253, 244],
        borderLight: [226, 232, 240]
      };

      // Helper: Get score color
      const getScoreColor = (score: number): number[] => {
        if (score >= 8) return colors.scoreHigh;
        if (score >= 6) return colors.scoreMedium;
        return colors.scoreLow;
      };

      // Helper: Ensure space for content
      const ensureSpace = (height: number) => {
        if (y + height > pageHeight - margin.bottom) {
          doc.addPage();
          y = margin.top + 40;
        }
      };

      // Helper: Draw progress bar
      const drawProgressBar = (x: number, yPos: number, width: number, score: number) => {
        const height = 8;
        const fillWidth = (width * score) / 10;
        const color = getScoreColor(score);

        // Background
        doc.setFillColor(226, 232, 240);
        doc.rect(x, yPos, width, height, 'F');

        // Fill
        doc.setFillColor(color[0], color[1], color[2]);
        doc.rect(x, yPos, fillWidth, height, 'F');
      };

      // Helper: Draw info box with colored border
      const drawInfoBox = (title: string, content: string, bgColor: number[], borderColor: number[], icon: string) => {
        ensureSpace(60);
        const boxHeight = Math.min(100, content.length / 3 + 40);

        // Background
        doc.setFillColor(bgColor[0], bgColor[1], bgColor[2]);
        doc.rect(margin.left, y, contentWidth, boxHeight, 'F');

        // Left accent border
        doc.setFillColor(borderColor[0], borderColor[1], borderColor[2]);
        doc.rect(margin.left, y, 4, boxHeight, 'F');

        // Icon and title
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(colors.textDark[0], colors.textDark[1], colors.textDark[2]);
        doc.text(`${icon} ${title}`, margin.left + 15, y + 20);

        // Content
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(colors.textMedium[0], colors.textMedium[1], colors.textMedium[2]);
        const lines = doc.splitTextToSize(content, contentWidth - 30);
        doc.text(lines, margin.left + 15, y + 35);

        y += boxHeight + 15;
      };

      // === TITLE PAGE ===
      // Main title
      doc.setFontSize(24);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(colors.textDark[0], colors.textDark[1], colors.textDark[2]);
      const titleLines = doc.splitTextToSize(result.title || 'MOP Analysis Report', contentWidth);
      doc.text(titleLines, pageWidth / 2, y, { align: 'center' });
      y += titleLines.length * 28 + 10;

      // Date
      doc.setFontSize(9);
      doc.setFont('helvetica', 'italic');
      doc.setTextColor(colors.textLight[0], colors.textLight[1], colors.textLight[2]);
      doc.text(
        new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
        pageWidth / 2,
        y,
        { align: 'center' }
      );
      y += 20;

      // Colored line (based on score)
      const scoreColor = getScoreColor(result.overallScore);
      doc.setDrawColor(scoreColor[0], scoreColor[1], scoreColor[2]);
      doc.setLineWidth(2);
      doc.line(margin.left, y, pageWidth - margin.right, y);
      y += 30;

      // Overall Score Badge (large, centered)
      const badgeWidth = 100;
      const badgeHeight = 40;
      const badgeX = (pageWidth - badgeWidth) / 2;
      doc.setFillColor(scoreColor[0], scoreColor[1], scoreColor[2]);
      doc.rect(badgeX, y, badgeWidth, badgeHeight, 'F');
      doc.setFontSize(20);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(255, 255, 255);
      doc.text(`${result.overallScore.toFixed(1)}/10`, pageWidth / 2, y + 27, { align: 'center' });
      y += badgeHeight + 10;

      // "Overall Score" label
      doc.setFontSize(10);
      doc.setTextColor(colors.textMedium[0], colors.textMedium[1], colors.textMedium[2]);
      doc.text('Overall Score', pageWidth / 2, y, { align: 'center' });
      y += 30;

      // Metadata Box
      const metaBoxHeight = 80;
      doc.setFillColor(colors.bgInfo[0], colors.bgInfo[1], colors.bgInfo[2]);
      doc.setDrawColor(colors.primary[0], colors.primary[1], colors.primary[2]);
      doc.setLineWidth(1);
      doc.rect(margin.left + 50, y, contentWidth - 100, metaBoxHeight, 'FD');

      let metaY = y + 20;
      const metaX = margin.left + 70;
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');

      // Domain
      doc.setTextColor(colors.primary[0], colors.primary[1], colors.primary[2]);
      doc.setFont('helvetica', 'bold');
      doc.text('●', metaX, metaY);
      doc.setTextColor(colors.textDark[0], colors.textDark[1], colors.textDark[2]);
      doc.text('Domain:', metaX + 10, metaY);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(colors.textMedium[0], colors.textMedium[1], colors.textMedium[2]);
      doc.text(result.domain, metaX + 55, metaY);
      metaY += 15;

      // System (if exists)
      if (result.system) {
        doc.setTextColor(colors.primary[0], colors.primary[1], colors.primary[2]);
        doc.setFont('helvetica', 'bold');
        doc.text('●', metaX, metaY);
        doc.setTextColor(colors.textDark[0], colors.textDark[1], colors.textDark[2]);
        doc.text('System:', metaX + 10, metaY);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(colors.textMedium[0], colors.textMedium[1], colors.textMedium[2]);
        doc.text(result.system, metaX + 55, metaY);
        metaY += 15;
      }

      // Change Type (if exists)
      if (result.changeType) {
        doc.setTextColor(colors.primary[0], colors.primary[1], colors.primary[2]);
        doc.setFont('helvetica', 'bold');
        doc.text('●', metaX, metaY);
        doc.setTextColor(colors.textDark[0], colors.textDark[1], colors.textDark[2]);
        doc.text('Change Type:', metaX + 10, metaY);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(colors.textMedium[0], colors.textMedium[1], colors.textMedium[2]);
        doc.text(result.changeType, metaX + 80, metaY);
      }

      y += metaBoxHeight + 25;

      // Benefit of Change (if exists)
      if (result.benefitOfChange) {
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(colors.textDark[0], colors.textDark[1], colors.textDark[2]);
        doc.text('Benefit of Change', margin.left, y);
        y += 16;

        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(colors.textMedium[0], colors.textMedium[1], colors.textMedium[2]);
        const benefitLines = doc.splitTextToSize(result.benefitOfChange, contentWidth);
        doc.text(benefitLines, margin.left, y);
        y += benefitLines.length * 12 + 20;
      }

      // === PAGE 2: Executive Content ===
      doc.addPage();
      y = margin.top + 40;

      // Executive Summary
      ensureSpace(60);
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(colors.textDark[0], colors.textDark[1], colors.textDark[2]);
      doc.text('Executive Summary', margin.left, y);
      y += 18;

      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(colors.textMedium[0], colors.textMedium[1], colors.textMedium[2]);
      const summaryLines = doc.splitTextToSize(result.summary || 'No summary provided.', contentWidth);
      summaryLines.forEach((line: string) => {
        ensureSpace(14);
        doc.text(line, margin.left, y);
        y += 12;
      });

      y += 25;

      // Risk Assessment
      ensureSpace(60);
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(colors.textDark[0], colors.textDark[1], colors.textDark[2]);
      doc.text('Risk Assessment', margin.left, y);
      y += 18;

      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(colors.textMedium[0], colors.textMedium[1], colors.textMedium[2]);
      const riskLines = doc.splitTextToSize(result.riskAssessment || 'No risk assessment provided.', contentWidth);
      riskLines.forEach((line: string) => {
        ensureSpace(14);
        doc.text(line, margin.left, y);
        y += 12;
      });

      // Add spacing before analysis sections
      y += 35;

      // === ANALYSIS SECTIONS ===
      const sections = [
        { title: 'PRE-CHECKS', data: result.preChecks },
        { title: 'OPERATION STEPS', data: result.operationSteps },
        { title: 'ROLLBACK STEPS', data: result.rollbackSteps },
      ];
      if (result.postChecks) sections.push({ title: 'POST CHECKS', data: result.postChecks });

      sections.forEach((section) => {
        ensureSpace(150);

        // Section header with background
        const sectionColor = getScoreColor(section.data.score);
        doc.setFillColor(colors.bgSection[0], colors.bgSection[1], colors.bgSection[2]);
        doc.setDrawColor(colors.primary[0], colors.primary[1], colors.primary[2]);
        doc.setLineWidth(1);
        doc.rect(margin.left, y, contentWidth, 35, 'FD');

        // Section title
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(colors.primary[0], colors.primary[1], colors.primary[2]);
        doc.text(section.title, margin.left + 15, y + 15);

        // Score
        doc.setTextColor(sectionColor[0], sectionColor[1], sectionColor[2]);
        doc.text(`${section.data.score.toFixed(1)}/10`, pageWidth - margin.right - 15, y + 15, { align: 'right' });

        // Progress bar
        drawProgressBar(margin.left + 15, y + 22, contentWidth - 30, section.data.score);

        y += 50;

        // Findings
        if (section.data.findings && section.data.findings.length > 0) {
          doc.setFontSize(11);
          doc.setFont('helvetica', 'bold');
          doc.setTextColor(colors.textDark[0], colors.textDark[1], colors.textDark[2]);
          doc.text('Findings', margin.left + 15, y);
          y += 14;

          doc.setFontSize(10);
          doc.setFont('helvetica', 'normal');
          section.data.findings.forEach((finding) => {
            ensureSpace(20);

            // Bullet (standard bullet point)
            doc.setTextColor(colors.primary[0], colors.primary[1], colors.primary[2]);
            doc.text('•', margin.left + 20, y);

            // Finding text
            doc.setTextColor(colors.textMedium[0], colors.textMedium[1], colors.textMedium[2]);
            const lines = doc.splitTextToSize(finding, contentWidth - 50);
            doc.text(lines, margin.left + 30, y);
            y += lines.length * 12 + 6;
          });
        }

        y += 18;

        // Recommendations
        if (section.data.recommendations && section.data.recommendations.length > 0) {
          doc.setFontSize(11);
          doc.setFont('helvetica', 'bold');
          doc.setTextColor(colors.scoreHigh[0], colors.scoreHigh[1], colors.scoreHigh[2]);
          doc.text('Recommendations', margin.left + 15, y);
          y += 14;

          doc.setFontSize(10);
          doc.setFont('helvetica', 'normal');
          section.data.recommendations.forEach((rec) => {
            ensureSpace(20);

            // Bullet (standard bullet point)
            doc.setTextColor(colors.scoreHigh[0], colors.scoreHigh[1], colors.scoreHigh[2]);
            doc.text('•', margin.left + 20, y);

            // Recommendation text
            doc.setTextColor(colors.textMedium[0], colors.textMedium[1], colors.textMedium[2]);
            const lines = doc.splitTextToSize(rec, contentWidth - 50);
            doc.text(lines, margin.left + 30, y);
            y += lines.length * 12 + 6;
          });
        }

        y += 20;
      });

      // === ADD HEADERS AND FOOTERS TO ALL PAGES ===
      const totalPages = doc.internal.getNumberOfPages();

      for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);

        // Header (skip on first page)
        if (i > 1) {
          const headerY = 25;

          // Shield icon simulation
          doc.setFillColor(colors.primary[0], colors.primary[1], colors.primary[2]);
          doc.rect(margin.left, headerY - 8, 15, 15, 'F');
          doc.setFontSize(10);
          doc.setFont('helvetica', 'bold');
          doc.setTextColor(255, 255, 255);
          doc.text('◆', margin.left + 7.5, headerY + 2, { align: 'center' });

          // MOP Analyzer text
          doc.setTextColor(colors.textDark[0], colors.textDark[1], colors.textDark[2]);
          doc.setFontSize(11);
          doc.text('MOP Analyzer', margin.left + 20, headerY);

          // Page number
          doc.setFontSize(9);
          doc.setTextColor(colors.textLight[0], colors.textLight[1], colors.textLight[2]);
          doc.text(`Page ${i} of ${totalPages}`, pageWidth - margin.right, headerY, { align: 'right' });

          // Bottom border
          doc.setDrawColor(colors.primary[0], colors.primary[1], colors.primary[2]);
          doc.setLineWidth(2);
          doc.line(margin.left, headerY + 10, pageWidth - margin.right, headerY + 10);
        }

        // Footer (all pages)
        const footerY = pageHeight - 25;

        // Top border
        doc.setDrawColor(colors.borderLight[0], colors.borderLight[1], colors.borderLight[2]);
        doc.setLineWidth(0.5);
        doc.line(margin.left, footerY - 5, pageWidth - margin.right, footerY - 5);

        doc.setFontSize(8);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(colors.textLight[0], colors.textLight[1], colors.textLight[2]);

        // Left: Timestamp
        doc.text(
          new Date().toLocaleString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          }),
          margin.left,
          footerY
        );

        // Center: Branding
        doc.text('ITIL 4 Change Enablement | Telco Operations', pageWidth / 2, footerY, { align: 'center' });

        // Right: Generator
        doc.text('Generated by MOP Analysis Agent', pageWidth - margin.right, footerY, { align: 'right' });
      }

      // Save PDF
      const filename = `MOP_Analysis_${result.domain.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`;
      doc.save(filename);

      toast.success('Professional PDF report exported successfully!');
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
          <div className="flex flex-wrap items-center gap-3 flex-shrink-0">
            <Badge className={`text-2xl px-4 py-2 ${getScoreBadge(result.overallScore)}`}>
              {result.overallScore.toFixed(1)}/10
            </Badge>
            <Button onClick={exportToPDF} variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              Export PDF
            </Button>
            {ticketSubmitted ? (
              <Button disabled variant="outline" size="sm" className="border-green-500 text-green-700 dark:text-green-400">
                <CheckCircle2 className="h-4 w-4 mr-2" />
                Ticket Submitted
              </Button>
            ) : (
              <Button
                onClick={handleSubmitTicketClick}
                disabled={isSubmitting}
                size="sm"
                variant={meetsScoreThreshold ? "default" : "outline"}
                className={meetsScoreThreshold
                  ? "bg-green-600 hover:bg-green-700 text-white"
                  : "border-orange-500 text-orange-700 dark:text-orange-400 hover:bg-orange-50 dark:hover:bg-orange-950"
                }
              >
                {isSubmitting ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : meetsScoreThreshold ? (
                  <Send className="h-4 w-4 mr-2" />
                ) : (
                  <AlertCircle className="h-4 w-4 mr-2" />
                )}
                Submit Ticket
              </Button>
            )}
          </div>
        </div>

        <div className="space-y-6">
          {result.changeManagement && Object.keys(result.changeManagement).length > 0 && (
            <ChangeManagementDisplay metadata={result.changeManagement} />
          )}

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

      {/* Email collection dialog for ticket submission */}
      <Dialog open={showEmailDialog} onOpenChange={setShowEmailDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Submit Ticket to FreeScout</DialogTitle>
            <DialogDescription>
              Enter your email address to create a change management ticket for this MOP analysis.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <Label htmlFor="submitter-email">Email Address</Label>
            <Input
              id="submitter-email"
              type="email"
              placeholder="you@rain.co.za"
              value={submitterEmail}
              onChange={(e) => setSubmitterEmail(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") handleTicketSubmit(); }}
              disabled={isSubmitting}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEmailDialog(false)} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button onClick={handleTicketSubmit} disabled={isSubmitting || !submitterEmail.trim()}>
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4 mr-2" />
                  Submit Ticket
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Below threshold alert dialog */}
      <AlertDialog open={showBelowThresholdDialog} onOpenChange={setShowBelowThresholdDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-orange-600 dark:text-orange-400">
              <AlertCircle className="h-5 w-5" />
              MOP Analysis Score Below Threshold
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm leading-relaxed">
              The overall score of <strong>{result.overallScore.toFixed(1)}/10</strong> is below the
              required minimum of <strong>{FREESCOUT_MIN_SCORE}.0/10</strong>.
              <br /><br />
              This change does not meet the technical requirement and score to be submitted to the
              official rain company ticketing platform. Further work is required as per the
              recommendations provided in the analysis. Please address the recommendations and
              resubmit the MOP for analysis.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction>Understood</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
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

const MetadataField = ({ label, value }: { label: string; value?: string | number }) => {
  if (value === undefined || value === null || value === "") return null;
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-sm font-medium">{String(value)}</p>
    </div>
  );
};

const ChangeManagementDisplay = ({ metadata }: { metadata: ChangeManagementMetadata }) => {
  return (
    <Collapsible>
      <CollapsibleTrigger className="w-full">
        <div className="p-4 rounded-lg bg-muted/30 border border-border/50 flex items-center justify-between cursor-pointer hover:bg-muted/50 transition-colors">
          <h3 className="font-semibold flex items-center gap-2">
            <ClipboardList className="h-5 w-5 text-primary" />
            Change Management Details
          </h3>
          <ChevronDown className="h-4 w-4 text-muted-foreground" />
        </div>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4 border border-t-0 border-border/50 rounded-b-lg">
          <MetadataField label="Change Status" value={metadata.changeStatus} />
          <MetadataField label="CM Category" value={metadata.cmCategory} />
          <MetadataField label="Change Implemented By" value={metadata.implementedBy} />
          <MetadataField label="Standard Change List" value={metadata.standardChangeItem} />
          <MetadataField label="Urgency" value={metadata.urgency} />
          <MetadataField label="Urgency Reason" value={metadata.urgencyReason} />

          <MetadataField label="Start Date" value={metadata.startDate} />
          <MetadataField label="Start Time" value={metadata.startTime} />
          <MetadataField label="End Date" value={metadata.endDate} />
          <MetadataField label="End Time" value={metadata.endTime} />
          <MetadataField label="Service Affecting" value={metadata.serviceAffecting?.join(", ")} />
          <MetadataField label="Other Impact" value={metadata.otherImpact?.join(", ")} />
          <MetadataField label="Impact Description" value={metadata.impactDescription} />
          <MetadataField label="Impact Duration (min)" value={metadata.impactDurationMinutes} />
          <MetadataField label="Regions Affected" value={metadata.regionsAffected} />
          <MetadataField label="3rd Party Ref" value={metadata.thirdPartyRef} />
          <MetadataField label="Impacts Roaming Subscribers" value={metadata.impactsRoamingSubscribers} />
          <MetadataField label="Tested in Pre-Prod" value={metadata.testedInPreProd} />
          <MetadataField label="Passed QA" value={metadata.passedQA} />
          <MetadataField label="Requires API Change" value={metadata.requiresAPIChange} />
          <MetadataField label="Dev Tech Category" value={metadata.devTechCategory} />
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
};
