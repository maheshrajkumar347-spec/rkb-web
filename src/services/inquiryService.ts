import type { InquiryPayload, InquiryResult } from '../types';

const STORAGE_KEY = 'rk_brush_inquiries';

/**
 * Submits quote/inquiry payloads to the Node.js + MySQL backend (/api/inquiries),
 * with local storage fallback only if the backend server is unreachable in offline static mode.
 */
export async function submitInquiry(payload: InquiryPayload): Promise<InquiryResult> {
  const endpoint = (import.meta.env.VITE_INQUIRY_ENDPOINT as string) || '/api/inquiries';

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (response.ok) {
      const data = (await response.json()) as {
        referenceId?: string;
        submittedAt?: string;
      };
      return {
        referenceId: data.referenceId || `RKB-${Date.now().toString(36).toUpperCase()}`,
        submittedAt: data.submittedAt || new Date().toISOString(),
        mode: 'remote',
      };
    }

    const errData = (await response.json().catch(() => ({}))) as { error?: string };
    if (response.status >= 400 && response.status < 500) {
      throw new Error(errData.error || 'Please check your inquiry details and try again.');
    }
  } catch (err) {
    if (err instanceof Error && err.message.startsWith('Please check')) {
      throw err;
    }
    // Network/offline fallback when backend isn't running yet
  }

  const submittedAt = new Date().toISOString();
  const referenceId = `RKB-${Date.now().toString(36).toUpperCase()}`;
  try {
    const existingRaw = localStorage.getItem(STORAGE_KEY);
    const existing = existingRaw ? (JSON.parse(existingRaw) as unknown[]) : [];
    const next = [{ ...payload, referenceId, submittedAt }, ...existing].slice(0, 20);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }

  return { referenceId, submittedAt, mode: 'local' };
}
