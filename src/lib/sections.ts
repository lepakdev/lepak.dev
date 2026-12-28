export function hasPublishedNotes(noteCount: number): boolean {
  return noteCount > 0;
}

export function notesSectionLabel(): string {
  return "02 / NOTES";
}

export function lepakSectionLabel(noteCount: number): string {
  return hasPublishedNotes(noteCount) ? "03 / LEPAK" : "02 / LEPAK";
}

export function ogFooterLabels(noteCount: number): string[] {
  if (hasPublishedNotes(noteCount)) {
    return ["01 / SPOTLIGHTS", "02 / NOTES", "03 / LEPAK"];
  }
  return ["01 / SPOTLIGHTS", "02 / LEPAK"];
}
