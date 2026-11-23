import type { MedplumClient } from '@medplum/core';
import type { Composition, Encounter } from '@medplum/fhirtypes';
import type { ActiveSite } from './site';
import { listNghiBhxhCompositions } from './lien-thong';

export type SoKhamRow = {
  encounterId: string;
  date: string;
  patient: string;
  status: string;
  room: string;
  classCode: string;
};

export type SoNghiRow = {
  compositionId: string;
  date: string;
  title: string;
  patient: string;
  remoteId: string;
};

/** Sổ khám bệnh — Encounter theo ngày (compartment CSKCB). */
export async function loadSoKham(
  medplum: MedplumClient,
  site: ActiveSite,
  day: string
): Promise<SoKhamRow[]> {
  if (!site.organizationId) return [];
  const list = await medplum.searchResources('Encounter', {
    date: `ge${day}`,
    _compartment: `Organization/${site.organizationId}`,
    _sort: '-date',
    _count: 200,
  });
  const end = `${day}T23:59:59`;
  return list
    .filter((e) => {
      const d = e.period?.start || e.meta?.lastUpdated || '';
      return d.slice(0, 10) === day || (d >= day && d <= end);
    })
    .map((e) => toSoKhamRow(e));
}

function toSoKhamRow(e: Encounter): SoKhamRow {
  const loc = e.location?.[0]?.location?.display || e.location?.[0]?.location?.reference || '—';
  return {
    encounterId: e.id || '',
    date: (e.period?.start || e.meta?.lastUpdated || '').slice(0, 16).replace('T', ' '),
    patient: e.subject?.display || e.subject?.reference || '—',
    status: e.status || '—',
    room: loc,
    classCode: e.class?.code || e.class?.display || '—',
  };
}

export async function loadSoNghiBhxh(
  medplum: MedplumClient,
  site: ActiveSite
): Promise<SoNghiRow[]> {
  const list = await listNghiBhxhCompositions(medplum, site);
  return list.map((c) => toSoNghiRow(c));
}

function toSoNghiRow(c: Composition): SoNghiRow {
  return {
    compositionId: c.id || '',
    date: (c.date || '').slice(0, 10),
    title: c.title || 'Nghỉ BHXH',
    patient: c.subject?.display || c.subject?.reference || '—',
    remoteId: c.identifier?.value || '—',
  };
}
