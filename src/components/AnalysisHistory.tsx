import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Search, Trash2, FileText } from "lucide-react";
import { format } from "date-fns";
import { AnalysisResponse } from "@/types/analysis";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface SavedAnalysis {
  id: string;
  title: string;
  file_name: string;
  domain: string;
  system: string;
  overall_score: number;
  analysis_data: AnalysisResponse;
  created_at: string;
}

interface AnalysisHistoryProps {
  analyses: SavedAnalysis[];
  onSelect: (analysis: AnalysisResponse) => void;
  onDelete: (id: string) => void;
}

export const AnalysisHistory = ({ analyses, onSelect, onDelete }: AnalysisHistoryProps) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const filteredAnalyses = analyses.filter(
    (analysis) =>
      analysis.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      analysis.file_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      analysis.domain.toLowerCase().includes(searchTerm.toLowerCase()) ||
      analysis.system?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getScoreColor = (score: number) => {
    if (score >= 8) return "bg-success/10 text-success border-success/20";
    if (score >= 6) return "bg-warning/10 text-warning border-warning/20";
    return "bg-destructive/10 text-destructive border-destructive/20";
  };

  return (
    <>
      <Card className="border-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Analysis History
          </CardTitle>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by title, file name, or domain..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9"
            />
          </div>
        </CardHeader>
        <CardContent>
          {filteredAnalyses.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              {searchTerm ? "No analyses found matching your search." : "No saved analyses yet. Upload and analyze a MOP to get started."}
            </p>
          ) : (
            <div className="space-y-3">
              {filteredAnalyses.map((analysis) => (
                <div
                  key={analysis.id}
                  className="flex items-center justify-between p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors cursor-pointer"
                  onClick={() => onSelect(analysis.analysis_data)}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-semibold truncate">{analysis.title || "Untitled"}</p>
                      <Badge variant="outline" className={getScoreColor(analysis.overall_score)}>
                        {analysis.overall_score.toFixed(1)}/10
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground truncate">
                      {analysis.file_name === "Manual Input"
                        ? (analysis.analysis_data.changeManagement?.submittedBy || "Manual Input")
                        : analysis.file_name}
                    </p>
                    <p className="text-sm text-muted-foreground">{analysis.domain}</p>
                    {analysis.system && (
                      <p className="text-sm text-muted-foreground">{analysis.system}</p>
                    )}
                    {analysis.analysis_data.basicSummary && (
                      <p className="text-sm text-muted-foreground mt-2 italic line-clamp-2">
                        {analysis.analysis_data.basicSummary}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground mt-1">
                      {format(new Date(analysis.created_at), "MMM d, yyyy 'at' h:mm a")}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-destructive hover:text-destructive hover:bg-destructive/10"
                    onClick={(e) => {
                      e.stopPropagation();
                      setDeleteId(analysis.id);
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Analysis</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this analysis? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (deleteId) {
                  onDelete(deleteId);
                  setDeleteId(null);
                }
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};