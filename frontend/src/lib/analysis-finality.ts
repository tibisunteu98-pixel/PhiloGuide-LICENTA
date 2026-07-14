export function isFinalAnalysis(input: { finalize: boolean; confirmed: boolean; clarificationCount: number }) {
  return input.finalize || input.confirmed || input.clarificationCount === 0;
}

export function shouldUseCloudEnhancement(input: { finalAnalysis: boolean; aiQuotaAllowed: boolean }) {
  return input.finalAnalysis && input.aiQuotaAllowed;
}

export function areValidFinalSourceIds(sourceIds: string[], allowedSourceIds: ReadonlySet<string>) {
  return sourceIds.length <= 3 &&
    new Set(sourceIds).size === sourceIds.length &&
    sourceIds.every((id) => allowedSourceIds.has(id));
}
