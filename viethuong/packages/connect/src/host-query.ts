import type { HostQueryOrderLine, MachineConnectProfile } from './types.js';
import { mapMachineCode } from './catalog.js';

/**
 * Host query — máy hỏi order theo barcode (WinSoft kết nối hai chiều).
 * Trả HL7 ORM^O01 stub để Agent/máy nhận danh sách chỉ số.
 */
export function buildOrmForHostQuery(opts: {
  barcode: string;
  patientName?: string;
  lines: HostQueryOrderLine[];
  profile: MachineConnectProfile;
}): string {
  const now = new Date()
    .toISOString()
    .replace(/[-:TZ.]/g, '')
    .slice(0, 14);
  const ctrl = `HQ${now}`;
  const name = (opts.patientName || 'BN^DEMO').replace(/\s+/g, '^');
  const app = opts.profile.sendingApp || 'VH-HIS';
  const lines = [
    `MSH|^~\\&|HIS|VH|${app}|VH|${now}||ORM^O01|${ctrl}|P|2.5.1`,
    `PID|1||${opts.barcode}^^^VH||${name}`,
    `ORC|NW|${opts.barcode}|${opts.barcode}||||^^^${now}`,
  ];
  opts.lines.forEach((line, i) => {
    const mapped = mapMachineCode(opts.profile, line.machineCode || line.hisCode);
    const code = mapped?.machineCode || line.machineCode || line.hisCode;
    const display = mapped?.display || line.display;
    lines.push(`OBR|${i + 1}|${opts.barcode}|${opts.barcode}|${code}^${display}`);
  });
  return lines.join('\r');
}
