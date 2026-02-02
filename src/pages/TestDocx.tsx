import { AnalysisResults } from '@/components/AnalysisResults';
import { AnalysisResponse } from '@/types/analysis';

const sample: AnalysisResponse = {
  title: 'Sample MOP Test',
  domain: 'IP Core',
  benefitOfChange: 'Reduce latency by 10% across core routers.',
  overallScore: 7.5,
  preChecks: { score: 7.0, findings: ['Check A', 'Check B'], recommendations: ['Rec 1'] },
  operationSteps: { score: 8.0, findings: ['Step 1'], recommendations: ['Do X'] },
  rollbackSteps: { score: 6.0, findings: ['Rollback 1'], recommendations: ['Undo X'] },
  postChecks: { score: 9.0, findings: ['Verify Y'], recommendations: ['Confirm Z'] },
  riskAssessment: 'Low to medium risk.',
  summary: 'This change updates routing tables to improve latency.'
};

export default function TestDocx() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-4">Test PDF Export</h1>
      <AnalysisResults result={sample} />
    </div>
  );
}
