import { CONFIG, type Product } from '../data/config';

export const won = (n: number): string => `${Number(n).toLocaleString('ko-KR')}원`;

export const discountPct = (p: Product): number => Math.round((1 - p.price / p.origin) * 100);

export const isDemoMode =
  !CONFIG.APPS_SCRIPT_URL || /YOUR_APPS_SCRIPT_URL/i.test(CONFIG.APPS_SCRIPT_URL);

export const PHONE_RE = /^(0\d{1,2})-\d{3,4}-\d{4}$/;

export function formatPhone(v: string): string {
  const d = String(v).replace(/\D/g, '').slice(0, 11);
  if (!d) return '';
  if (d.startsWith('02')) {
    if (d.length <= 2) return d;
    if (d.length <= 5) return `${d.slice(0, 2)}-${d.slice(2)}`;
    if (d.length <= 9) return `${d.slice(0, 2)}-${d.slice(2, 5)}-${d.slice(5)}`;
    return `${d.slice(0, 2)}-${d.slice(2, 6)}-${d.slice(6)}`;
  }
  if (d.length <= 3) return d;
  if (d.length <= 6) return `${d.slice(0, 3)}-${d.slice(3)}`;
  if (d.length <= 10) return `${d.slice(0, 3)}-${d.slice(3, 6)}-${d.slice(6)}`;
  return `${d.slice(0, 3)}-${d.slice(3, 7)}-${d.slice(7)}`;
}

export function receiptNo(prefix: string): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  const rnd = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${p(d.getMonth() + 1)}${p(d.getDate())}-${rnd}`;
}

export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '0';
    ta.style.left = '0';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export interface SheetResult {
  ok: boolean;
  demo?: boolean;
  unconfirmed?: boolean;
  error?: string;
}

export async function postToSheet(payload: Record<string, string>): Promise<SheetResult> {
  if (isDemoMode) {
    console.info('[세종담다] 데모 모드 — 실제 전송 없음');
    return { ok: true, demo: true };
  }
  console.info(`[세종담다] 접수 전송: ${payload.siteName ?? ''}`);
  try {
    const res = await fetch(CONFIG.APPS_SCRIPT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
      redirect: 'follow',
    });
    const text = await res.text();
    let json: { ok?: boolean; error?: string } | null = null;
    try {
      json = JSON.parse(text) as { ok?: boolean; error?: string };
    } catch {
      // Ignore non-JSON response
    }
    if (json && json.ok) return { ok: true };
    if (json && json.ok === false) return { ok: false, error: json.error || '' };
    return { ok: true, unconfirmed: true };
  } catch (err) {
    console.warn('[세종담다] 응답 실패, no-cors로 재시도', err);
    try {
      await fetch(CONFIG.APPS_SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
      });
      return { ok: true, unconfirmed: true };
    } catch (err2) {
      console.warn('[세종담다] 전송 실패', err2);
      return { ok: false, error: '네트워크 오류가 발생했어요.' };
    }
  }
}
