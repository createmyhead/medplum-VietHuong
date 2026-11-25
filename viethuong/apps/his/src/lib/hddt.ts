import type { MedplumClient } from '@medplum/core';
import type { Basic, Encounter } from '@medplum/fhirtypes';
import type { ActiveSite } from './site';
import { siteMeta } from './site-meta';

const HDDT_SYSTEM = 'https://viethuong.vn/fhir/CodeSystem/basic-type';
const HDDT_CODE = 'hddt-stub';

/** WinSoft VP_XuatHDDT — stub lưu phiếu HDDT (chưa gọi NCC thật). */
export async function issueHddtStub(
  medplum: MedplumClient,
  site: ActiveSite,
  opts: { encounter: Encounter; amountVnd: number; patientDisplay?: string }
): Promise<Basic> {
  const encId = opts.encounter.id;
  if (!encId) throw new Error('Thiếu Encounter');
  const soHd = `HDDT-${site.cskcbCode}-${Date.now().toString(36).toUpperCase()}`;
  return medplum.createResource({
    resourceType: 'Basic',
    code: {
      coding: [{ system: HDDT_SYSTEM, code: HDDT_CODE, display: 'Hóa đơn điện tử (stub)' }],
      text: soHd,
    },
    subject: opts.encounter.subject,
    identifier: [{ system: `${HDDT_SYSTEM}/so-hd`, value: soHd }],
    extension: [
      {
        url: 'https://viethuong.vn/fhir/StructureDefinition/hddt-amount',
        valueMoney: { value: opts.amountVnd, currency: 'VND' },
      },
      {
        url: 'https://viethuong.vn/fhir/StructureDefinition/hddt-encounter',
        valueReference: { reference: `Encounter/${encId}` },
      },
    ],
    meta: siteMeta(site),
  });
}
