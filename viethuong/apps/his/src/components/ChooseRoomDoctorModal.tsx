import { Button, Group, Modal, Select, Stack, Text, TextInput } from '@mantine/core';
import type { Location } from '@medplum/fhirtypes';
import { useMedplum, useMedplumProfile } from '@medplum/react';
import React, { useEffect, useMemo, useState } from 'react';
import { useActiveSite } from '../hooks/useActiveSite';
import {
  legacyDepartments,
  legacyEmployees,
  type LegacyEmployeeRow,
} from '../lib/legacy-api';
import { getLegacyConnForRequest } from '../lib/legacy-session';
import { loadSiteLocations, locationSelectLabel } from '../lib/locations';
import { listSiteStaffByRoles } from '../lib/practitioners';
import {
  locationMatchesKind,
  saveWorkStation,
  type WorkStation,
  type WorkStationKind,
} from '../lib/work-station';

type Opt = { value: string; label: string };

/**
 * WinSoft: CHỌN PHÒNG & BÁC SỸ THỰC HIỆN (vào khoa/phòng).
 * Ưu tiên danh mục L1 Department + Employee; fallback FHIR Location/Practitioner.
 */
export function ChooseRoomDoctorModal(props: {
  opened: boolean;
  kind: WorkStationKind;
  moduleKey: string;
  moduleTitle: string;
  initial?: WorkStation | null;
  onConfirm: (ws: WorkStation) => void;
  onCancel: () => void;
}): React.JSX.Element {
  const medplum = useMedplum();
  const profile = useMedplumProfile();
  const { site } = useActiveSite();
  const [rooms, setRooms] = useState<Opt[]>([]);
  const [roomSource, setRoomSource] = useState<'l1' | 'fhir'>('fhir');
  const [fhirLocs, setFhirLocs] = useState<Location[]>([]);
  const [locationId, setLocationId] = useState<string | null>(
    props.initial?.departmentCode || props.initial?.locationId || null
  );
  const [performerId, setPerformerId] = useState<string | null>(
    props.initial?.employeeCode || props.initial?.performerId || null
  );
  const [assistantId, setAssistantId] = useState<string | null>(
    props.initial?.assistantId || null
  );
  const [machineName, setMachineName] = useState(props.initial?.machineName || '');
  const [performers, setPerformers] = useState<Opt[]>([]);
  const [assistants, setAssistants] = useState<Opt[]>([]);
  const [loading, setLoading] = useState(false);
  const showMachine = props.kind === 'procedure' || props.kind === 'imaging';

  const performerRoles = useMemo(() => {
    if (props.kind === 'lab') return ['ktv-xn', 'bac-si'];
    if (props.kind === 'imaging') return ['ktv-cdha', 'bac-si'];
    if (props.kind === 'pharmacy') return ['duoc', 'bac-si'];
    if (props.kind === 'procedure') return ['bac-si', 'ktv-cdha'];
    return ['bac-si', 'tiep-don'];
  }, [props.kind]);

  const assistantRoles = useMemo(() => {
    if (props.kind === 'lab') return ['ktv-xn', 'tiep-don'];
    if (props.kind === 'imaging') return ['ktv-cdha', 'tiep-don'];
    return ['tiep-don', 'ktv-xn'];
  }, [props.kind]);

  useEffect(() => {
    if (!props.opened || !site?.cskcbCode) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const conn = getLegacyConnForRequest(site.cskcbCode);
        const kindHint =
          props.kind === 'generic' || props.kind === 'procedure' ? undefined : props.kind;
        const l1 = await legacyDepartments({
          ...conn,
          cskcbCode: site.cskcbCode,
          kindHint,
        });
        if (cancelled) return;
        if (l1.ok && l1.rows?.length) {
          setRoomSource('l1');
          let raw = l1.rows.filter((r) => r.departmentCode);
          if (props.kind === 'procedure') {
            const matched = raw.filter((r) =>
              locationMatchesKind(r.departmentName || '', undefined, 'procedure')
            );
            if (matched.length) raw = matched;
          }
          const opts = raw.map((r) => ({
            value: String(r.departmentCode),
            label: r.departmentName || String(r.departmentCode),
          }));
          setRooms(opts);
          setLocationId((prev) => {
            if (prev && opts.some((o) => o.value === prev)) return prev;
            const init = props.initial?.departmentCode || props.initial?.locationId;
            if (init && opts.some((o) => o.value === init)) return init;
            // WinSoft: ưu tiên phòng nghiệp vụ quen thuộc, không lấy ABC đầu danh sách
            if (props.moduleKey === 'tiep-don') {
              const tn = opts.find((o) => /tiếp\s*nhận|tiep\s*nhan/i.test(o.label));
              if (tn) return tn.value;
            }
            if (props.moduleKey === 'kham' || props.kind === 'clinic') {
              const noi1 =
                opts.find((o) => /nội\s*1|noi\s*1/i.test(o.label)) ||
                opts.find((o) => /phòng khám nội|phong kham noi/i.test(o.label));
              if (noi1) return noi1.value;
            }
            if (props.kind === 'lab') {
              const xn = opts.find((o) => /xét nghiệm|xet nghiem/i.test(o.label));
              if (xn) return xn.value;
            }
            if (props.kind === 'procedure') {
              const pt =
                opts.find((o) => /tiểu phẫu|tieu phau/i.test(o.label)) ||
                opts.find((o) => /thủ thuật|thu thuat/i.test(o.label));
              if (pt) return pt.value;
            }
            return opts[0]?.value || null;
          });
          return;
        }

        const locs = site.organizationId
          ? await loadSiteLocations(medplum, site)
          : [];
        if (cancelled) return;
        const filtered = locs.filter((l) =>
          locationMatchesKind(l.name || '', l.type?.[0]?.text, props.kind)
        );
        const list = filtered.length ? filtered : locs;
        setFhirLocs(list);
        setRoomSource('fhir');
        const opts = list.map((l) => ({
          value: l.id as string,
          label: locationSelectLabel(l, site),
        }));
        setRooms(opts);
        setLocationId((prev) => {
          if (prev && opts.some((o) => o.value === prev)) return prev;
          if (props.initial?.locationId && opts.some((o) => o.value === props.initial?.locationId)) {
            return props.initial.locationId;
          }
          return opts[0]?.value || null;
        });
      } catch {
        if (!cancelled) setRooms([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [props.opened, props.kind, props.initial, medplum, site]);

  useEffect(() => {
    if (!props.opened || !site?.cskcbCode) return;
    let cancelled = false;
    (async () => {
      try {
        // WinSoft: danh sách BS/Người TH lấy toàn bộ Employee (không khóa theo phòng)
        const conn = getLegacyConnForRequest(site.cskcbCode);
        const l1 = await legacyEmployees({
          ...conn,
          cskcbCode: site.cskcbCode,
        });
        if (cancelled) return;

        if (l1.ok && l1.rows?.length) {
          const toOpt = (e: LegacyEmployeeRow): Opt | null =>
            e.employeeCode
              ? {
                  value: String(e.employeeCode),
                  label: e.employeeName || String(e.employeeCode),
                }
              : null;
          const opts = l1.rows.map(toOpt).filter(Boolean) as Opt[];
          setPerformers(opts);
          setAssistants(opts);
          setPerformerId((prev) => {
            if (prev && opts.some((o) => o.value === prev)) return prev;
            const init = props.initial?.employeeCode || props.initial?.performerId;
            if (init && opts.some((o) => o.value === init)) return init;
            return opts[0]?.value || null;
          });
          return;
        }

        const [perf, asst] = await Promise.all([
          listSiteStaffByRoles(medplum, site, performerRoles, roomSource === 'fhir' ? locationId : null),
          listSiteStaffByRoles(medplum, site, assistantRoles, null),
        ]);
        if (cancelled) return;
        setPerformers(perf.map((p) => ({ value: p.id, label: p.label })));
        setAssistants(asst.map((p) => ({ value: p.id, label: p.label })));
        const selfId = profile?.resourceType === 'Practitioner' ? profile.id : undefined;
        setPerformerId((prev) => {
          if (prev && perf.some((p) => p.id === prev)) return prev;
          if (props.initial?.performerId && perf.some((p) => p.id === props.initial?.performerId)) {
            return props.initial.performerId;
          }
          if (selfId && perf.some((p) => p.id === selfId)) return selfId;
          return perf[0]?.id || null;
        });
      } catch {
        if (!cancelled) {
          setPerformers([]);
          setAssistants([]);
        }
      }

      if (!cancelled && profile?.resourceType === 'Practitioner' && profile.id) {
        const selfLabel =
          profile.name?.[0]?.text ||
          [profile.name?.[0]?.given?.join(' '), profile.name?.[0]?.family]
            .filter(Boolean)
            .join(' ') ||
          profile.id;
        setPerformers((prev) =>
          prev.some((p) => p.value === profile.id)
            ? prev
            : [{ value: profile.id as string, label: selfLabel }, ...prev]
        );
        setPerformerId((prev) => prev || (profile.id as string));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [
    props.opened,
    props.initial,
    medplum,
    site,
    locationId,
    roomSource,
    performerRoles,
    assistantRoles,
    profile,
  ]);

  const confirm = (): void => {
    if (!site?.cskcbCode || !locationId || !performerId) return;
    const roomLabel = rooms.find((r) => r.value === locationId)?.label || locationId;
    const perf = performers.find((p) => p.value === performerId);
    const asst = assistants.find((p) => p.value === assistantId);

    let fhirLocationId = locationId;
    let departmentCode: string | undefined;
    if (roomSource === 'l1') {
      departmentCode = locationId;
      const match = fhirLocs.find((l) => {
        const n = (l.name || '').toLowerCase();
        return n && roomLabel.toLowerCase().includes(n.slice(0, Math.min(12, n.length)));
      });
      fhirLocationId = match?.id || locationId;
    } else {
      const loc = fhirLocs.find((l) => l.id === locationId);
      departmentCode = props.initial?.departmentCode;
      if (loc) {
        /* keep fhir id */
      }
    }

    const ws: WorkStation = {
      locationId: fhirLocationId,
      locationName: roomLabel,
      departmentCode,
      performerId,
      performerName: perf?.label || performerId,
      employeeCode: roomSource === 'l1' || performers.some((p) => p.value === performerId)
        ? performerId
        : props.initial?.employeeCode,
      assistantId: assistantId || undefined,
      assistantName: asst?.label,
      machineName: showMachine ? machineName.trim() || undefined : undefined,
      kind: props.kind,
      moduleKey: props.moduleKey,
      cskcbCode: site.cskcbCode,
      chosenAt: new Date().toISOString(),
    };
    saveWorkStation(ws);
    props.onConfirm(ws);
  };

  return (
    <Modal
      opened={props.opened}
      onClose={props.onCancel}
      title="CHỌN PHÒNG & BÁC SỸ THỰC HIỆN"
      centered
      size="md"
      closeOnClickOutside={false}
      closeOnEscape={false}
    >
      <Stack gap="sm">
        <Text size="sm" c="dimmed">
          WinSoft · vào {props.moduleTitle}
          {roomSource === 'l1' ? ' · phòng từ SQL' : ''}
        </Text>
        <Select
          label="Phòng"
          data={rooms}
          value={locationId}
          onChange={setLocationId}
          searchable
          required
          disabled={loading}
          nothingFoundMessage="Chưa có phòng — kiểm tra L1 Department / seed Location"
        />
        <Select
          label="Bác sĩ / Người TH"
          data={performers}
          value={performerId}
          onChange={setPerformerId}
          searchable
          required
          nothingFoundMessage="Chưa có nhân viên — L1 Employee / seed"
        />
        <Select
          label={props.kind === 'procedure' ? 'Y tá (ĐD)/ KTV 1' : 'Y tá (ĐD) / KTV'}
          data={assistants}
          value={assistantId}
          onChange={setAssistantId}
          searchable
          clearable
          nothingFoundMessage="Không bắt buộc"
        />
        {showMachine && (
          <TextInput
            label="Máy thực hiện"
            value={machineName}
            onChange={(e) => setMachineName(e.currentTarget.value)}
            placeholder="Tùy chọn"
          />
        )}
        <Group justify="flex-end" mt="md">
          <Button color="red" variant="light" onClick={props.onCancel}>
            Thoát
          </Button>
          <Button color="teal" disabled={!locationId || !performerId} onClick={confirm}>
            Đồng ý
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}
