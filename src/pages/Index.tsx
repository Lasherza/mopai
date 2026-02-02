import { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { UploadSection } from "@/components/UploadSection";
import { AnalysisResults } from "@/components/AnalysisResults";
import { AnalysisHistory } from "@/components/AnalysisHistory";
import { AnalysisResponse } from "@/types/analysis";
import { getAnalyses, saveAnalysis, deleteAnalysis, SavedAnalysis } from "@/lib/storage";
import { useToast } from "@/hooks/use-toast";

const Index = () => {
  const [analysisResult, setAnalysisResult] = useState<AnalysisResponse | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyses, setAnalyses] = useState<SavedAnalysis[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    loadAnalyses();
  }, []);

  const loadAnalyses = () => {
    try {
      const data = getAnalyses();
      setAnalyses(data);
    } catch (error) {
      console.error("Error loading analyses:", error);
    }
  };

  const handleAnalysisComplete = (result: AnalysisResponse, title: string, fileName: string, system: string) => {
    // Add title and system to the result for display
    const resultWithTitle = { ...result, title, system };
    setAnalysisResult(resultWithTitle);

    // Scroll to results after render
    setTimeout(() => {
      document.getElementById('analysis-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 150);

    // Save to localStorage
    try {
      saveAnalysis({
        title,
        file_name: fileName,
        domain: result.domain,
        system,
        overall_score: result.overallScore,
        analysis_data: resultWithTitle,
      });

      // Reload analyses
      loadAnalyses();

      toast({
        title: "Analysis Saved",
        description: "Analysis has been saved to history.",
      });
    } catch (error) {
      console.error("Error saving analysis:", error);
      toast({
        title: "Save Failed",
        description: "Analysis completed but couldn't be saved to history.",
        variant: "destructive",
      });
    }
  };

  const handleSelectAnalysis = (analysis: AnalysisResponse) => {
    setAnalysisResult(analysis);
    // Scroll to results after a brief delay for render
    setTimeout(() => {
      document.getElementById('analysis-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  const handleDeleteAnalysis = (id: string) => {
    try {
      const deleted = deleteAnalysis(id);

      if (!deleted) {
        throw new Error("Analysis not found");
      }

      toast({
        title: "Analysis Deleted",
        description: "The analysis has been removed from history.",
      });

      // Reload analyses
      loadAnalyses();
    } catch (error) {
      console.error("Error deleting analysis:", error);
      toast({
        title: "Delete Failed",
        description: "Failed to delete the analysis.",
        variant: "destructive",
      });
    }
  };

  const handleClear = () => {
    setAnalysisResult(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted">
      <Header />
      <main className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="space-y-8">
          <div className="text-center space-y-4 pt-8">
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-primary via-secondary to-primary bg-clip-text text-transparent animate-in fade-in slide-in-from-bottom-4 duration-700">
              MOP Analysis Agent
            </h1>
            <p className="text-lg text-muted-foreground max-w-3xl mx-auto animate-in fade-in slide-in-from-bottom-5 duration-700 delay-150">
              AI-powered Method of Procedure analysis for Telco Change Enablement.
              Upload your MOP document and receive comprehensive scoring and recommendations.
            </p>
          </div>

          <UploadSection 
            onAnalysisComplete={handleAnalysisComplete}
            isAnalyzing={isAnalyzing}
            setIsAnalyzing={setIsAnalyzing}
            onClear={handleClear}
          />

          {analysisResult && (
            <div id="analysis-results">
              <AnalysisResults result={analysisResult} />
            </div>
          )}

          {analyses.length > 0 && (
            <AnalysisHistory
              analyses={analyses}
              onSelect={handleSelectAnalysis}
              onDelete={handleDeleteAnalysis}
            />
          )}
        </div>
      </main>
    </div>
  );
};

export default Index;
