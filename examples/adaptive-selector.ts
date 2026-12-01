/** Illustrative heuristic; thresholds must be calibrated experimentally. */
export type Features = {
  expectedCalls: number;
  dependentSteps: number;
  estimatedRecords: number;
  verifiedWorkflowAvailable: boolean;
  compatiblePolicyAndVersion: boolean;
};
export type Mode = "direct-mcp" | "code-mode" | "verified-workflow";
export function selectExecution(f: Features): Mode {
  if (f.verifiedWorkflowAvailable && f.compatiblePolicyAndVersion) return "verified-workflow";
  if (f.expectedCalls <= 2 && f.dependentSteps <= 1) return "direct-mcp";
  if (f.dependentSteps >= 3 || f.estimatedRecords >= 500) return "code-mode";
  return "direct-mcp";
}
