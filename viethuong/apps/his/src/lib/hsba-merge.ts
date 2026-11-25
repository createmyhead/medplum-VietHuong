import type { MedplumClient } from '@medplum/core';
import type { Patient } from '@medplum/fhirtypes';
import type { ActiveSite } from './site';

/**
 * His_GopMaHSBA — gộp BN trùng: giữ survivor, chuyển Encounter tại CSKCB,
 * gắn link + inactive BN bị gộp.
 */
export async function mergePatients(
  medplum: MedplumClient,
  site: ActiveSite,
  opts: { keepId: string; absorbId: string }
): Promise<{ movedEncounters: number; keep: Patient }> {
  if (!site.organizationId) throw new Error('Chưa chọn cơ sở');
  if (opts.keepId === opts.absorbId) throw new Error('Hai hồ sơ phải khác nhau');

  const [keep, absorb] = await Promise.all([
    medplum.readResource('Patient', opts.keepId),
    medplum.readResource('Patient', opts.absorbId),
  ]);

  const encs = await medplum.searchResources('Encounter', {
    subject: `Patient/${opts.absorbId}`,
    _compartment: `Organization/${site.organizationId}`,
    _count: 100,
  });

  let moved = 0;
  for (const e of encs) {
    await medplum.updateResource({
      ...e,
      subject: {
        reference: `Patient/${keep.id}`,
        display: keep.name?.[0]?.text || absorb.name?.[0]?.text,
      },
    });
    moved += 1;
  }

  const identifiers = [...(keep.identifier || [])];
  for (const id of absorb.identifier || []) {
    if (!identifiers.some((x) => x.system === id.system && x.value === id.value)) {
      identifiers.push(id);
    }
  }

  const updatedKeep = await medplum.updateResource<Patient>({
    ...keep,
    identifier: identifiers,
    link: [
      ...(keep.link || []).filter((l) => l.other?.reference !== `Patient/${absorb.id}`),
      {
        other: {
          reference: `Patient/${absorb.id}`,
          display: absorb.name?.[0]?.text,
        },
        type: 'seealso',
      },
    ],
  });

  await medplum.updateResource<Patient>({
    ...absorb,
    active: false,
    link: [
      ...(absorb.link || []),
      {
        other: { reference: `Patient/${keep.id}`, display: keep.name?.[0]?.text },
        type: 'replaced-by',
      },
    ],
  });

  return { movedEncounters: moved, keep: updatedKeep };
}
