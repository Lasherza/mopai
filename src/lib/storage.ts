import { AnalysisResponse } from "@/types/analysis";

const STORAGE_KEY = "mop_analyses";

export interface SavedAnalysis {
  id: string;
  title: string;
  file_name: string;
  domain: string;
  system: string;
  overall_score: number;
  analysis_data: AnalysisResponse;
  created_at: string;
}

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export function getAnalyses(): SavedAnalysis[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return [];
    const analyses = JSON.parse(data) as SavedAnalysis[];
    // Sort by created_at descending
    return analyses.sort((a, b) =>
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  } catch (error) {
    console.error("Error reading from localStorage:", error);
    return [];
  }
}

export function saveAnalysis(data: {
  title: string;
  file_name: string;
  domain: string;
  system: string;
  overall_score: number;
  analysis_data: AnalysisResponse;
}): SavedAnalysis {
  const analyses = getAnalyses();

  const newAnalysis: SavedAnalysis = {
    id: generateId(),
    title: data.title,
    file_name: data.file_name,
    domain: data.domain,
    system: data.system,
    overall_score: data.overall_score,
    analysis_data: data.analysis_data,
    created_at: new Date().toISOString(),
  };

  analyses.unshift(newAnalysis);

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(analyses));
  } catch (error) {
    console.error("Error saving to localStorage:", error);
    throw new Error("Failed to save analysis");
  }

  return newAnalysis;
}

export function deleteAnalysis(id: string): boolean {
  try {
    const analyses = getAnalyses();
    const filtered = analyses.filter(a => a.id !== id);

    if (filtered.length === analyses.length) {
      return false; // Not found
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
    return true;
  } catch (error) {
    console.error("Error deleting from localStorage:", error);
    return false;
  }
}
