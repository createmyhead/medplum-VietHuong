import type { MedplumClient } from '@medplum/core';
import type { Appointment, Patient, Reference, Slot } from '@medplum/fhirtypes';
import type { ActiveSite } from './site';
import { siteMeta } from './site-meta';

export const HEN_SYSTEM = 'https://viethuong.vn/fhir/CodeSystem/lich-hen';

/**
 * Đặt lịch: chỉ tạo Slot cho khung đã book (không Slot giờ trống — Medplum rule).
 */
export async function bookAppointment(
  medplum: MedplumClient,
  opts: {
    site: ActiveSite;
    patient: Patient | Reference<Patient>;
    start: string;
    end: string;
    practitionerDisplay?: string;
    practitionerId?: string;
    locationId?: string;
    locationDisplay?: string;
    reason?: string;
  }
): Promise<{ appointment: Appointment; slot: Slot }> {
  const subject =
    'resourceType' in opts.patient
      ? ({
          reference: `Patient/${opts.patient.id}`,
          display: opts.patient.name?.[0]?.text,
        } as Reference<Patient>)
      : opts.patient;

  if (!opts.start || !opts.end) throw new Error('Chọn giờ bắt đầu / kết thúc');
  if (new Date(opts.end) <= new Date(opts.start)) {
    throw new Error('Giờ kết thúc phải sau giờ bắt đầu');
  }

  const slot = await medplum.createResource<Slot>({
    resourceType: 'Slot',
    status: 'busy',
    start: opts.start,
    end: opts.end,
    schedule: {
      display: opts.practitionerDisplay || opts.locationDisplay || 'Lịch phòng khám',
    },
    meta: siteMeta(opts.site),
  });

  const participants: Appointment['participant'] = [
    { actor: subject, status: 'accepted' },
  ];
  if (opts.practitionerId || opts.practitionerDisplay) {
    participants.push({
      actor: opts.practitionerId
        ? { reference: `Practitioner/${opts.practitionerId}`, display: opts.practitionerDisplay }
        : { display: opts.practitionerDisplay },
      status: 'accepted',
      type: [{ text: 'Bác sĩ' }],
    });
  }
  if (opts.locationId || opts.locationDisplay) {
    participants.push({
      actor: opts.locationId
        ? { reference: `Location/${opts.locationId}`, display: opts.locationDisplay }
        : { display: opts.locationDisplay },
      status: 'accepted',
      type: [{ text: 'Phòng' }],
    });
  }

  const appointment = await medplum.createResource<Appointment>({
    resourceType: 'Appointment',
    status: 'booked',
    start: opts.start,
    end: opts.end,
    slot: [{ reference: `Slot/${slot.id}` }],
    participant: participants,
    reasonCode: opts.reason ? [{ text: opts.reason }] : undefined,
    description: opts.reason,
    meta: {
      ...siteMeta(opts.site),
      tag: [{ system: HEN_SYSTEM, code: 'booked', display: 'Đã đặt' }],
    },
  });

  return { appointment, slot };
}

export async function checkInAppointment(
  medplum: MedplumClient,
  appointment: Appointment
): Promise<Appointment> {
  return medplum.updateResource<Appointment>({
    ...appointment,
    status: 'arrived',
    meta: {
      ...appointment.meta,
      tag: [
        ...(appointment.meta?.tag || []).filter((t) => t.system !== HEN_SYSTEM),
        { system: HEN_SYSTEM, code: 'checked-in', display: 'Đã check-in' },
      ],
    },
  });
}

export async function cancelAppointment(
  medplum: MedplumClient,
  appointment: Appointment
): Promise<Appointment> {
  if (appointment.slot?.[0]?.reference) {
    const slotId = appointment.slot[0].reference.split('/')[1];
    try {
      const slot = await medplum.readResource('Slot', slotId);
      await medplum.updateResource<Slot>({ ...slot, status: 'free' });
    } catch {
      /* ignore */
    }
  }
  return medplum.updateResource<Appointment>({
    ...appointment,
    status: 'cancelled',
    cancelationReason: { text: 'Hủy tại quầy (stub)' },
  });
}

export async function listAppointments(
  medplum: MedplumClient,
  site: ActiveSite,
  opts?: { day?: string; patientId?: string }
): Promise<Appointment[]> {
  if (!site.organizationId) return [];
  const params: Record<string, string | number> = {
    _compartment: `Organization/${site.organizationId}`,
    _sort: 'date',
    _count: 50,
  };
  if (opts?.day) {
    params.date = `ge${opts.day}T00:00:00`;
  }
  if (opts?.patientId) {
    params.actor = `Patient/${opts.patientId}`;
  }
  return medplum.searchResources('Appointment', params);
}
