import { useState, useCallback } from "react";
import { Upload, FileText, Loader2, ClipboardEdit, Settings2, LayoutList, FolderUp, AlertTriangle, Paperclip, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { CHANGE_TYPES, ChangeType, AnalysisResponse, ChangeManagementMetadata, CHANGE_STATUSES, CM_CATEGORIES, IMPLEMENTERS, STANDARD_CHANGE_LIST_OPTIONS, ChangeStatus, CMCategory, Implementer, StandardChangeItem, UrgencyLevel, URGENCY_LEVELS, EmbeddedFilesMetadata, AdHocAttachment, AdHocAttachmentsMetadata, EmbeddedFileType } from "@/types/analysis";
import { ChangeManagementFields } from "@/components/ChangeManagementFields";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import mammoth from "mammoth";
import { extractEmbeddedFiles, formatEmbeddedFilesForAnalysis, EmbeddedFilesResult } from "@/lib/docx-embedded";

// Helper function to determine file type from filename
function determineFileType(filename: string): EmbeddedFileType {
  const ext = filename.toLowerCase().split('.').pop() || '';

  // Scripts
  if (['sh', 'bat', 'ps1', 'py', 'pl', 'rb', 'js', 'ts'].includes(ext)) return 'script';

  // Configs
  if (['cfg', 'conf', 'ini', 'yaml', 'yml', 'json', 'xml', 'toml', 'properties'].includes(ext)) return 'config';

  // Images
  if (['png', 'jpg', 'jpeg', 'gif', 'bmp', 'svg', 'webp'].includes(ext)) return 'image';

  // Spreadsheets
  if (['xlsx', 'xls', 'csv', 'ods'].includes(ext)) return 'spreadsheet';

  // Documents
  if (['pdf', 'doc', 'docx', 'txt', 'md', 'rtf'].includes(ext)) return 'document';

  // Diagrams
  if (['vsdx', 'drawio', 'dia'].includes(ext)) return 'diagram';

  return 'other';
}

// Helper function to read file as base64 or text
async function readFileContent(file: File): Promise<string> {
  const fileType = determineFileType(file.name);

  // For text-based files, read as text
  if (['script', 'config', 'document'].includes(fileType)) {
    try {
      const text = await file.text();
      if (text && text.trim().length > 0) {
        return text;
      }
      // If text is empty, fall through to base64
    } catch {
      // If text read fails, fall back to base64
    }
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(new Error(`Failed to read file: ${file.name}`));
      reader.readAsDataURL(file);
    });
  }

  // For binary files (images, spreadsheets, diagrams, etc.), read as base64
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error(`Failed to read file: ${file.name}`));
    reader.readAsDataURL(file);
  });
}

interface UploadSectionProps {
  onAnalysisComplete: (result: AnalysisResponse, title: string, fileName: string, system: string) => void;
  isAnalyzing: boolean;
  setIsAnalyzing: (analyzing: boolean) => void;
  onFileSelect?: (fileName: string) => void;
  onClear?: () => void;
}

export const UploadSection = ({ onAnalysisComplete, isAnalyzing, setIsAnalyzing, onFileSelect, onClear }: UploadSectionProps) => {
  const [title, setTitle] = useState("");
  const [changeType, setChangeType] = useState<ChangeType | "">("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [preChecks, setPreChecks] = useState("");
  const [operationSteps, setOperationSteps] = useState("");
  const [rollbackSteps, setRollbackSteps] = useState("");
  const [postChecks, setPostChecks] = useState("");
  const [benefitOfChange, setBenefitOfChange] = useState("");
  const [systemWorkedOn, setSystemWorkedOn] = useState("");
  const [changeManagement, setChangeManagement] = useState<ChangeManagementMetadata>({
    changeStatus: "New",
    urgency: "Low",
    serviceAffecting: ["None"],
    otherImpact: ["None"],
    impactDescription: "No Impact",
    impactDurationMinutes: 0,
    impactsRoamingSubscribers: "No",
    testedInPreProd: "No",
    regionsAffected: "None",
  });
  const [schedulingRuleOpen, setSchedulingRuleOpen] = useState(false);
  const [schedulingRuleMessage, setSchedulingRuleMessage] = useState("");
  const [embeddedFilesResult, setEmbeddedFilesResult] = useState<EmbeddedFilesResult | null>(null);
  const [adHocAttachments, setAdHocAttachments] = useState<AdHocAttachment[]>([]);
  const { toast } = useToast();

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  // Extract embedded files when a DOCX is selected
  const processFileForEmbedded = useCallback(async (file: File) => {
    setSelectedFile(file);
    onFileSelect?.(file.name);
    setEmbeddedFilesResult(null);

    // Extract embedded files for DOCX files regardless of change type
    const fileNameLower = file.name.toLowerCase();
    if (fileNameLower.endsWith('.docx') || fileNameLower.endsWith('.doc')) {
      try {
        const arrayBuffer = await file.arrayBuffer();
        const result = await extractEmbeddedFiles(arrayBuffer);
        setEmbeddedFilesResult(result);
        if (result.files.length > 0) {
          console.log("Embedded files preview:", result.summary);
        }
      } catch (err) {
        console.warn("Could not preview embedded files:", err);
      }
    }
  }, [onFileSelect]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file) {
      processFileForEmbedded(file);
    }
  }, [processFileForEmbedded]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFileForEmbedded(file);
    }
  };

  const handleAdHocAttachmentSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const newAttachments: AdHocAttachment[] = [];
    const skippedFiles: string[] = [];

    for (const file of files) {
      // Check file size (max 10MB per file)
      if (file.size > 10 * 1024 * 1024) {
        toast({
          title: "File Too Large",
          description: `${file.name} exceeds 10MB limit and will be skipped.`,
          variant: "destructive",
        });
        skippedFiles.push(file.name);
        continue;
      }

      try {
        const content = await readFileContent(file);
        const fileType = determineFileType(file.name);

        newAttachments.push({
          id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          name: file.name,
          type: fileType,
          size: file.size,
          content,
        });
      } catch (error) {
        console.error(`Error reading file ${file.name}:`, error);
        toast({
          title: "File Read Failed",
          description: `Could not read ${file.name}. It will be skipped.`,
          variant: "destructive",
        });
        skippedFiles.push(file.name);
      }
    }

    if (newAttachments.length > 0) {
      setAdHocAttachments((prev) => [...prev, ...newAttachments]);
      toast({
        title: "Attachments Added",
        description: `Added ${newAttachments.length} file(s) for analysis.`,
      });
    } else if (skippedFiles.length > 0) {
      toast({
        title: "No Files Added",
        description: `All selected files were skipped due to errors or size limits.`,
        variant: "destructive",
      });
    }

    // Reset the input
    e.target.value = "";
  };

  const handleRemoveAttachment = (id: string) => {
    setAdHocAttachments((prev) => prev.filter((att) => att.id !== id));
    toast({
      title: "Attachment Removed",
      description: "The attachment has been removed.",
    });
  };

  const handleClear = () => {
    setTitle("");
    setChangeType("");
    setSelectedFile(null);
    setPreChecks("");
    setOperationSteps("");
    setRollbackSteps("");
    setPostChecks("");
    setBenefitOfChange("");
    setSystemWorkedOn("");
    setEmbeddedFilesResult(null);
    setAdHocAttachments([]);
    setChangeManagement({
      changeStatus: "New",
      urgency: "Low",
      serviceAffecting: ["None"],
      otherImpact: ["None"],
      impactDescription: "No Impact",
      impactDurationMinutes: 0,
      impactsRoamingSubscribers: "No",
      testedInPreProd: "No",
      regionsAffected: "None",
    });
    onClear?.();
  };

  const handleAnalyze = async () => {
    const hasFileUploaded = !!selectedFile;
    const hasTextPasted = preChecks.trim() || operationSteps.trim() || rollbackSteps.trim() || postChecks.trim();

    // Validate all required fields
    const requiredChecks: { condition: boolean; message: string }[] = [
      { condition: !title.trim(), message: "Please enter a title for this change." },
      { condition: !changeManagement.cmCategory, message: "Please select a CM Category." },
      { condition: !changeType, message: "Please select a change type." },
      { condition: !changeManagement.changeStatus, message: "Please select a change status." },
      { condition: !benefitOfChange.trim(), message: "Please describe the benefit of this change." },
      { condition: !changeManagement.startDate, message: "Please select a Start Date." },
      { condition: !changeManagement.startTime, message: "Please enter a Start Time." },
      { condition: !changeManagement.endDate, message: "Please select an End Date." },
      { condition: !changeManagement.endTime, message: "Please enter an End Time." },
      { condition: !systemWorkedOn.trim(), message: "Please specify the system / application / device worked on." },
      { condition: !changeManagement.implementedBy, message: "Please select who is implementing the change." },
      { condition: !changeManagement.urgency, message: "Please select an urgency level." },
      { condition: changeManagement.urgency === "High" || changeManagement.urgency === "Emergency" ? !changeManagement.urgencyReason?.trim() : false, message: "Please explain the urgency reason." },
      { condition: !changeManagement.serviceAffecting || changeManagement.serviceAffecting.length === 0, message: "Please select at least one service affecting option." },
      { condition: (changeManagement.serviceAffecting || []).some((s) => s !== "None") && !changeManagement.impactDescription, message: "Please select an impact description." },
      { condition: (changeManagement.serviceAffecting || []).some((s) => s !== "None") && changeManagement.impactDescription === "No Impact", message: "A service-affecting change cannot have 'No Impact' as impact description." },
      { condition: (changeManagement.serviceAffecting || []).some((s) => s !== "None") && (changeManagement.impactDurationMinutes === undefined || changeManagement.impactDurationMinutes === null), message: "Please enter an impact duration." },
      { condition: (changeManagement.serviceAffecting || []).some((s) => s !== "None") && (changeManagement.impactDurationMinutes === 0 || !changeManagement.impactDurationMinutes), message: "A service-affecting change must have an impact duration greater than 0." },
      { condition: changeManagement.cmCategory !== "Software Engineering" && !changeManagement.regionsAffected?.trim(), message: "Please enter the regions affected." },
      { condition: (changeManagement.serviceAffecting || []).some((s) => s !== "None") && !changeManagement.impactsRoamingSubscribers, message: "Please select whether this impacts roaming subscribers." },
      { condition: !changeManagement.thirdPartyRef?.trim(), message: "Please enter a 3rd party reference (or type N/A)." },
      { condition: changeType === "Standard Change" && !changeManagement.standardChangeItem, message: "Please select a standard change item." },
      { condition: changeManagement.cmCategory === "Software Engineering" && !changeManagement.testedInPreProd, message: "Please select whether change was tested in pre-prod." },
      { condition: changeManagement.cmCategory === "Software Engineering" && !changeManagement.passedQA, message: "Please select whether change passed QA." },
      { condition: changeManagement.cmCategory === "Software Engineering" && !changeManagement.requiresAPIChange, message: "Please select whether an API change is required." },
      { condition: changeManagement.cmCategory === "Software Engineering" && !changeManagement.devTechCategory, message: "Please select a dev tech category." },
      { condition: !hasFileUploaded && !hasTextPasted, message: "Please either upload a MOP document or paste text into the sections below." },
    ];

    for (const check of requiredChecks) {
      if (check.condition) {
        toast({ title: "Missing Information", description: check.message, variant: "destructive" });
        return;
      }
    }

    if (hasFileUploaded && hasTextPasted) {
      toast({
        title: "Multiple Input Sources",
        description: "Please use either file upload or text input, not both.",
        variant: "destructive",
      });
      return;
    }

    // Scheduling rules are waived for Standard Changes
    if (changeType !== "Standard Change") {
      // Scheduling rule: Low/Medium urgency tickets must have a start date/time at least 24 hours from now
      if (
        (changeManagement.urgency === "Low" || changeManagement.urgency === "Medium") &&
        changeManagement.startDate &&
        changeManagement.startTime
      ) {
        const scheduledStart = new Date(`${changeManagement.startDate}T${changeManagement.startTime}`);
        const now = new Date();
        const twentyFourHoursFromNow = new Date(now.getTime() + 24 * 60 * 60 * 1000);

        if (scheduledStart < twentyFourHoursFromNow) {
          const formattedMinStart = twentyFourHoursFromNow.toLocaleString(undefined, {
            dateStyle: "medium",
            timeStyle: "short",
          });
          setSchedulingRuleMessage(
            `Scheduling Rule Violation: Changes with "${changeManagement.urgency}" urgency cannot be scheduled within 24 hours of the current time. ` +
            `Your selected start date/time is too soon.\n\n` +
            `Please select a start date/time after ${formattedMinStart}, or change the urgency level to "High" or "Emergency" if this change is time-critical.`
          );
          setSchedulingRuleOpen(true);
          return;
        }
      }

      // Scheduling rule: End date/time must not be before start date/time
      if (
        changeManagement.startDate &&
        changeManagement.startTime &&
        changeManagement.endDate &&
        changeManagement.endTime
      ) {
        const scheduledStart = new Date(`${changeManagement.startDate}T${changeManagement.startTime}`);
        const scheduledEnd = new Date(`${changeManagement.endDate}T${changeManagement.endTime}`);

        if (scheduledEnd <= scheduledStart) {
          setSchedulingRuleMessage(
            `Scheduling Rule Violation: The End Date/Time cannot be before or equal to the Start Date/Time.\n\n` +
            `Start: ${scheduledStart.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}\n` +
            `End: ${scheduledEnd.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}\n\n` +
            `Please correct the End Date/Time so that it falls after the Start Date/Time.`
          );
          setSchedulingRuleOpen(true);
          return;
        }
      }
    }

    // Set defaults for conditionally hidden fields
    const finalChangeManagement = { ...changeManagement };
    if (finalChangeManagement.urgency !== "High" && finalChangeManagement.urgency !== "Emergency") {
      finalChangeManagement.urgencyReason = "N/A";
    }
    if (!(finalChangeManagement.serviceAffecting || []).includes("Other")) {
      finalChangeManagement.otherImpact = ["None"];
    }
    if (changeType !== "Standard Change") {
      finalChangeManagement.standardChangeItem = "Not a Standard Change";
    }
    if (finalChangeManagement.cmCategory !== "Software Engineering") {
      finalChangeManagement.testedInPreProd = "N/A";
      finalChangeManagement.passedQA = "N/A";
      finalChangeManagement.requiresAPIChange = "N/A";
      finalChangeManagement.devTechCategory = "n/a";
    }

    setChangeManagement(finalChangeManagement);
    setIsAnalyzing(true);

    try {
      let documentContent = "";
      let fileName = "Manual Input";
      let originalDocument: { name: string; content: string; mimeType: string } | undefined;

      if (hasFileUploaded && selectedFile) {
        const fileNameLower = selectedFile.name.toLowerCase();
        fileName = selectedFile.name;

        // Extract text based on file type
        if (fileNameLower.endsWith('.docx') || fileNameLower.endsWith('.doc')) {
          // Parse DOCX files
          try {
            const arrayBuffer = await selectedFile.arrayBuffer();
            const result = await mammoth.extractRawText({ arrayBuffer });
            documentContent = result.value;

            if (!documentContent.trim()) {
              throw new Error("Could not extract text from DOCX file. The document may be empty or corrupted.");
            }

            // Extract embedded files (scripts, configs, diagrams, etc.)
            try {
              const embeddedResult = await extractEmbeddedFiles(arrayBuffer);
              setEmbeddedFilesResult(embeddedResult);

              if (embeddedResult.files.length > 0) {
                console.log("Embedded files found:", embeddedResult.summary);

                // Append embedded file content to document for analysis
                const embeddedContent = formatEmbeddedFilesForAnalysis(embeddedResult);
                documentContent += embeddedContent;

                toast({
                  title: "Embedded Files Detected",
                  description: `Found ${embeddedResult.files.length} embedded file(s) that will be included in the analysis.`,
                });
              }
            } catch (embeddedError) {
              console.warn("Could not extract embedded files:", embeddedError);
              // Continue without embedded files - not a critical failure
            }
          } catch (docxError) {
            console.error("DOCX parsing error:", docxError);
            throw new Error("Failed to parse DOCX file. Please ensure it's a valid Word document.");
          }
        } else if (fileNameLower.endsWith('.txt') || fileNameLower.endsWith('.md') || fileNameLower.endsWith('.csv')) {
          // Read text files directly
          documentContent = await selectedFile.text();
        } else if (fileNameLower.endsWith('.rtf')) {
          // Read RTF as plain text (basic support)
          const text = await selectedFile.text();
          // Strip RTF formatting codes (basic cleanup)
          documentContent = text.replace(/\{\\[^{}]*\}/g, '').replace(/\\[a-z]+\d* ?/gi, '').replace(/[{}]/g, '');
        } else {
          // Try to read as text for any other file type
          try {
            documentContent = await selectedFile.text();
            if (!documentContent.trim()) {
              throw new Error("Empty file");
            }
          } catch {
            throw new Error("Unsupported file format. Please upload DOCX, TXT, MD, CSV, or RTF files.");
          }
        }

        // Capture original file as base64 for FreeScout attachment
        try {
          const base64 = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => {
              const result = reader.result as string;
              resolve(result.split(",")[1]); // strip "data:...;base64," prefix
            };
            reader.onerror = reject;
            reader.readAsDataURL(selectedFile);
          });
          originalDocument = {
            name: selectedFile.name,
            content: base64,
            mimeType: selectedFile.type || "application/octet-stream",
          };
        } catch (e) {
          console.warn("Could not capture original file for attachment:", e);
        }
      } else {
        // Build document from text fields
        const sections = [];
        if (benefitOfChange.trim()) {
          sections.push(`BENEFIT OF CHANGE:\n${benefitOfChange.trim()}`);
        }
        if (preChecks.trim()) {
          sections.push(`PRE-CHECKS:\n${preChecks.trim()}`);
        }
        if (operationSteps.trim()) {
          sections.push(`OPERATION STEPS:\n${operationSteps.trim()}`);
        }
        if (rollbackSteps.trim()) {
          sections.push(`ROLLBACK STEPS:\n${rollbackSteps.trim()}`);
        }
        if (postChecks.trim()) {
          sections.push(`POST-CHECKS:\n${postChecks.trim()}`);
        }
        documentContent = sections.join("\n\n");
      }

      // Limit document size to prevent timeout issues
      const maxChars = 100000;
      if (documentContent.length > maxChars) {
        documentContent = documentContent.substring(0, maxChars);
        toast({
          title: "Document Truncated",
          description: "Large document was truncated to first 100,000 characters for analysis.",
        });
      }

      // Build embedded files metadata for the response
      let embeddedFilesMetadata: EmbeddedFilesMetadata | undefined;
      if (embeddedFilesResult && embeddedFilesResult.files.length > 0) {
        embeddedFilesMetadata = {
          fileCount: embeddedFilesResult.files.length,
          files: embeddedFilesResult.files.map(f => ({
            name: f.name,
            type: f.type,
            size: f.size,
            // Include base64 content and MIME type for images/diagrams (vision analysis)
            ...(([ 'image', 'diagram'].includes(f.type) && f.content && !f.isTextBased)
              ? { content: f.content, mimeType: f.mimeType }
              : {}),
          })),
          hasScripts: embeddedFilesResult.hasScripts,
          hasConfigs: embeddedFilesResult.hasConfigs,
          hasDiagrams: embeddedFilesResult.hasDiagrams,
          hasSpreadsheets: embeddedFilesResult.hasSpreadsheets,
          summary: embeddedFilesResult.summary,
        };
      }

      // Build ad-hoc attachments metadata
      let adHocAttachmentsMetadata: AdHocAttachmentsMetadata | undefined;
      if (adHocAttachments.length > 0) {
        const hasScripts = adHocAttachments.some(a => a.type === 'script');
        const hasConfigs = adHocAttachments.some(a => a.type === 'config');

        adHocAttachmentsMetadata = {
          attachmentCount: adHocAttachments.length,
          attachments: adHocAttachments,
          hasScripts,
          hasConfigs,
          summary: `${adHocAttachments.length} ad-hoc attachment(s): ${adHocAttachments.map(a => a.name).join(', ')}`,
        };

        // Build comprehensive attachment analysis section
        documentContent += '\n\n' + '='.repeat(80);
        documentContent += '\nAD-HOC ATTACHMENTS SECTION';
        documentContent += '\n' + '='.repeat(80);
        documentContent += '\n\nIMPORTANT: The following files have been uploaded as supporting documentation.';
        documentContent += '\nThey may be referenced in the Pre-Checks, Operation Steps, Rollback Steps, or Post-Checks';
        documentContent += '\nsections above using words like "attached", "see attachment", "refer to", or by filename.';
        documentContent += '\n\nYou MUST analyze each attachment and correlate it with the MOP sections that reference it.\n';

        adHocAttachments.forEach((att, index) => {
          documentContent += `\n${'─'.repeat(80)}`;
          documentContent += `\nATTACHMENT ${index + 1} OF ${adHocAttachments.length}`;
          documentContent += `\nFile Name: ${att.name}`;
          documentContent += `\nFile Type: ${att.type}`;
          documentContent += `\nFile Size: ${(att.size / 1024).toFixed(2)} KB`;
          documentContent += `\n${'─'.repeat(80)}\n`;

          let contentPreview = att.content;
          // If it's base64 image/diagram, note it's attached for visual analysis
          if (att.content.startsWith('data:')) {
            contentPreview = ['image', 'diagram'].includes(att.type)
              ? `[Image attached for visual analysis: ${att.name}]`
              : `[Binary file of type: ${att.type} - Content cannot be displayed as text]`;
          } else {
            // For text files, include full content up to 10000 chars
            contentPreview = att.content.length > 10000
              ? att.content.substring(0, 10000) + '\n\n... [Content truncated - showing first 10000 characters]'
              : att.content;
          }

          documentContent += contentPreview;
          documentContent += `\n\n${'─'.repeat(80)}`;
          documentContent += `\nEND OF ATTACHMENT: ${att.name}`;
          documentContent += `\n${'─'.repeat(80)}\n`;
        });

        documentContent += '\n' + '='.repeat(80);
        documentContent += '\nEND OF AD-HOC ATTACHMENTS SECTION';
        documentContent += '\n' + '='.repeat(80) + '\n';
      }

      // Call the edge function
      console.log("Calling analyze-mop edge function...", {
        domain: finalChangeManagement.cmCategory,
        changeType: changeType || "Standard Change",
        fileName,
        contentLength: documentContent.length,
        benefit: benefitOfChange.trim(),
        embeddedFilesCount: embeddedFilesMetadata?.fileCount || 0,
        adHocAttachmentsCount: adHocAttachmentsMetadata?.attachmentCount || 0,
      });

      const { data, error } = await supabase.functions.invoke("analyze-mop", {
        body: {
          documentContent,
          domain: finalChangeManagement.cmCategory,
          changeType: changeType || "Standard Change",
          fileName,
          benefitOfChange: benefitOfChange.trim(),
          systemWorkedOn: systemWorkedOn.trim(),
          embeddedFiles: embeddedFilesMetadata,
          adHocAttachments: adHocAttachmentsMetadata,
        },
      });

      console.log("Edge function response:", { data: !!data, error });

      if (error) {
        console.error("Edge function error:", error);
        throw new Error(error.message || "Failed to analyze document");
      }

      if (!data) {
        throw new Error("No analysis data received from the server");
      }

      if (data.error === "TIMEOUT") {
        throw new Error("TIMEOUT");
      }

      const enrichedData = {
        ...data,
        changeManagement: finalChangeManagement,
        rawPreChecks: preChecks.trim(),
        rawOperationSteps: operationSteps.trim(),
        rawRollbackSteps: rollbackSteps.trim(),
        rawPostChecks: postChecks.trim(),
        embeddedFiles: embeddedFilesMetadata,
        adHocAttachments: adHocAttachmentsMetadata,
        originalDocument,
      };
      onAnalysisComplete(enrichedData, title.trim(), fileName, systemWorkedOn.trim());
      
      toast({
        title: "Analysis Complete",
        description: "Your MOP has been analyzed successfully.",
      });
    } catch (error) {
      console.error("Analysis error:", error);
      let errorMessage = "Failed to analyze MOP document.";
      
      if (error instanceof Error) {
        if (error.message === "TIMEOUT" || error.message.includes("timed out") || error.message.includes("504")) {
          errorMessage = "Analysis timed out — the document may be too large or the AI service is under load. Try a smaller document or reduce attachments.";
        } else if (error.message.includes("Failed to fetch") || error.message.includes("FunctionsFetchError")) {
          errorMessage = "Network error — could not reach the analysis service. Please check your connection and try again.";
        } else if (error.message.includes("rate limit")) {
          errorMessage = "Rate limit exceeded. Please wait a moment and try again.";
        } else {
          errorMessage = error.message;
        }
      }
      
      toast({
        title: "Analysis Failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <>
    <Card className="p-6 md:p-8 shadow-lg border-border/50 animate-in fade-in slide-in-from-bottom-6 duration-700 delay-300 overflow-hidden">
      <div className="space-y-8">

        {/* ── Section 1: Change Overview ── */}
        <div className="form-section">
          <div className="form-section-header">
            <div className="form-section-icon bg-primary/10 text-primary">
              <ClipboardEdit className="h-4 w-4" />
            </div>
            <span className="form-section-title">Change Overview</span>
          </div>

          <div className="space-y-2">
            <Label htmlFor="submittedBy" className="text-sm font-medium">
              Submitted By
            </Label>
            <Input
              id="submittedBy"
              placeholder="e.g. John Smith"
              value={changeManagement.submittedBy || ""}
              onChange={(e) => setChangeManagement({ ...changeManagement, submittedBy: e.target.value })}
              className="bg-background/60 focus:bg-background transition-colors"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="title" className="text-sm font-medium">
              Title of Change
            </Label>
            <Textarea
              id="title"
              placeholder="Enter the title of this change..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="min-h-[60px] resize-y bg-background/60 focus:bg-background transition-colors"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="benefit" className="text-sm font-medium">
              Benefit of Change
            </Label>
            <Textarea
              id="benefit"
              placeholder="Describe the expected benefit (e.g., performance improvement, cost reduction, compliance)..."
              value={benefitOfChange}
              onChange={(e) => setBenefitOfChange(e.target.value)}
              className="min-h-[80px] resize-y bg-background/60 focus:bg-background transition-colors"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="cmCategory" className="text-sm font-medium">
              CM Category
            </Label>
            <Select
              value={changeManagement.cmCategory || ""}
              onValueChange={(v) => {
                const category = v as CMCategory;
                const updates: Partial<ChangeManagementMetadata> = { cmCategory: category };
                if (category === "Software Engineering") {
                  updates.regionsAffected = "None";
                }
                setChangeManagement({ ...changeManagement, ...updates });
              }}
            >
              <SelectTrigger id="cmCategory" className="w-full bg-background/60">
                <SelectValue placeholder="Select category..." />
              </SelectTrigger>
              <SelectContent>
                {CM_CATEGORIES.map((c) => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="urgency" className="text-sm font-medium">Urgency</Label>
              <Select
                value={changeManagement.urgency || ""}
                onValueChange={(v) => setChangeManagement({ ...changeManagement, urgency: v as UrgencyLevel })}
                disabled={isAnalyzing}
              >
                <SelectTrigger id="urgency" className="w-full bg-background/60">
                  <SelectValue placeholder="Select urgency..." />
                </SelectTrigger>
                <SelectContent>
                  {URGENCY_LEVELS.map((u) => (
                    <SelectItem key={u} value={u}>{u}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {(changeManagement.urgency === "High" || changeManagement.urgency === "Emergency") && (
              <div className="space-y-2">
                <Label htmlFor="urgencyReason" className="text-sm font-medium">If High Urgency / Emergency - Why?</Label>
                <Input
                  id="urgencyReason"
                  placeholder="Explain the urgency..."
                  value={changeManagement.urgencyReason || ""}
                  onChange={(e) => setChangeManagement({ ...changeManagement, urgencyReason: e.target.value })}
                  className="bg-background/60"
                  disabled={isAnalyzing}
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="changeType" className="text-sm font-medium">
                Change Type
              </Label>
              <Select value={changeType} onValueChange={(value) => setChangeType(value as ChangeType)}>
                <SelectTrigger id="changeType" className="w-full bg-background/60">
                  <SelectValue placeholder="Select change type..." />
                </SelectTrigger>
                <SelectContent>
                  {CHANGE_TYPES.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Standard: Basic | Work Order: Moderate | CAB: Rigorous
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="changeStatus" className="text-sm font-medium">
                Change Status
              </Label>
              <Select
                value={changeManagement.changeStatus || ""}
                onValueChange={(v) => setChangeManagement({ ...changeManagement, changeStatus: v as ChangeStatus })}
              >
                <SelectTrigger id="changeStatus" className="w-full bg-background/60">
                  <SelectValue placeholder="Select status..." />
                </SelectTrigger>
                <SelectContent>
                  {CHANGE_STATUSES.map((s) => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startDate" className="text-sm font-medium">
                Start Date <span className="text-destructive">*</span>
              </Label>
              <Input
                id="startDate"
                type="date"
                value={changeManagement.startDate || ""}
                onChange={(e) => setChangeManagement({ ...changeManagement, startDate: e.target.value })}
                className="bg-background/60"
                disabled={isAnalyzing}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="startTime" className="text-sm font-medium">
                Start Time (hh:mm) <span className="text-destructive">*</span>
              </Label>
              <Input
                id="startTime"
                type="time"
                value={changeManagement.startTime || ""}
                onChange={(e) => setChangeManagement({ ...changeManagement, startTime: e.target.value })}
                className="bg-background/60"
                disabled={isAnalyzing}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="endDate" className="text-sm font-medium">
                End Date <span className="text-destructive">*</span>
              </Label>
              <Input
                id="endDate"
                type="date"
                value={changeManagement.endDate || ""}
                onChange={(e) => setChangeManagement({ ...changeManagement, endDate: e.target.value })}
                className="bg-background/60"
                disabled={isAnalyzing}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="endTime" className="text-sm font-medium">
                End Time (hh:mm) <span className="text-destructive">*</span>
              </Label>
              <Input
                id="endTime"
                type="time"
                value={changeManagement.endTime || ""}
                onChange={(e) => setChangeManagement({ ...changeManagement, endTime: e.target.value })}
                className="bg-background/60"
                disabled={isAnalyzing}
              />
            </div>
          </div>
        </div>

        {/* ── Section 2: MOP Content ── */}
        <div className="form-section">
          <div className="form-section-header">
            <div className="form-section-icon bg-primary/10 text-primary">
              <LayoutList className="h-4 w-4" />
            </div>
            <span className="form-section-title">MOP Content</span>
          </div>
          <p className="text-xs text-muted-foreground mb-2">If additional MOP is uploaded, indicate with "Attached" in the text box below</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="pre-checks" className="text-sm font-medium">
                Pre-Checks
              </Label>
              <Textarea
                id="pre-checks"
                placeholder="Paste pre-checks content here..."
                value={preChecks}
                onChange={(e) => setPreChecks(e.target.value)}
                className="min-h-[100px] resize-y bg-background/60 focus:bg-background transition-colors"
                disabled={!!selectedFile}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="operation-steps" className="text-sm font-medium">
                Operation Steps
              </Label>
              <Textarea
                id="operation-steps"
                placeholder="Paste operation steps content here..."
                value={operationSteps}
                onChange={(e) => setOperationSteps(e.target.value)}
                className="min-h-[100px] resize-y bg-background/60 focus:bg-background transition-colors"
                disabled={!!selectedFile}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="rollback-steps" className="text-sm font-medium">
                Rollback Steps
              </Label>
              <Textarea
                id="rollback-steps"
                placeholder="Paste rollback steps content here..."
                value={rollbackSteps}
                onChange={(e) => setRollbackSteps(e.target.value)}
                className="min-h-[100px] resize-y bg-background/60 focus:bg-background transition-colors"
                disabled={!!selectedFile}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="post-checks" className="text-sm font-medium">
                Post Checks
              </Label>
              <Textarea
                id="post-checks"
                placeholder="Paste post checks content here..."
                value={postChecks}
                onChange={(e) => setPostChecks(e.target.value)}
                className="min-h-[100px] resize-y bg-background/60 focus:bg-background transition-colors"
                disabled={!!selectedFile}
              />
            </div>
          </div>
        </div>

        {/* ── Section 3: Classification & Assignment ── */}
        <div className="form-section">
          <div className="form-section-header">
            <div className="form-section-icon bg-secondary/10 text-secondary">
              <Settings2 className="h-4 w-4" />
            </div>
            <span className="form-section-title">Classification & Assignment</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="system" className="text-sm font-medium">
                Name / Model of System or Application being worked on?
              </Label>
              <Textarea
                id="system"
                placeholder="e.g., Router R1, Billing System, Database Server..."
                value={systemWorkedOn}
                onChange={(e) => setSystemWorkedOn(e.target.value)}
                className="min-h-[60px] resize-y bg-background/60 focus:bg-background transition-colors"
              />
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="implementedBy" className="text-sm font-medium">
                  Change Implemented By
                </Label>
                <Select
                  value={changeManagement.implementedBy || ""}
                  onValueChange={(v) => setChangeManagement({ ...changeManagement, implementedBy: v as Implementer })}
                >
                  <SelectTrigger id="implementedBy" className="w-full bg-background/60">
                    <SelectValue placeholder="Select implementer..." />
                  </SelectTrigger>
                  <SelectContent>
                    {IMPLEMENTERS.map((i) => (
                      <SelectItem key={i} value={i}>{i}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {changeType === "Standard Change" && (
            <div className="space-y-2">
              <Label htmlFor="standardChangeItem" className="text-sm font-medium">
                Standard Change List
              </Label>
              <Select
                value={changeManagement.standardChangeItem || ""}
                onValueChange={(v) => setChangeManagement({ ...changeManagement, standardChangeItem: v as StandardChangeItem })}
              >
                <SelectTrigger id="standardChangeItem" className="w-full bg-background/60">
                  <SelectValue placeholder="Select standard change..." />
                </SelectTrigger>
                <SelectContent>
                  {STANDARD_CHANGE_LIST_OPTIONS.map((s) => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>

        {/* ── Section 3: Change Management Details (Accordion) ── */}
        <ChangeManagementFields
          metadata={changeManagement}
          onChange={setChangeManagement}
          disabled={isAnalyzing}
        />

        {/* ── Section 4: Document Upload ── */}
        <div className="form-section">
          <div className="form-section-header">
            <div className="form-section-icon bg-accent/10 text-accent">
              <FolderUp className="h-4 w-4" />
            </div>
            <span className="form-section-title">Upload a Document</span>
          </div>

          <div
            className={`border-2 border-dashed rounded-xl p-8 text-center transition-all duration-300 cursor-pointer ${
              isDragging
                ? "border-primary bg-primary/5 scale-[1.01] shadow-inner"
                : "border-border/70 hover:border-primary/40 hover:bg-muted/30"
            } ${(preChecks || operationSteps || rollbackSteps || postChecks) ? "opacity-40 pointer-events-none" : ""}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => document.getElementById("file-upload")?.click()}
          >
            {selectedFile ? (
              <div className="flex items-center justify-center gap-4 text-foreground">
                <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <FileText className="h-6 w-6 text-primary" />
                </div>
                <div className="text-left">
                  <p className="font-semibold text-sm">{selectedFile.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {(selectedFile.size / 1024).toFixed(2)} KB — Click to change
                  </p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 ml-2 rounded-full hover:bg-destructive/10"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedFile(null);
                    setEmbeddedFilesResult(null);
                    onFileSelect?.("");
                    const fileInput = document.getElementById("file-upload") as HTMLInputElement;
                    if (fileInput) fileInput.value = "";
                  }}
                  disabled={isAnalyzing}
                  title="Remove uploaded file"
                >
                  <X className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex justify-center">
                  <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center">
                    <Upload className="h-7 w-7 text-primary" />
                  </div>
                </div>
                <div>
                  <p className="text-foreground font-medium text-sm">
                    Drag and drop your MOP document here
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    or click to browse — DOCX, TXT, MD, CSV, RTF
                  </p>
                </div>
              </div>
            )}
            <input
              type="file"
              className="hidden"
              id="file-upload"
              accept=".docx,.doc,.txt,.md,.csv,.rtf"
              onChange={handleFileSelect}
              disabled={!!(preChecks || operationSteps || rollbackSteps || postChecks)}
            />
          </div>

          {/* Embedded files indicator */}
          {selectedFile && embeddedFilesResult && embeddedFilesResult.files.length > 0 && (
            <div className="mt-4 p-4 rounded-lg bg-muted/50 border border-border/50">
              <div className="flex items-center gap-2 mb-2">
                <Paperclip className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium">Embedded Files Detected</span>
                <Badge variant="secondary" className="ml-auto">
                  {embeddedFilesResult.files.length} file(s)
                </Badge>
              </div>
              <div className="flex flex-wrap gap-2">
                {embeddedFilesResult.hasScripts && (
                  <Badge variant="outline" className="text-xs">Scripts</Badge>
                )}
                {embeddedFilesResult.hasConfigs && (
                  <Badge variant="outline" className="text-xs">Configs</Badge>
                )}
                {embeddedFilesResult.hasDiagrams && (
                  <Badge variant="outline" className="text-xs">Diagrams/Images</Badge>
                )}
                {embeddedFilesResult.hasSpreadsheets && (
                  <Badge variant="outline" className="text-xs">Spreadsheets</Badge>
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                These files will be included in the analysis for comprehensive review.
              </p>
            </div>
          )}

          {/* Hint for uploads without embedded files */}
          {selectedFile && (!embeddedFilesResult || embeddedFilesResult.files.length === 0) && (
            <p className="mt-2 text-xs text-muted-foreground">
              Tip: Embedding configuration scripts, network diagrams, or device lists in your DOCX can improve the quality of the analysis.
            </p>
          )}
        </div>

        {/* ── Section 5: Ad-Hoc Attachments ── */}
        <div className="form-section">
          <div className="form-section-header">
            <div className="form-section-icon bg-accent/10 text-accent">
              <Paperclip className="h-4 w-4" />
            </div>
            <span className="form-section-title">Additional Attachments (Optional)</span>
          </div>

          <p className="text-sm text-muted-foreground mb-4">
            Upload scripts, configurations, XML files (e.g. Radio Network exports), diagrams, or other supporting files for this change. These files will be analyzed along with your MOP document. You may reference them in the Pre-Checks, Operation Steps, Rollback Steps, or Post-Checks fields using "attached" text.
          </p>

          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <input
                type="file"
                id="adhoc-attachments"
                className="hidden"
                multiple
                accept=".sh,.bat,.ps1,.py,.pl,.rb,.js,.ts,.cfg,.conf,.ini,.yaml,.yml,.json,.xml,.toml,.properties,.png,.jpg,.jpeg,.gif,.bmp,.svg,.xlsx,.xls,.csv,.pdf,.doc,.docx,.txt,.md,.rtf,.vsdx,.drawio,text/xml,application/xml,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                onChange={handleAdHocAttachmentSelect}
                disabled={isAnalyzing}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => document.getElementById('adhoc-attachments')?.click()}
                disabled={isAnalyzing}
                className="gap-2"
              >
                <Paperclip className="h-4 w-4" />
                Add Attachments
              </Button>
              {adHocAttachments.length > 0 && (
                <Badge variant="secondary">
                  {adHocAttachments.length} file(s) attached
                </Badge>
              )}
            </div>

            {adHocAttachments.length > 0 && (
              <div className="space-y-2">
                {adHocAttachments.map((attachment) => (
                  <div
                    key={attachment.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-muted/50 border border-border/50"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded bg-primary/10 flex items-center justify-center">
                        {attachment.type === 'script' && <FileText className="h-4 w-4 text-primary" />}
                        {attachment.type === 'config' && <Settings2 className="h-4 w-4 text-primary" />}
                        {attachment.type === 'image' && <FileText className="h-4 w-4 text-primary" />}
                        {attachment.type === 'spreadsheet' && <FileText className="h-4 w-4 text-primary" />}
                        {attachment.type === 'document' && <FileText className="h-4 w-4 text-primary" />}
                        {attachment.type === 'diagram' && <FileText className="h-4 w-4 text-primary" />}
                        {attachment.type === 'other' && <FileText className="h-4 w-4 text-primary" />}
                      </div>
                      <div>
                        <p className="text-sm font-medium">{attachment.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {attachment.type} • {(attachment.size / 1024).toFixed(2)} KB
                        </p>
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveAttachment(attachment.id)}
                      disabled={isAnalyzing}
                      className="h-8 w-8 p-0"
                    >
                      <X className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ── Action Buttons ── */}
        <div className="flex gap-3 pt-2">
          <Button
            onClick={handleAnalyze}
            disabled={!title.trim() || !changeManagement.cmCategory || !changeType || !changeManagement.changeStatus || !benefitOfChange.trim() || !changeManagement.startDate || !changeManagement.startTime || !changeManagement.endDate || !changeManagement.endTime || !systemWorkedOn.trim() || !changeManagement.implementedBy || !changeManagement.urgency || ((changeManagement.serviceAffecting || []).some((s) => s !== "None") && !changeManagement.impactDescription) || (changeManagement.cmCategory !== "Software Engineering" && !changeManagement.regionsAffected?.trim()) || ((changeManagement.serviceAffecting || []).some((s) => s !== "None") && !changeManagement.impactsRoamingSubscribers) || !changeManagement.thirdPartyRef?.trim() || ((changeManagement.serviceAffecting || []).some((s) => s !== "None") && (changeManagement.impactDurationMinutes === undefined || changeManagement.impactDurationMinutes === null)) || (!selectedFile && !(preChecks.trim() || operationSteps.trim() || rollbackSteps.trim() || postChecks.trim())) || isAnalyzing}
            className="flex-1 h-12 text-sm font-semibold bg-gradient-to-r from-primary to-secondary hover:opacity-90 transition-all shadow-md hover:shadow-lg rounded-xl"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Analyzing MOP...
              </>
            ) : (
              "Analyze MOP Document"
            )}
          </Button>
          <Button
            onClick={handleClear}
            disabled={isAnalyzing}
            variant="outline"
            className="h-12 px-6 text-sm font-semibold rounded-xl hover:bg-muted/50 transition-colors"
          >
            Clear
          </Button>
        </div>
      </div>
    </Card>

    <AlertDialog open={schedulingRuleOpen} onOpenChange={setSchedulingRuleOpen}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2 text-destructive">
            <AlertTriangle className="h-5 w-5" />
            Scheduling Rule Violation
          </AlertDialogTitle>
          <AlertDialogDescription className="whitespace-pre-line text-sm">
            {schedulingRuleMessage}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogAction onClick={() => setSchedulingRuleOpen(false)}>
            Understood
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
    </>
  );
};
