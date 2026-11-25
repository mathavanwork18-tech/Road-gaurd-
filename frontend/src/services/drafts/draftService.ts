export interface ReportDraft {
  id: string; // unique draft id or 'draft-violation' / 'draft-hazard'
  type: 'violation' | 'hazard';
  category: string;
  description: string;
  location: string;
  coordinates?: { lat: number; lng: number };
  evidenceUrl?: string;
  evidenceName?: string;
  updatedAt: number;
  status: 'draft' | 'saving' | 'saved' | 'failed';
}

const STORAGE_PREFIX = 'roadguard_draft_';

export const draftService = {
  getDraft(type: 'violation' | 'hazard'): ReportDraft | null {
    try {
      const raw = localStorage.getItem(`${STORAGE_PREFIX}${type}`);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (err) {
      console.warn('Failed to parse draft from localStorage:', err);
      return null;
    }
  },

  getAllDrafts(): ReportDraft[] {
    const drafts: ReportDraft[] = [];
    const vDraft = this.getDraft('violation');
    if (vDraft && (vDraft.location || vDraft.description || vDraft.category)) {
      drafts.push(vDraft);
    }
    const hDraft = this.getDraft('hazard');
    if (hDraft && (hDraft.location || hDraft.description || hDraft.category)) {
      drafts.push(hDraft);
    }
    return drafts;
  },

  saveDraft(draft: Omit<ReportDraft, 'updatedAt' | 'status'>): ReportDraft {
    const fullDraft: ReportDraft = {
      ...draft,
      id: `draft-${draft.type}`,
      updatedAt: Date.now(),
      status: 'saved',
    };
    try {
      localStorage.setItem(`${STORAGE_PREFIX}${draft.type}`, JSON.stringify(fullDraft));
      window.dispatchEvent(new CustomEvent('roadguard_drafts_updated', { detail: fullDraft }));
    } catch (err) {
      console.error('Failed to save draft to localStorage:', err);
      fullDraft.status = 'failed';
    }
    return fullDraft;
  },

  deleteDraft(type: 'violation' | 'hazard'): void {
    localStorage.removeItem(`${STORAGE_PREFIX}${type}`);
    window.dispatchEvent(new CustomEvent('roadguard_drafts_updated', { detail: { type, deleted: true } }));
  },

  hasDraft(type: 'violation' | 'hazard'): boolean {
    const draft = this.getDraft(type);
    return Boolean(draft && (draft.location || draft.description || draft.evidenceUrl));
  },
};
