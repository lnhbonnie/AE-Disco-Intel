import { useState, useCallback, useEffect } from 'react';
import type { CanonicalClaim, DisplayAuthorship } from '@/lib/canonical-claims';
import { withAeEdit } from '@/lib/canonical-claims';

const CLAIM_EDIT_STORAGE_KEY = 'ae-disco-claim-edits';

type StoredClaimEdit = {
  value: string;
  updatedAt: string;
};

export function usePageEdit(pageId: string) {
  const [editMode, setEditMode] = useState(false);
  const [edits, setEdits] = useState<Record<string, string>>({});

  // Load from local storage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(`ae-disco-edits-${pageId}`);
      if (stored) {
        setEdits(JSON.parse(stored));
      }
    } catch (e) {
      console.error(e);
    }
  }, [pageId]);

  const saveEdits = useCallback((newEdits: Record<string, string>) => {
    try {
      const merged = { ...edits, ...newEdits };
      localStorage.setItem(`ae-disco-edits-${pageId}`, JSON.stringify(merged));
      setEdits(merged);
    } catch (e) {
      console.error(e);
    }
  }, [edits, pageId]);

  const getEditedValue = useCallback((key: string, originalValue: string) => {
    return edits[key] ?? originalValue;
  }, [edits]);

  const getContributor = useCallback((key: string, originalContributor?: string) => {
    if (edits[key] !== undefined) {
      return 'AE Edited';
    }
    return originalContributor;
  }, [edits]);

  const getStoredClaimEdits = useCallback((): Record<string, StoredClaimEdit> => {
    try {
      const stored = localStorage.getItem(CLAIM_EDIT_STORAGE_KEY);
      return stored ? JSON.parse(stored) : {};
    } catch (error) {
      console.error(error);
      return {};
    }
  }, []);

  const saveClaimEdit = useCallback((claimId: string, value: string, legacyKey?: string) => {
    try {
      const claimEdits = getStoredClaimEdits();
      claimEdits[claimId] = { value, updatedAt: new Date().toISOString() };
      localStorage.setItem(CLAIM_EDIT_STORAGE_KEY, JSON.stringify(claimEdits));
      if (legacyKey) {
        const merged = { ...edits, [legacyKey]: value };
        localStorage.setItem(`ae-disco-edits-${pageId}`, JSON.stringify(merged));
        setEdits(merged);
      }
    } catch (error) {
      console.error(error);
    }
  }, [edits, getStoredClaimEdits, pageId]);

  const getClaim = useCallback((claim: CanonicalClaim, legacyKey?: string): CanonicalClaim => {
    const stored = getStoredClaimEdits()[claim.claimId];
    const legacyValue = legacyKey ? edits[legacyKey] : undefined;
    const value = stored?.value ?? legacyValue;
    return value === undefined ? claim : withAeEdit(claim, value);
  }, [edits, getStoredClaimEdits]);

  const getClaimAuthorship = useCallback((claim: CanonicalClaim): DisplayAuthorship => {
    return getClaim(claim).displayedAuthorship;
  }, [getClaim]);

  return {
    editMode,
    setEditMode,
    edits,
    saveEdits,
    getEditedValue,
    getContributor,
    saveClaimEdit,
    getClaim,
    getClaimAuthorship,
  };
}
