import type { ParsedObx, ParsedOru } from './types.js';

/** Tách field HL7 v2 ( | ) và component ( ^ ). */
function fields(segment: string): string[] {
  return segment.split('|');
}

function component(field: string | undefined, index1based: number): string {
  if (!field) return '';
  return field.split('^')[index1based - 1] || '';
}

/**
 * Parse ORU^R01 tối giản (WinSoft Lab nhận kết quả từ máy HL7).
 * Không phụ thuộc @medplum/hl7 — đủ cho stub + simulator; Bot production có thể đổi sang Hl7Message.
 */
export function parseOruR01(raw: string): ParsedOru {
  const lines = raw
    .replace(/\r\n/g, '\r')
    .replace(/\n/g, '\r')
    .split('\r')
    .map((l) => l.trim())
    .filter(Boolean);

  let messageControlId: string | undefined;
  let barcode: string | undefined;
  let patientName: string | undefined;
  const observations: ParsedObx[] = [];

  for (const line of lines) {
    const seg = line.slice(0, 3);
    const f = fields(line);

    if (seg === 'MSH') {
      messageControlId = f[9] || undefined;
      const msgType = component(f[8], 1);
      if (msgType && msgType !== 'ORU') {
        throw new Error(`Không phải ORU (MSH-9=${f[8]})`);
      }
    }

    if (seg === 'PID') {
      if (!barcode) barcode = component(f[3], 1) || f[3];
      const family = component(f[5], 1);
      const given = component(f[5], 2);
      patientName = [given, family].filter(Boolean).join(' ') || f[5];
    }

    if (seg === 'OBR') {
      // OBR-3 filler order / barcode ống
      const obr3 = component(f[3], 1) || f[3];
      if (obr3) barcode = obr3;
      // OBR-2 placer (ServiceRequest id) fallback
      if (!barcode) {
        const obr2 = component(f[2], 1) || f[2];
        if (obr2) barcode = obr2;
      }
    }

    if (seg === 'OBX') {
      const machineCode = component(f[3], 1) || f[3] || '';
      if (!machineCode) continue;
      observations.push({
        machineCode,
        value: f[5] || '',
        unit: component(f[6], 1) || f[6] || undefined,
        flag: f[8] || undefined,
        status: f[11] || undefined,
      });
    }
  }

  return { messageControlId, barcode, patientName, observations, raw };
}

/** Sinh ORU mẫu (simulator / test máy ảo). */
export function buildSampleOru(opts: {
  barcode: string;
  patientName?: string;
  sendingApp?: string;
  results: { machineCode: string; value: string; unit?: string; flag?: string }[];
}): string {
  const now = new Date()
    .toISOString()
    .replace(/[-:TZ.]/g, '')
    .slice(0, 14);
  const ctrl = `VH${now}`;
  const name = (opts.patientName || 'BN^DEMO').replace(/\s+/g, '^');
  const app = opts.sendingApp || 'VH-LIS-SIM';
  const lines = [
    `MSH|^~\\&|${app}|VH|HIS|VH|${now}||ORU^R01|${ctrl}|P|2.5.1`,
    `PID|1||${opts.barcode}^^^VH||${name}`,
    `OBR|1|${opts.barcode}|${opts.barcode}|CBC^Cong thuc mau|||${now}`,
  ];
  opts.results.forEach((r, i) => {
    lines.push(
      `OBX|${i + 1}|NM|${r.machineCode}^${r.machineCode}||${r.value}|${r.unit || ''}|` +
        `|${r.flag || 'N'}|||F`
    );
  });
  return lines.join('\r');
}
