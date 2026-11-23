/**
 * Mẫu in HTML tối thiểu (GĐ7) — mở cửa sổ in trình duyệt.
 */

export type PrintPhieuKham = {
  cskcbName: string;
  patientName: string;
  birthDate?: string;
  encounterId?: string;
  room?: string;
  doctor?: string;
  icd?: string;
  note?: string;
  at?: string;
};

export type PrintToaThuoc = {
  cskcbName: string;
  patientName: string;
  doctor?: string;
  lines: { name: string; dose?: string; qty?: number }[];
  at?: string;
};

function shell(title: string, body: string): string {
  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="utf-8"/>
  <title>${escapeHtml(title)}</title>
  <style>
    body { font-family: "Times New Roman", serif; font-size: 13pt; margin: 16mm; color: #111; }
    h1 { font-size: 16pt; text-align: center; margin: 0 0 4px; }
    h2 { font-size: 13pt; text-align: center; font-weight: normal; margin: 0 0 16px; }
    .meta { margin-bottom: 12px; }
    table { width: 100%; border-collapse: collapse; margin-top: 8px; }
    th, td { border: 1px solid #333; padding: 4px 6px; text-align: left; }
    .sign { margin-top: 28px; display: flex; justify-content: space-between; }
    .sign div { width: 40%; text-align: center; }
    @media print { body { margin: 10mm; } .no-print { display: none; } }
  </style>
</head>
<body>
${body}
<script>window.onload=()=>setTimeout(()=>window.print(),200)</script>
</body>
</html>`;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderPhieuKhamHtml(p: PrintPhieuKham): string {
  return shell(
    'Phiếu khám',
    `<h1>${escapeHtml(p.cskcbName)}</h1>
     <h2>PHIẾU KHÁM BỆNH</h2>
     <div class="meta">
       <div><b>Họ tên:</b> ${escapeHtml(p.patientName)}</div>
       <div><b>Ngày sinh:</b> ${escapeHtml(p.birthDate || '—')}</div>
       <div><b>Phòng:</b> ${escapeHtml(p.room || '—')} · <b>BS:</b> ${escapeHtml(p.doctor || '—')}</div>
       <div><b>ICD:</b> ${escapeHtml(p.icd || '—')}</div>
       <div><b>Ghi chú:</b> ${escapeHtml(p.note || '—')}</div>
       <div><b>Thời gian:</b> ${escapeHtml(p.at || new Date().toLocaleString('vi-VN'))}</div>
     </div>
     <div class="sign">
       <div>Người bệnh</div>
       <div>Bác sĩ khám</div>
     </div>`
  );
}

export function renderToaThuocHtml(p: PrintToaThuoc): string {
  const rows = p.lines
    .map(
      (l, i) =>
        `<tr><td>${i + 1}</td><td>${escapeHtml(l.name)}</td><td>${escapeHtml(l.dose || '')}</td><td>${l.qty ?? ''}</td></tr>`
    )
    .join('');
  return shell(
    'Toa thuốc',
    `<h1>${escapeHtml(p.cskcbName)}</h1>
     <h2>ĐƠN THUỐC</h2>
     <div class="meta">
       <div><b>Họ tên:</b> ${escapeHtml(p.patientName)}</div>
       <div><b>Bác sĩ:</b> ${escapeHtml(p.doctor || '—')}</div>
       <div><b>Ngày:</b> ${escapeHtml(p.at || new Date().toLocaleString('vi-VN'))}</div>
     </div>
     <table>
       <thead><tr><th>STT</th><th>Thuốc</th><th>Cách dùng</th><th>SL</th></tr></thead>
       <tbody>${rows || '<tr><td colspan="4">—</td></tr>'}</tbody>
     </table>
     <div class="sign"><div></div><div>Bác sĩ kê đơn</div></div>`
  );
}

export function openPrintHtml(html: string): void {
  const w = window.open('', '_blank', 'noopener,noreferrer,width=800,height=900');
  if (!w) throw new Error('Trình duyệt chặn cửa sổ in');
  w.document.open();
  w.document.write(html);
  w.document.close();
}

export function toCsv(headers: string[], rows: (string | number)[][]): string {
  const esc = (v: string | number) => {
    const s = String(v ?? '');
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [headers.map(esc).join(','), ...rows.map((r) => r.map(esc).join(','))].join('\n');
}

export function downloadCsv(filename: string, csv: string): void {
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
