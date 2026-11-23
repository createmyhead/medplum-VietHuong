import type { MedplumClient } from '@medplum/core';
import type { Device, Endpoint, Extension } from '@medplum/fhirtypes';
import {
  DEFAULT_HEMA_MAP,
  defaultMachineCatalog,
  type ConnectProtocol,
  type MachineConnectProfile,
  type ParameterMapRow,
} from '@viethuong/connect';
import type { ActiveSite } from './site';

export const CONNECT_ID_SYSTEM = 'https://viethuong.vn/fhir/sid/connect-profile';
const EXT_PROTOCOL = 'https://viethuong.vn/fhir/StructureDefinition/connect-protocol';
const EXT_LISTEN = 'https://viethuong.vn/fhir/StructureDefinition/connect-listen';
const EXT_MAP = 'https://viethuong.vn/fhir/StructureDefinition/connect-parameter-map';
const DEVICE_KIND_SYSTEM = 'https://viethuong.vn/fhir/CodeSystem/device-kind';

function extString(exts: Extension[] | undefined, url: string): string | undefined {
  return exts?.find((e) => e.url === url)?.valueString;
}

function extCode(exts: Extension[] | undefined, url: string): string | undefined {
  return exts?.find((e) => e.url === url)?.valueCode;
}

/** Đọc profile Connect từ Device extension; fallback catalog mặc định. */
export function profileFromDevice(device: Device, cskcbCode: string): MachineConnectProfile {
  const id =
    device.identifier?.find((i) => i.system === CONNECT_ID_SYSTEM)?.value ||
    device.distinctIdentifier ||
    device.id ||
    'unknown';
  const protocol = (extCode(device.extension, EXT_PROTOCOL) || 'hl7-mllp') as ConnectProtocol;
  const listen = extString(device.extension, EXT_LISTEN);
  const kindCode = device.type?.coding?.find((c) => c.system === DEVICE_KIND_SYSTEM)?.code;
  const kind: MachineConnectProfile['kind'] =
    kindCode === 'imaging' || protocol === 'dicom-scp' || protocol === 'capture-usb'
      ? 'imaging'
      : 'lab';

  let parameterMap: ParameterMapRow[] = DEFAULT_HEMA_MAP;
  const mapJson = extString(device.extension, EXT_MAP);
  if (mapJson) {
    try {
      parameterMap = JSON.parse(mapJson) as ParameterMapRow[];
    } catch {
      // keep default
    }
  }

  return {
    id,
    name: device.deviceName?.[0]?.name || device.type?.text || id,
    kind,
    protocol,
    cskcbCode,
    listenAddress: listen,
    sendingApp: device.manufacturer || undefined,
    active: device.status === 'active',
    parameterMap: kind === 'lab' ? parameterMap : [],
    notes: device.note?.[0]?.text,
  };
}

export async function listConnectProfiles(
  medplum: MedplumClient,
  site: ActiveSite
): Promise<MachineConnectProfile[]> {
  const cskcb = site.cskcbCode || '';
  if (!site.organizationId) {
    return defaultMachineCatalog().filter((p) => p.cskcbCode === cskcb);
  }
  try {
    const devices = await medplum.searchResources('Device', {
      organization: `Organization/${site.organizationId}`,
      status: 'active',
      _count: 50,
    });
    const withConnect = devices.filter((d) =>
      d.identifier?.some((i) => i.system === CONNECT_ID_SYSTEM)
    );
    if (withConnect.length) {
      return withConnect.map((d) => profileFromDevice(d, cskcb));
    }
  } catch {
    // fall through
  }
  return defaultMachineCatalog().filter((p) => !cskcb || p.cskcbCode === cskcb);
}

export async function listConnectEndpoints(
  medplum: MedplumClient,
  site: ActiveSite
): Promise<Endpoint[]> {
  if (!site.organizationId) return [];
  try {
    return medplum.searchResources('Endpoint', {
      organization: `Organization/${site.organizationId}`,
      status: 'active',
      _count: 20,
    });
  } catch {
    return [];
  }
}

export { EXT_PROTOCOL, EXT_LISTEN, EXT_MAP };
