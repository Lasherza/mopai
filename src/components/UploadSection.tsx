import { useState, useCallback } from "react";
import { Upload, FileText, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { TECHNOLOGY_DOMAINS, TechnologyDomain, CHANGE_TYPES, ChangeType, AnalysisResponse } from "@/types/analysis";
import mammoth from "mammoth";

interface UploadSectionProps {
  onAnalysisComplete: (result: AnalysisResponse, title: string, fileName: string, system: string) => void;
  isAnalyzing: boolean;
  setIsAnalyzing: (analyzing: boolean) => void;
  onFileSelect?: (fileName: string) => void;
  onClear?: () => void;
}

export const UploadSection = ({ onAnalysisComplete, isAnalyzing, setIsAnalyzing, onFileSelect, onClear }: UploadSectionProps) => {
  const [title, setTitle] = useState("");
  const [selectedDomain, setSelectedDomain] = useState<TechnologyDomain | "">("");
  const [changeType, setChangeType] = useState<ChangeType | "">("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [preChecks, setPreChecks] = useState("");
  const [operationSteps, setOperationSteps] = useState("");
  const [rollbackSteps, setRollbackSteps] = useState("");
  const [postChecks, setPostChecks] = useState("");
  const [benefitOfChange, setBenefitOfChange] = useState("");
  const [systemWorkedOn, setSystemWorkedOn] = useState("");
  const { toast } = useToast();

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const file = e.dataTransfer.files[0];
    if (file) {
      setSelectedFile(file);
      onFileSelect?.(file.name);
    }
  }, [onFileSelect]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      onFileSelect?.(file.name);
    }
  };

  const handleClear = () => {
    setTitle("");
    setSelectedDomain("");
    setChangeType("");
    setSelectedFile(null);
    setPreChecks("");
    setOperationSteps("");
    setRollbackSteps("");
    setPostChecks("");
    setBenefitOfChange("");
    setSystemWorkedOn("");
    onClear?.();
  };

  const handleAnalyze = async () => {
    const hasFileUploaded = !!selectedFile;
    const hasTextPasted = preChecks.trim() || operationSteps.trim() || rollbackSteps.trim() || postChecks.trim() || benefitOfChange.trim();

    if (!title.trim()) {
      toast({
        title: "Missing Information",
        description: "Please enter a title for this change.",
        variant: "destructive",
      });
      return;
    }

    if (!selectedDomain) {
      toast({
        title: "Missing Information",
        description: "Please select a technology domain.",
        variant: "destructive",
      });
      return;
    }

    if (!changeType) {
      toast({
        title: "Missing Information",
        description: "Please select a change type.",
        variant: "destructive",
      });
      return;
    }

    if (!hasFileUploaded && !hasTextPasted) {
      toast({
        title: "Missing Information",
        description: "Please either upload a MOP document or paste text into the sections below.",
        variant: "destructive",
      });
      return;
    }

    if (hasFileUploaded && hasTextPasted) {
      toast({
        title: "Multiple Input Sources",
        description: "Please use either file upload or text input, not both.",
        variant: "destructive",
      });
      return;
    }

    setIsAnalyzing(true);

    try {
      let documentContent = "";
      let fileName = "Manual Input";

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

      // Call the edge function
      console.log("Calling analyze-mop edge function...", { 
        domain: selectedDomain, 
        fileName,
        contentLength: documentContent.length,
        benefit: benefitOfChange.trim()
      });
      
      const { data, error } = await supabase.functions.invoke("analyze-mop", {
        body: {
          documentContent,
          domain: selectedDomain,
          changeType,
          fileName,
          title: title.trim(),
          benefitOfChange: benefitOfChange.trim(),
          systemWorkedOn: systemWorkedOn.trim(),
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

      onAnalysisComplete(data, title.trim(), fileName, systemWorkedOn.trim());
      
      toast({
        title: "Analysis Complete",
        description: "Your MOP has been analyzed successfully.",
      });
    } catch (error) {
      console.error("Analysis error:", error);
      let errorMessage = "Failed to analyze MOP document.";
      
      if (error instanceof Error) {
        if (error.message.includes("Failed to fetch") || error.message.includes("FunctionsFetchError")) {
          errorMessage = "Network error - the analysis is taking longer than expected. Please try again with a smaller document or check your connection.";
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
    <Card className="p-6 md:p-8 shadow-lg border-border/50 animate-in fade-in slide-in-from-bottom-6 duration-700 delay-300">
      <div className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="title" className="text-base font-semibold">
            Title of Change
          </Label>
          <Textarea
            id="title"
            placeholder="Enter the title of this change..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="min-h-[60px] resize-y"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="domain" className="text-base font-semibold">
            Technology Domain
          </Label>
          <Select value={selectedDomain} onValueChange={(value) => setSelectedDomain(value as TechnologyDomain)}>
            <SelectTrigger id="domain" className="w-full">
              <SelectValue placeholder="Select your technology domain..." />
            </SelectTrigger>
            <SelectContent>
              {TECHNOLOGY_DOMAINS.map((domain) => (
                <SelectItem key={domain} value={domain}>
                  {domain}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="changeType" className="text-base font-semibold">
            Change Type
          </Label>
          <Select value={changeType} onValueChange={(value) => setChangeType(value as ChangeType)}>
            <SelectTrigger id="changeType" className="w-full">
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
          <p className="text-sm text-muted-foreground">
            Standard: Basic analysis | Work Order: Moderate scrutiny | CAB: Rigorous analysis
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="benefit" className="text-base font-semibold">
            Benefit of Change
          </Label>
          <Textarea
            id="benefit"
            placeholder="Describe the expected benefit (e.g., performance improvement, cost reduction, compliance)..."
            value={benefitOfChange}
            onChange={(e) => setBenefitOfChange(e.target.value)}
            className="min-h-[80px] resize-y"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="system" className="text-base font-semibold">
            System / Application / Device worked on
          </Label>
          <Textarea
            id="system"
            placeholder="Specify the specific system, application, or device this change affects (e.g., Router R1, Billing System, Database Server)..."
            value={systemWorkedOn}
            onChange={(e) => setSystemWorkedOn(e.target.value)}
            className="min-h-[60px] resize-y"
          />
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="pre-checks" className="text-base font-semibold">
              Pre-Checks
            </Label>
            <Textarea
              id="pre-checks"
              placeholder="Paste pre-checks content here..."
              value={preChecks}
              onChange={(e) => setPreChecks(e.target.value)}
              className="min-h-[100px] resize-y"
              disabled={!!selectedFile}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="operation-steps" className="text-base font-semibold">
              Operation Steps
            </Label>
            <Textarea
              id="operation-steps"
              placeholder="Paste operation steps content here..."
              value={operationSteps}
              onChange={(e) => setOperationSteps(e.target.value)}
              className="min-h-[100px] resize-y"
              disabled={!!selectedFile}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="rollback-steps" className="text-base font-semibold">
              Rollback Steps
            </Label>
            <Textarea
              id="rollback-steps"
              placeholder="Paste rollback steps content here..."
              value={rollbackSteps}
              onChange={(e) => setRollbackSteps(e.target.value)}
              className="min-h-[100px] resize-y"
              disabled={!!selectedFile}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="post-checks" className="text-base font-semibold">
              Post Checks
            </Label>
            <Textarea
              id="post-checks"
              placeholder="Paste post checks content here..."
              value={postChecks}
              onChange={(e) => setPostChecks(e.target.value)}
              className="min-h-[100px] resize-y"
              disabled={!!selectedFile}
            />
          </div>
        </div>

        <div className="relative py-4">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-border" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-card px-2 text-muted-foreground">Or upload a document</span>
          </div>
        </div>

        <div className="space-y-2">
          <Label className="text-base font-semibold">MOP Document</Label>
          <div
            className={`border-2 border-dashed rounded-lg p-8 text-center transition-all duration-200 ${
              isDragging
                ? "border-primary bg-primary/5 scale-[1.02]"
                : "border-border hover:border-primary/50 hover:bg-muted/50"
            } ${(preChecks || operationSteps || rollbackSteps || postChecks) ? "opacity-50" : ""}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            {selectedFile ? (
              <div className="flex items-center justify-center gap-3 text-foreground">
                <FileText className="h-8 w-8 text-primary" />
                <div className="text-left">
                  <p className="font-medium">{selectedFile.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {(selectedFile.size / 1024).toFixed(2)} KB
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex justify-center">
                  <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
                    <Upload className="h-8 w-8 text-primary" />
                  </div>
                </div>
                <div>
                  <p className="text-foreground font-medium">
                    Drag and drop your MOP document here
                  </p>
                <p className="text-sm text-muted-foreground mt-1">
                    or click to browse (DOCX, TXT, MD, CSV, RTF)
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
          <label htmlFor="file-upload">
            <Button
              type="button"
              variant="outline"
              className="w-full mt-2"
              onClick={() => document.getElementById("file-upload")?.click()}
              disabled={!!(preChecks || operationSteps || rollbackSteps || postChecks)}
            >
              {selectedFile ? "Change File" : "Browse Files"}
            </Button>
          </label>
        </div>

        <div className="flex gap-3">
          <Button
            onClick={handleAnalyze}
            disabled={!selectedDomain || !changeType || !title.trim() || isAnalyzing}
            className="flex-1 h-12 text-base font-semibold bg-gradient-to-r from-primary to-secondary hover:opacity-90 transition-opacity shadow-md"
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
            className="h-12 px-6 text-base font-semibold"
          >
            Clear
          </Button>
        </div>
      </div>
    </Card>
  );
};
