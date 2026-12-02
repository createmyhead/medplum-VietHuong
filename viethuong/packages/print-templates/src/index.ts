/**
 * Mẫu in HTML KCB dịch vụ — mở cửa sổ in trình duyệt.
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

export type PrintStt = {
  cskcbName: string;
  stt: string;
  patientName: string;
  room?: string;
  kind?: string;
  at?: string;
};

export type PrintChiDinh = {
  cskcbName: string;
  patientName: string;
  doctor?: string;
  lines: { category?: string; name: string; price?: number }[];
  at?: string;
};

export type PrintPhieuThu = {
  cskcbName: string;
  receiptNo: string;
  patientName: string;
  amount: number;
  method?: string;
  lines?: { name: string; amount: number }[];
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
    .stt-big { font-size: 48pt; text-align: center; font-weight: bold; margin: 24px 0; }
    table { width: 100%; border-collapse: collapse; margin-top: 8px; }
    th, td { border: 1px solid #333; padding: 4px 6px; text-align: left; }
    .sign { margin-top: 28px; display: flex; justify-content: space-between; }
    .sign div { width: 40%; text-align: center; }
    .right { text-align: right; }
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

export function renderSttHtml(p: PrintStt): string {
  return shell(
    `STT ${p.stt}`,
    `<h1>${escapeHtml(p.cskcbName)}</h1>
     <h2>SỐ THỨ TỰ${p.kind ? ` · ${escapeHtml(p.kind)}` : ''}</h2>
     <div class="stt-big">${escapeHtml(p.stt)}</div>
     <div class="meta" style="text-align:center">
       <div><b>${escapeHtml(p.patientName)}</b></div>
       <div>${escapeHtml(p.room || '')}</div>
       <div>${escapeHtml(p.at || new Date().toLocaleString('vi-VN'))}</div>
     </div>`
  );
}

export function renderChiDinhHtml(p: PrintChiDinh): string {
  const rows = p.lines
    .map(
      (l, i) =>
        `<tr><td>${i + 1}</td><td>${escapeHtml(l.category || '')}</td><td>${escapeHtml(l.name)}</td><td class="right">${l.price != null ? l.price.toLocaleString('vi-VN') : ''}</td></tr>`
    )
    .join('');
  return shell(
    'Phiếu chỉ định',
    `<h1>${escapeHtml(p.cskcbName)}</h1>
     <h2>PHIẾU CHỈ ĐỊNH CLS / DVKT</h2>
     <div class="meta">
       <div><b>Họ tên:</b> ${escapeHtml(p.patientName)}</div>
       <div><b>Bác sĩ:</b> ${escapeHtml(p.doctor || '—')}</div>
       <div><b>Ngày:</b> ${escapeHtml(p.at || new Date().toLocaleString('vi-VN'))}</div>
     </div>
     <table>
       <thead><tr><th>STT</th><th>Loại</th><th>Dịch vụ</th><th>Đơn giá</th></tr></thead>
       <tbody>${rows || '<tr><td colspan="4">—</td></tr>'}</tbody>
     </table>
     <div class="sign"><div></div><div>Bác sĩ chỉ định</div></div>`
  );
}

export function renderPhieuThuHtml(p: PrintPhieuThu): string {
  const rows = (p.lines || [])
    .map(
      (l, i) =>
        `<tr><td>${i + 1}</td><td>${escapeHtml(l.name)}</td><td class="right">${l.amount.toLocaleString('vi-VN')}</td></tr>`
    )
    .join('');
  return shell(
    'Phiếu thu',
    `<h1>${escapeHtml(p.cskcbName)}</h1>
     <h2>PHIẾU THU</h2>
     <div class="meta">
       <div><b>Số:</b> ${escapeHtml(p.receiptNo)}</div>
       <div><b>Họ tên:</b> ${escapeHtml(p.patientName)}</div>
       <div><b>Hình thức:</b> ${escapeHtml(p.method || 'Tiền mặt')}</div>
       <div><b>Ngày:</b> ${escapeHtml(p.at || new Date().toLocaleString('vi-VN'))}</div>
     </div>
     <table>
       <thead><tr><th>STT</th><th>Nội dung</th><th>Số tiền</th></tr></thead>
       <tbody>${rows || `<tr><td>1</td><td>Thanh toán</td><td class="right">${p.amount.toLocaleString('vi-VN')}</td></tr>`}</tbody>
     </table>
     <p style="text-align:right;font-size:14pt;margin-top:12px"><b>Tổng: ${p.amount.toLocaleString('vi-VN')} đ</b></p>
     <div class="sign"><div>Người nộp</div><div>Thu ngân</div></div>`
  );
}

export function openPrintHtml(html: string): void {
  // Không dùng "noopener" ở đây: với noopener, window.open trả về null nên không ghi được nội dung in
  const w = window.open('', '_blank', 'width=1000,height=900');
  if (!w) throw new Error('Trình duyệt chặn cửa sổ in — cho phép popup cho trang này');
  try {
    w.opener = null;
  } catch {
    /* ignore */
  }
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
