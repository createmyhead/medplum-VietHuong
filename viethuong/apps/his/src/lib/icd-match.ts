/**
 * So khớp mã ICD10 với danh sách khai báo dạng "A00, A01-A09, J10.1": tiền tố (A00 khớp A00.9) hoặc khoảng theo 3 ký tự đầu.
 */
export function icdInList(code: string, spec: string): boolean {
  const c = code.trim().toUpperCase();
  if (!c) return false;
  for (const raw of spec.toUpperCase().split(/[,;\s]+/).filter(Boolean)) {
    const m = /^([A-Z]\d{2})(?:\.\d+)?-([A-Z]\d{2})$/.exec(raw);
    if (m) {
      const k = c.slice(0, 3);
      if (k >= m[1] && k <= m[2]) return true;
    } else if (c.startsWith(raw)) return true;
  }
  return false;
}
