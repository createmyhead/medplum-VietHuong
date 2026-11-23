/**
 * Module Connect — tương đương WinSoft:
 * MachineCatalog.xml + MachineParameter.xml + configiLAB.xml + Lab_MapMachine
 */

export type ConnectProtocol =
  | 'hl7-mllp'
  | 'astm-serial'
  | 'dicom-scp'
  | 'capture-usb'
  | 'file-drop';

export type ConnectKind = 'lab' | 'imaging';

/** Một dòng map mã máy → mã nội bộ HIS (WinSoft MachineParameter). */
export type ParameterMapRow = {
  /** Mã trên máy (OBX-3) */
  machineCode: string;
  /** Mã nội bộ / LOINC placeholder */
  hisCode: string;
  display: string;
  unit?: string;
  refLow?: number;
  refHigh?: number;
};

/** Hồ sơ kết nối một máy (WinSoft MachineCatalog + Lab_MapMachine). */
export type MachineConnectProfile = {
  /** Khóa ổn định, vd 75440-lab-hematology */
  id: string;
  name: string;
  kind: ConnectKind;
  protocol: ConnectProtocol;
  /** Mã CSKCB */
  cskcbCode: string;
  /** Host/port Agent lắng nghe (HL7/DICOM) hoặc COM port (ASTM) */
  listenAddress?: string;
  /** AE Title / sending application (MSH-3) */
  sendingApp?: string;
  active: boolean;
  parameterMap: ParameterMapRow[];
  notes?: string;
};

export type ParsedObx = {
  machineCode: string;
  value: string;
  unit?: string;
  flag?: string;
  status?: string;
};

export type ParsedOru = {
  messageControlId?: string;
  /** Barcode / specimen id (OBR-3 hoặc PID-3) */
  barcode?: string;
  patientName?: string;
  observations: ParsedObx[];
  raw: string;
};

export type HostQueryOrderLine = {
  hisCode: string;
  display: string;
  machineCode?: string;
};
