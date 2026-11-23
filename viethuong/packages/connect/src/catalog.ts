import type { MachineConnectProfile, ParameterMapRow } from './types.js';

/** Map huyết học mặc định (WinSoft MachineParameter stub). */
export const DEFAULT_HEMA_MAP: ParameterMapRow[] = [
  { machineCode: 'WBC', hisCode: 'WBC', display: 'Bạch cầu (WBC)', unit: '10^9/L', refLow: 4, refHigh: 10 },
  { machineCode: 'RBC', hisCode: 'RBC', display: 'Hồng cầu (RBC)', unit: '10^12/L', refLow: 3.8, refHigh: 5.5 },
  { machineCode: 'HGB', hisCode: 'HGB', display: 'Huyết sắc tố (HGB)', unit: 'g/L', refLow: 120, refHigh: 160 },
  { machineCode: 'PLT', hisCode: 'PLT', display: 'Tiểu cầu (PLT)', unit: '10^9/L', refLow: 150, refHigh: 400 },
  { machineCode: 'HCT', hisCode: 'HCT', display: 'Hematocrit (HCT)', unit: '%', refLow: 36, refHigh: 48 },
];

/** Danh mục máy demo 4 CSKCB — giống MachineCatalog.xml. */
export function defaultMachineCatalog(): MachineConnectProfile[] {
  const sites = ['75440', '75298', '75461', '75466'];
  const out: MachineConnectProfile[] = [];
  for (const cskcb of sites) {
    out.push({
      id: `${cskcb}-lab-hema`,
      name: `Máy huyết học (HL7) — ${cskcb}`,
      kind: 'lab',
      protocol: 'hl7-mllp',
      cskcbCode: cskcb,
      listenAddress: 'mllp://0.0.0.0:56000',
      sendingApp: `HEMA-${cskcb}`,
      active: true,
      parameterMap: DEFAULT_HEMA_MAP,
      notes: 'WinSoft Lab_MapMachine → Medplum Agent channel HL7 → Bot ORU',
    });
    out.push({
      id: `${cskcb}-lab-chem-astm`,
      name: `Máy sinh hóa ASTM (cần middleware) — ${cskcb}`,
      kind: 'lab',
      protocol: 'astm-serial',
      cskcbCode: cskcb,
      listenAddress: 'COM3',
      sendingApp: `CHEM-${cskcb}`,
      active: false,
      parameterMap: [
        { machineCode: 'GLU', hisCode: 'GLU', display: 'Glucose', unit: 'mmol/L', refLow: 3.9, refHigh: 6.4 },
        { machineCode: 'UREA', hisCode: 'UREA', display: 'Urea', unit: 'mmol/L' },
        { machineCode: 'CREA', hisCode: 'CREA', display: 'Creatinine', unit: 'µmol/L' },
      ],
      notes: 'ASTM/serial → middleware ASTM→HL7 → Agent (như WinSoft iLAB)',
    });
    out.push({
      id: `${cskcb}-img-us`,
      name: `Siêu âm capture USB — ${cskcb}`,
      kind: 'imaging',
      protocol: 'capture-usb',
      cskcbCode: cskcb,
      active: true,
      parameterMap: [],
      notes: 'getUserMedia + createMedia (WinSoft CapTure / DirectX.Capture)',
    });
    out.push({
      id: `${cskcb}-img-xr-dicom`,
      name: `X-quang DICOM SCP — ${cskcb}`,
      kind: 'imaging',
      protocol: 'dicom-scp',
      cskcbCode: cskcb,
      listenAddress: 'dicom://0.0.0.0:11112',
      sendingApp: `XR-${cskcb}`,
      active: false,
      parameterMap: [],
      notes: 'Medplum Agent DIMSE C-STORE → STOW/OHIF (GĐ2b ops)',
    });
  }
  return out;
}

export function mapMachineCode(
  profile: MachineConnectProfile,
  machineCode: string
): ParameterMapRow | undefined {
  const key = machineCode.trim().toUpperCase();
  return profile.parameterMap.find((r) => r.machineCode.toUpperCase() === key);
}
