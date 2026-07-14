export function isFinalAnalysis(input: { finalize: boolean; confirmed: boolean; clarificationCount: number }) {
  return input.finalize || input.confirmed || input.clarificationCount === 0;
}
