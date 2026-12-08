import { GiayToModal } from '../components/GiayToModal';
import { ChiDinhGoiModal } from './VpGoiPage';
import { ChiDinhDvModal } from '../components/ChiDinhDvModal';
import { AnhBenhNhanModal, LichSuXnModal, VanBanModal } from '../components/CaptureTools';
type VanBanProps = React.ComponentProps<typeof VanBanModal>;
import {
  Button,
  Divider,
  Group,
  Select,
  Stack,
  Table,
  Tabs,
  Text,
  Textarea,
  TextInput,
  Title,
} from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import type {
  AllergyIntolerance,
  Condition,
  Encounter,
  MedicationAdministration,
  MedicationRequest,
  QuestionnaireResponse,
  ServiceRequest,
} from '@medplum/fhirtypes';
import { useMedplum, useMedplumProfile } from '@medplum/react';
import {
  openPrintHtml,
  renderChiDinhHtml,
  renderPhieuKhamHtml,
  renderToaThuocHtml,
} from '@viethuong/print-templates';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { KskExamForm } from '../components/KskExamForm';
import {
  emptyVitalsForm,
  hasAnyVital,
  VitalsFields,
  vitalsFromForm,
  type VitalsFormValues,
} from '../components/VitalsFields';
import { useActiveSite } from '../hooks/useActiveSite';
import { useSiteLocations } from '../hooks/useSiteLocations';
import {
  addAllergy,
  icdSelectData,
  listEncounterConditions,
  listPatientAllergies,
  loadVisitHistory,
  setEncounterStatus,
  transferEncounterLocation,
  type VisitHistory,
} from '../lib/clinical';
import { isKskEncounter } from '../lib/encounter-kind';
import { submitDonThuocQgForEncounter } from '../lib/lien-thong';
import { clinicRoomsOnly, locationSelectLabel } from '../lib/locations';
import { listMedicalPatterns, type MedicalPattern } from '../lib/medical-pattern';
import { TOA_MAU_SEED } from '../lib/toa-mau';
import { getToaMau, listToaMau, type ToaMauRow } from '../lib/danh-muc';
import { loadVpLimits } from '../lib/vp-limits';
import { createMedicationOrder, createServiceOrder } from '../lib/orders';
import { encounterDoiTuong, hasWaitingPaymentTag } from '../lib/payment-gate';
import { catalogItem, medCatalogSelectData, priceByCode, priceSelectData } from '../lib/price-catalog';
import { activeCatalogItem } from '../lib/bhyt-catalog';
import { checkMedicationAlerts } from '../lib/rx-alerts';
import { siteMeta } from '../lib/site-meta';
import {
  answersFromSpecialtyQr,
  loadSpecialtyPhieu,
  saveSpecialtyPhieu,
  setEncounterSpecialty,
  specialtyFromEncounter,
  specialtyItems,
  SPECIALTY_OPTIONS,
  type SpecialtyAnswers,
  type SpecialtyCode,
} from '../lib/specialty-exam';
import {
  completeTruyenDich,
  listTruyenDich,
  recordTruyenDich,
} from '../lib/truyen-dich';
import { loadVitalsForEncounter, saveVitals, vitalsToFormStrings } from '../lib/vitals';
import {
  completeSttTasksForEncounter,
  finishEncounter,
  getEncounterFinishBlockers,
  revokeServiceOrder,
} from '../lib/workflow';
import { ClsImagesModal } from '../components/ClsImageTools';
import { addDiagnoses, CongNoBnModal, DiUngModal, IcdPickerModal, PhieuDieuTriModal, TienSuModal, ToaCuModal } from '../components/KhamTools';
import { callReadResult } from '../lib/stt';

export function ExamPage(): React.JSX.Element {
  const { encounterId } = useParams<{ encounterId: string }>();
  const medplum = useMedplum();
  const profile = useMedplumProfile();
  const navigate = useNavigate();
  const { site } = useActiveSite();
  /** Toa mẫu khai báo tại cơ sở (core /dm/toa-mau — frmDuoc_ToaMau); seed chỉ dùng khi cơ sở chưa khai báo. */
  const [toaMauCoSo, setToaMauCoSo] = useState<ToaMauRow[]>([]);
  useEffect(() => {
    if (site?.cskcbCode) void listToaMau(site.cskcbCode).then(setToaMauCoSo).catch(() => setToaMauCoSo([]));
  }, [site?.cskcbCode]);
  const { locations } = useSiteLocations(site);
  const clinicOptions = useMemo(() => clinicRoomsOnly(locations), [locations]);

  const [encounter, setEncounter] = useState<Encounter>();
  const [vitalsForm, setVitalsForm] = useState<VitalsFormValues>(emptyVitalsForm);
  const [icdCode, setIcdCode] = useState('');
  const [icdDisplay, setIcdDisplay] = useState('');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [conditions, setConditions] = useState<Condition[]>([]);
  const [transferLocId, setTransferLocId] = useState<string | null>(null);

  const [orders, setOrders] = useState<ServiceRequest[]>([]);
  const [meds, setMeds] = useState<MedicationRequest[]>([]);
  /** Hộp thoại WinSoft: ICD10/ICD10 KT, toa cũ, nợ DV-thuốc, ảnh CLS */
  const [dlg, setDlg] = useState<'icd' | 'toa-cu' | 'cong-no' | 'anh-cls' | 'phieu-dt' | 'di-ung' | 'tien-su' | 'giay-to' | 'anh-bn' | 'van-ban' | 'ls-xn' | 'goi' | 'uu-dai' | 'hen' | null>(null);
  const [orderCode, setOrderCode] = useState('XN-HUYET-HOC');
  const [orderName, setOrderName] = useState('Công thức máu');
  const [orderCat, setOrderCat] = useState<string | null>('xn');
  const [medCode, setMedCode] = useState<string | null>('PARACETAMOL-500MG-FAKE');
  const [medDose, setMedDose] = useState('Uống 1 viên × 2 lần/ngày sau ăn');
  const [medQty, setMedQty] = useState('10');
  const [loiDan, setLoiDan] = useState('');
  const [toaLoai, setToaLoai] = useState<string | null>('tay-y');
  /** Toa mua ngoài: cho nhập tên thuốc không có trong danh mục kho */
  const [muaNgoaiTen, setMuaNgoaiTen] = useState('');
  const [allergies, setAllergies] = useState<AllergyIntolerance[]>([]);
  const [allergyText, setAllergyText] = useState('');
  const [history, setHistory] = useState<VisitHistory>();
  const [specialty, setSpecialty] = useState<string | null>(null);
  const [specAnswers, setSpecAnswers] = useState<SpecialtyAnswers>({});
  const [specQr, setSpecQr] = useState<QuestionnaireResponse>();
  const [infusions, setInfusions] = useState<MedicationAdministration[]>([]);
  const [infDungDich, setInfDungDich] = useState('NaCl 0.9%');
  const [infMl, setInfMl] = useState<string>('500');
  const [infTocDo, setInfTocDo] = useState('40 giọt/phút');
  const [patterns, setPatterns] = useState<MedicalPattern[]>([]);
  const [patternId, setPatternId] = useState<string | null>(null);

  const reloadOrders = useCallback(async () => {
    if (!encounterId || !site?.organizationId) return;
    const [sr, mr, inf] = await Promise.all([
      medplum.searchResources('ServiceRequest', {
        encounter: `Encounter/${encounterId}`,
        _compartment: `Organization/${site.organizationId}`,
        _count: 50,
      }),
      medplum.searchResources('MedicationRequest', {
        encounter: `Encounter/${encounterId}`,
        _compartment: `Organization/${site.organizationId}`,
        _count: 50,
      }),
      listTruyenDich(medplum, encounterId, site.organizationId),
    ]);
    setOrders(sr);
    setMeds(mr);
    setInfusions(inf);
  }, [medplum, encounterId, site?.organizationId]);

  useEffect(() => {
    if (!encounterId || !specialty) {
      setSpecAnswers({});
      setSpecQr(undefined);
      return;
    }
    let cancelled = false;
    loadSpecialtyPhieu(medplum, encounterId, specialty as SpecialtyCode)
      .then((qr) => {
        if (cancelled) return;
        setSpecQr(qr);
        setSpecAnswers(answersFromSpecialtyQr(qr));
      })
      .catch(() => {
        if (!cancelled) {
          setSpecQr(undefined);
          setSpecAnswers({});
        }
      });
    return () => {
      cancelled = true;
    };
  }, [medplum, encounterId, specialty]);

  useEffect(() => {
    if (!site?.organizationId) return;
    let cancelled = false;
    void listMedicalPatterns(medplum, site).then((rows) => {
      if (!cancelled) setPatterns(rows);
    });
    return () => {
      cancelled = true;
    };
  }, [medplum, site]);

  useEffect(() => {
    if (!encounterId || !site?.organizationId) return;
    let cancelled = false;
    (async () => {
      try {
        const enc = await medplum.readResource('Encounter', encounterId);
        if (cancelled) return;
        setEncounter(enc);
        const spec = specialtyFromEncounter(enc);
        if (!cancelled) setSpecialty(spec || null);
        const vitals = await loadVitalsForEncounter(medplum, encounterId, site.organizationId);
        if (cancelled) return;
        setVitalsForm({
          chiefComplaint: enc.reasonCode?.[0]?.text || '',
          ...vitalsToFormStrings(vitals),
        });
        if (enc.id && site?.organizationId) {
          const conds = await listEncounterConditions(medplum, enc.id, site.organizationId);
          if (!cancelled) setConditions(conds);
        }
        const curLoc = enc.location?.[0]?.location?.reference?.replace(/^Location\//, '');
        if (!cancelled && curLoc) setTransferLocId(curLoc);
        if (enc.subject?.reference && site) {
          const [al, hist] = await Promise.all([
            listPatientAllergies(medplum, enc.subject.reference),
            loadVisitHistory(medplum, {
              patientRef: enc.subject.reference,
              site,
              excludeEncounterId: enc.id,
            }),
          ]);
          if (cancelled) return;
          setAllergies(al);
          setHistory(hist);
        }
      } catch (err) {
        showNotification({ color: 'red', message: (err as Error).message });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [medplum, encounterId, site]);

  useEffect(() => {
    void reloadOrders();
  }, [reloadOrders]);

  const save = async (): Promise<void> => {
    if (!encounter || !site?.organizationId) return;
    setSaving(true);
    try {
      const updated = await medplum.updateResource<Encounter>({
        ...encounter,
        reasonCode: vitalsForm.chiefComplaint.trim()
          ? [{ text: vitalsForm.chiefComplaint.trim() }]
          : encounter.reasonCode,
        meta: {
          ...encounter.meta,
          accounts: encounter.meta?.accounts,
        },
      });
      setEncounter(updated);

      if (!encounter.subject?.reference) {
        throw new Error('Encounter thiếu subject (Patient)');
      }
      const subject = encounter.subject;

      if (icdCode.trim()) {
        const created = await medplum.createResource<Condition>({
          resourceType: 'Condition',
          clinicalStatus: {
            coding: [
              {
                system: 'http://terminology.hl7.org/CodeSystem/condition-clinical',
                code: 'active',
              },
            ],
          },
          code: {
            coding: [
              {
                system: 'http://hl7.org/fhir/sid/icd-10',
                code: icdCode.trim().toUpperCase(),
                display: icdDisplay.trim() || undefined,
              },
            ],
            text: icdDisplay.trim() || icdCode.trim().toUpperCase(),
          },
          subject,
          encounter: { reference: `Encounter/${encounter.id}` },
          meta: siteMeta(site),
        });
        setConditions((prev) => [...prev, created]);
        setIcdCode('');
        setIcdDisplay('');
      }

      if (note.trim()) {
        await medplum.createResource({
          resourceType: 'ClinicalImpression',
          status: 'completed',
          subject,
          encounter: { reference: `Encounter/${encounter.id}` },
          summary: note.trim(),
          date: new Date().toISOString(),
          meta: siteMeta(site),
        });
      }

      if (hasAnyVital(vitalsForm)) {
        await saveVitals(medplum, {
          site,
          patient: { reference: subject.reference as string, display: subject.display },
          encounter: { reference: `Encounter/${encounter.id}` },
          vitals: vitalsFromForm(vitalsForm),
        });
      }

      showNotification({ color: 'teal', message: 'Đã lưu hồ sơ khám' });
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setSaving(false);
    }
  };

  const patientRef = (): { reference: string; display?: string } | undefined => {
    const ref = encounter?.subject?.reference;
    if (!ref?.startsWith('Patient/')) {
      return undefined;
    }
    return { reference: ref, display: encounter?.subject?.display };
  };

  const addOrder = async (): Promise<void> => {
    const patient = patientRef();
    if (!patient || !site || !orderCat || !encounter) return;
    try {
      const { values: lim } = await loadVpLimits(medplum, site);
      const code = orderCode.trim() || 'DV';
      const sameToday = orders.filter((o) => {
        const c = o.code?.coding?.[0]?.code || '';
        const day = (o.authoredOn || '').slice(0, 10);
        return c === code && day === new Date().toISOString().slice(0, 10);
      });
      if (sameToday.length >= lim.maxSameServicePerDay) {
        showNotification({
          color: 'orange',
          message: `VP_GioiHanChiDinhCungDV: tối đa ${lim.maxSameServicePerDay} lần/ngày`,
        });
        return;
      }
      if (lim.minMinutesBetween > 0 && sameToday.length) {
        const last = sameToday
          .map((o) => Date.parse(o.authoredOn || ''))
          .filter((n) => !Number.isNaN(n))
          .sort((a, b) => b - a)[0];
        if (last && Date.now() - last < lim.minMinutesBetween * 60_000) {
          showNotification({
            color: 'orange',
            message: `VP_GioiHanThoiGianChiDinh: chờ ≥ ${lim.minMinutesBetween} phút`,
          });
          return;
        }
      }
      await createServiceOrder(medplum, {
        site,
        patient,
        encounter: { reference: `Encounter/${encounter.id}` },
        encounterResource: encounter,
        code,
        display: orderName.trim() || orderCode,
        category: orderCat as 'xn' | 'cdha' | 'thu-thuat',
      });
      const needPay = encounterDoiTuong(encounter) === '2' || !encounterDoiTuong(encounter);
      showNotification({
        color: 'teal',
        message: needPay ? 'Đã thêm chỉ định · chờ thu ngân mở khóa CLS' : 'Đã thêm chỉ định',
      });
      void reloadOrders();
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    }
  };

  const addMed = async (): Promise<void> => {
    const patient = patientRef();
    const item = catalogItem(medCode || undefined);
    const medLabel = item?.label || medCode || (toaLoai === 'mua-ngoai' ? muaNgoaiTen.trim() : '');
    if (!patient || !site || !medLabel || !encounter) return;
    try {
      const alerts = await checkMedicationAlerts(medplum, {
        patientRef: patient.reference,
        medicationName: medLabel,
        encounterId: encounter.id,
        organizationId: site.organizationId,
        cskcbCode: site.cskcbCode,
        activeIngredient: activeCatalogItem(medCode || undefined)?.hoatChat,
      });
      const high = alerts.filter((a) => a.severity === 'high');
      if (high.length) {
        const ok = window.confirm(
          'Cảnh báo kê toa:\n' +
            alerts.map((a) => `• [${a.severity}] ${a.message}`).join('\n') +
            '\n\nVẫn kê tiếp?'
        );
        if (!ok) return;
      } else if (alerts.length) {
        showNotification({
          color: 'yellow',
          title: 'Cảnh báo toa',
          message: alerts.map((a) => a.message).join(' · '),
        });
      }
      await createMedicationOrder(medplum, {
        site,
        patient,
        encounter: { reference: `Encounter/${encounter.id}` },
        encounterResource: encounter,
        medication: medLabel,
        medicationCode: item?.code || medCode || undefined,
        dosage: medDose.trim() || 'Theo chỉ định',
        quantity: Number(medQty) || undefined,
        unitPriceVnd: item ? priceByCode(item.code) : undefined,
        loiDan: loiDan.trim() || undefined,
        toaLoai: (toaLoai as 'tay-y' | 'dong-y' | 'mua-ngoai') || 'tay-y',
      });
      const needPay = toaLoai !== 'mua-ngoai' && (encounterDoiTuong(encounter) === '2' || !encounterDoiTuong(encounter));
      showNotification({
        color: 'teal',
        message: toaLoai === 'mua-ngoai' ? 'Đã kê thuốc mua ngoài (không thu tiền, không cấp phát tại PK)' : needPay ? 'Đã kê toa · chờ thu tiền trước khi cấp phát' : 'Đã thêm thuốc',
      });
      setLoiDan('');
      setMuaNgoaiTen('');
      void reloadOrders();
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    }
  };

  const sendToAncillary = async (): Promise<void> => {
    if (!encounter?.id || !site) return;
    try {
      const updated = await medplum.updateResource<Encounter>({
        ...encounter,
        status: 'onleave',
      });
      setEncounter(updated);
      await completeSttTasksForEncounter(medplum, encounter.id, site);
      showNotification({
        color: 'teal',
        message: 'BN ra khỏi phòng (onleave) · đi CLS / thu ngân',
      });
      navigate('/hang-doi');
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    }
  };

  const finish = async (): Promise<void> => {
    if (!encounter?.id || !site) return;
    try {
      const blockers = await getEncounterFinishBlockers(medplum, encounter.id, site);
      if (blockers.length) {
        showNotification({
          color: 'orange',
          title: 'Chưa khóa được hồ sơ (R5)',
          message: blockers.map((b) => b.message).join(' · ') + ' — dùng “Cho BN đi CLS/thu ngân” nếu còn việc',
        });
        return;
      }
      await finishEncounter(medplum, encounter, site);
      showNotification({ color: 'teal', message: 'Kết thúc đợt khám · đã khóa Encounter' });
      navigate('/hang-doi');
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    }
  };

  const cancelOrder = async (sr: ServiceRequest): Promise<void> => {
    if (!site) return;
    try {
      await revokeServiceOrder(medplum, sr, site);
      showNotification({ color: 'teal', message: 'Đã hủy chỉ định' });
      void reloadOrders();
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    }
  };

  const transferRoom = async (): Promise<void> => {
    if (!encounter || !transferLocId) return;
    const loc = locations.find((l) => l.id === transferLocId);
    if (!loc) {
      showNotification({ color: 'red', message: 'Chọn phòng hợp lệ' });
      return;
    }
    try {
      const updated = await transferEncounterLocation(medplum, encounter, loc);
      setEncounter(updated);
      showNotification({
        color: 'teal',
        message: `Đã chuyển phòng → ${loc.name} (His_KB_ChuyenPhongThucHien)`,
      });
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    }
  };

  if (!encounter) {
    return <Text>Đang tải Encounter…</Text>;
  }

  if (isKskEncounter(encounter) && site?.organizationId) {
    return (
      <KskExamForm
        encounter={encounter}
        site={site}
        onEncounterUpdate={setEncounter}
      />
    );
  }

  const printBar = (
    <Group>
      <Button loading={saving} onClick={() => void save()}>
        Lưu hồ sơ (F5)
      </Button>
      <Button variant="light" onClick={() => void sendToAncillary()}>
        Cho BN đi CLS / thu ngân
      </Button>
      <Button variant="light" color="teal" onClick={() => void finish()}>
        Khóa hồ sơ (R5)
      </Button>
      <Button
        variant="default"
        onClick={() => {
          openPrintHtml(
            renderPhieuKhamHtml({
              cskcbName: site?.organizationRef.display || 'Việt Hương',
              patientName: encounter.subject?.display || '',
              room: encounter.location?.[0]?.location?.display,
              icd: conditions[0]
                ? `${conditions[0].code?.coding?.[0]?.code || ''} ${conditions[0].code?.text || ''}`
                : icdCode
                  ? `${icdCode} ${icdDisplay}`
                  : undefined,
              note: note || vitalsForm.chiefComplaint,
            })
          );
        }}
      >
        In phiếu khám
      </Button>
      <Button
        variant="default"
        disabled={!orders.length}
        onClick={() => {
          openPrintHtml(
            renderChiDinhHtml({
              cskcbName: site?.organizationRef.display || 'Việt Hương',
              patientName: encounter.subject?.display || '',
              lines: orders.map((o) => ({
                category: o.category?.[0]?.text,
                name: o.code?.text || '',
                price: priceByCode(o.code?.coding?.[0]?.code),
              })),
            })
          );
        }}
      >
        In chỉ định
      </Button>
      <Button
        variant="default"
        disabled={!meds.length}
        onClick={() => {
          openPrintHtml(
            renderToaThuocHtml({
              cskcbName: site?.organizationRef.display || 'Việt Hương',
              patientName: encounter.subject?.display || '',
              lines: meds.map((m) => ({
                name: m.medicationCodeableConcept?.text || '',
                dose: m.dosageInstruction?.[0]?.text,
                qty: m.dispenseRequest?.quantity?.value,
              })),
            })
          );
        }}
      >
        In toa
      </Button>
      <Button variant="default" onClick={() => setDlg('anh-cls')}>
        Xem hình ảnh CLS
      </Button>
      <Button variant="default" onClick={() => setDlg('cong-no')}>
        Nợ DV - thuốc
      </Button>
      <Button variant="default" onClick={() => setDlg('phieu-dt')}>
        Phiếu điều trị
      </Button>
      <Button variant="default" color={allergies.length ? 'red' : undefined} onClick={() => setDlg('di-ung')}>
        Dị ứng{allergies.length ? ` (${allergies.length})` : ''}
      </Button>
      <Button variant="default" onClick={() => setDlg('tien-su')}>
        Tiền sử BT - GĐ
      </Button>
      <Button variant="default" onClick={() => setDlg('giay-to')}>
        Giấy tờ - biên bản
      </Button>
      <Button variant="default" onClick={() => navigate(`/giay-to/nghi-bhxh?encounter=${encounterId}`)}>
        Nghỉ BHXH
      </Button>
      <Button variant="default" onClick={() => navigate(`/giay-to/chuyen-tuyen?encounter=${encounterId}`)}>
        Chuyển tuyến
      </Button>
      <Button variant="default" onClick={() => navigate(`/kham/sinh-ton?encounter=${encounterId}`)}>
        Sinh tồn
      </Button>
      <Button variant="default" onClick={() => setDlg('ls-xn')}>
        Lịch sử KQ XN
      </Button>
      <Button variant="default" onClick={() => setDlg('van-ban')}>
        Chụp văn bản
      </Button>
      <Button variant="default" onClick={() => setDlg('anh-bn')}>
        Ảnh BN
      </Button>
      <Button
        variant="default"
        onClick={() =>
          void callReadResult(medplum, encounterId as string)
            .then((t) => showNotification({ color: t ? 'teal' : 'orange', message: t ? 'Đã gọi bệnh nhân vào đọc kết quả (LCD 2 dãy số)' : 'Lượt khám chưa có STT' }))
            .catch((e: Error) => showNotification({ color: 'red', message: e.message }))
        }
      >
        Gọi đọc KQ
      </Button>
      <Button variant="default" onClick={() => navigate('/hang-doi')}>
        Hàng đợi
      </Button>
      <Button variant="subtle" onClick={() => navigate('/hsba')}>
        Tra cứu HSBA
      </Button>
    </Group>
  );

  const dialogs = (
    <>
      <IcdPickerModal
        opened={dlg === 'icd'}
        cskcb={site?.cskcbCode || ''}
        onClose={() => setDlg(null)}
        onAccept={({ main, kt }) => {
          setDlg(null);
          if (!site) return;
          const items = [...(main ? [{ code: main.code, name: main.name, role: 'chinh' as const }] : []), ...kt.map((k) => ({ code: k.code, name: k.name, role: 'kem-theo' as const }))];
          addDiagnoses(medplum, site, encounter, items)
            .then((created) => {
              setConditions((prev) => [...prev, ...created]);
              showNotification({ color: 'teal', message: `Đã ghi ${created.length} chẩn đoán` });
            })
            .catch((e: Error) => showNotification({ color: 'red', message: e.message }));
        }}
      />
      <ToaCuModal
        opened={dlg === 'toa-cu'}
        patient={encounter.subject}
        encounter={encounter}
        site={site}
        onClose={() => setDlg(null)}
        onCopied={(created) => setMeds((prev) => [...prev, ...created])}
      />
      <CongNoBnModal
        opened={dlg === 'cong-no'}
        site={site}
        patientRef={encounter.subject?.reference}
        patientName={encounter.subject?.display}
        onClose={() => setDlg(null)}
      />
      <ClsImagesModal opened={dlg === 'anh-cls'} encounterId={encounter.id} onClose={() => setDlg(null)} />
      <PhieuDieuTriModal
        opened={dlg === 'phieu-dt'}
        site={site}
        encounter={encounter}
        nguoiNhap={profile?.resourceType === 'Practitioner' ? { reference: `Practitioner/${profile.id}`, display: profile.name?.[0]?.text || [profile.name?.[0]?.family, ...(profile.name?.[0]?.given || [])].filter(Boolean).join(' ') } : undefined}
        onClose={() => setDlg(null)}
      />
      <DiUngModal
        opened={dlg === 'di-ung'}
        site={site}
        patient={encounter.subject}
        recorder={profile?.resourceType === 'Practitioner' ? { reference: `Practitioner/${profile.id}`, display: profile.name?.[0]?.text || [profile.name?.[0]?.family, ...(profile.name?.[0]?.given || [])].filter(Boolean).join(' ') } : undefined}
        onChanged={setAllergies}
        onClose={() => setDlg(null)}
      />
      <ChiDinhDvModal opened={dlg === 'uu-dai' || dlg === 'hen'} mode={dlg === 'hen' ? 'hen' : 'uu-dai'} site={site} encounter={encounter} patient={patientRef()} onDone={() => void reloadOrders()} onClose={() => setDlg(null)} />
      <ChiDinhGoiModal opened={dlg === 'goi'} site={site} encounter={encounter} patient={patientRef() as VanBanProps['patient']} onDone={() => void reloadOrders()} onClose={() => setDlg(null)} />
      <AnhBenhNhanModal opened={dlg === 'anh-bn'} patientId={encounter.subject?.reference?.split('/')[1]} onClose={() => setDlg(null)} />
      <VanBanModal opened={dlg === 'van-ban'} site={site} patient={encounter.subject as VanBanProps['patient']} encounter={encounter} onClose={() => setDlg(null)} />
      <LichSuXnModal opened={dlg === 'ls-xn'} site={site} patientRef={encounter.subject?.reference} title={`Lịch sử kết quả XN — ${encounter.subject?.display || ''}`} onClose={() => setDlg(null)} />
      <TienSuModal opened={dlg === 'tien-su'} site={site} patient={encounter.subject} onClose={() => setDlg(null)} />
      <GiayToModal
        opened={dlg === 'giay-to'}
        site={site}
        encounter={encounter}
        author={profile?.resourceType === 'Practitioner' ? { reference: `Practitioner/${profile.id}`, display: profile.name?.[0]?.text || [profile.name?.[0]?.family, ...(profile.name?.[0]?.given || [])].filter(Boolean).join(' ') } : undefined}
        onClose={() => setDlg(null)}
      />
    </>
  );

  return (
    <Stack gap="md">
      {dialogs}
      <div>
        <Title order={2}>Hồ sơ ngoại trú</Title>
        <Text c="dimmed" size="sm">
          WinSoft HoSoNgoaiTru_KB · {encounter.subject?.display || encounter.subject?.reference} ·{' '}
          Encounter/{encounter.id} · {site?.organizationRef.display} · phòng{' '}
          {encounter.location?.[0]?.location?.display || '—'} · {encounter.status}
        </Text>
      </div>

      <Group>
        {encounter.status === 'in-progress' || encounter.status === 'arrived' ? null : (
          <Button
            size="xs"
            variant="light"
            onClick={async () => {
              try {
                const u = await setEncounterStatus(medplum, encounter, 'arrived');
                setEncounter(u);
                showNotification({ color: 'teal', message: 'BN đã đến (arrived)' });
              } catch (err) {
                showNotification({ color: 'red', message: (err as Error).message });
              }
            }}
          >
            Đánh dấu đã đến
          </Button>
        )}
        <Select
          size="xs"
          label="Chuyển phòng (His_KB_ChuyenPhongThucHien)"
          data={clinicOptions.map((l) => ({
            value: l.id as string,
            label: locationSelectLabel(l, site),
          }))}
          value={transferLocId}
          onChange={setTransferLocId}
          searchable
          w={280}
        />
        <Button size="xs" variant="light" mt={18} onClick={() => void transferRoom()}>
          Chuyển
        </Button>
        <Select
          size="xs"
          label="Chuyên khoa (His_KB_ChuyenKhoaKB)"
          clearable
          data={SPECIALTY_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
          value={specialty}
          onChange={(v) => {
            setSpecialty(v);
            if (!encounter || !site) return;
            void (async () => {
              try {
                const updated = await setEncounterSpecialty(
                  medplum,
                  encounter,
                  (v as SpecialtyCode) || null
                );
                setEncounter(updated);
                showNotification({
                  color: 'teal',
                  message: v ? `Chuyên khoa ${v}` : 'Đã bỏ chuyên khoa',
                });
              } catch (err) {
                showNotification({ color: 'red', message: (err as Error).message });
              }
            })();
          }}
          w={200}
        />
      </Group>

      {printBar}

      <Tabs defaultValue="kham">
        <Tabs.List>
          <Tabs.Tab value="kham">Khám / sinh hiệu</Tabs.Tab>
          <Tabs.Tab value="chandoan">Chẩn đoán (His_ChanDoan)</Tabs.Tab>
          <Tabs.Tab value="chuyenkhoa">MAT / RHM / TMH</Tabs.Tab>
          <Tabs.Tab value="truyendich">Truyền dịch</Tabs.Tab>
          <Tabs.Tab value="chidinh">Chỉ định DVKT</Tabs.Tab>
          <Tabs.Tab value="toa">Toa thuốc</Tabs.Tab>
          <Tabs.Tab value="lichsu">Lịch sử</Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="kham" pt="md">
          <Stack gap="md" maw={800}>
            <VitalsFields value={vitalsForm} onChange={setVitalsForm} />
            <Divider label="Dị ứng" labelPosition="left" />
            <Text size="sm">
              {allergies.length
                ? allergies.map((a) => a.code?.text || '—').join(' · ')
                : 'Chưa ghi nhận dị ứng'}
            </Text>
            <Group align="flex-end">
              <TextInput
                label="Thêm dị ứng thuốc"
                placeholder="Penicillin"
                value={allergyText}
                onChange={(e) => setAllergyText(e.currentTarget.value)}
                style={{ flex: 1 }}
              />
              <Button
                onClick={async () => {
                  const patient = patientRef();
                  if (!patient || !site || !allergyText.trim()) return;
                  try {
                    const a = await addAllergy(medplum, {
                      site,
                      patient,
                      substance: allergyText.trim(),
                      criticality: 'high',
                    });
                    setAllergies((prev) => [...prev, a]);
                    setAllergyText('');
                    showNotification({ color: 'teal', message: 'Đã ghi dị ứng' });
                  } catch (err) {
                    showNotification({ color: 'red', message: (err as Error).message });
                  }
                }}
              >
                Thêm
              </Button>
            </Group>
            <Select
              label="Mẫu diễn biến (MedicalPattern)"
              clearable
              searchable
              data={patterns.map((p) => ({
                value: p.id || p.code,
                label: `${p.code} — ${p.name}`,
              }))}
              value={patternId}
              onChange={(v) => {
                setPatternId(v);
                const hit = patterns.find((p) => (p.id || p.code) === v);
                if (hit?.body) setNote(hit.body);
              }}
              w={360}
            />
            <Textarea
              label="Diễn biến / ghi chú (KB_GhiTomTat_HSBA)"
              minRows={3}
              value={note}
              onChange={(e) => setNote(e.currentTarget.value)}
            />
            <Button loading={saving} onClick={() => void save()} style={{ alignSelf: 'flex-start' }}>
              Lưu sinh hiệu / ghi chú
            </Button>
          </Stack>
        </Tabs.Panel>

        <Tabs.Panel value="chandoan" pt="md">
          <Stack gap="md" maw={800}>
            <Group grow>
              <Select
                label="ICD-10 thường gặp"
                searchable
                clearable
                data={icdSelectData()}
                value={icdCode || null}
                onChange={(v) => {
                  setIcdCode(v || '');
                  const hit = icdSelectData().find((i) => i.value === v);
                  if (hit) setIcdDisplay(hit.label.split(' — ').slice(1).join(' — '));
                }}
              />
              <TextInput
                label="Tên chẩn đoán"
                placeholder="Viêm đường hô hấp trên cấp"
                value={icdDisplay}
                onChange={(e) => setIcdDisplay(e.currentTarget.value)}
              />
            </Group>
            <Group gap="xs">
              <Button loading={saving} onClick={() => void save()}>
                Thêm chẩn đoán
              </Button>
              <Button variant="light" onClick={() => setDlg('icd')} disabled={encounter.status === 'finished'}>
                Chọn ICD10 / ICD10 KT…
              </Button>
            </Group>
            <Table striped>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Mã</Table.Th>
                  <Table.Th>Tên</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {conditions.map((c) => (
                  <Table.Tr key={c.id}>
                    <Table.Td>{c.code?.coding?.[0]?.code || '—'}</Table.Td>
                    <Table.Td>{c.code?.text || c.code?.coding?.[0]?.display || '—'}</Table.Td>
                  </Table.Tr>
                ))}
                {conditions.length === 0 && (
                  <Table.Tr>
                    <Table.Td colSpan={2}>
                      <Text c="dimmed" size="sm">
                        Chưa có Condition trên Encounter này.
                      </Text>
                    </Table.Td>
                  </Table.Tr>
                )}
              </Table.Tbody>
            </Table>
          </Stack>
        </Tabs.Panel>

        <Tabs.Panel value="chuyenkhoa" pt="md">
          <Stack gap="md" maw={720}>
            <Text size="sm" c="dimmed">
              WinSoft HoSoNgoaiTru_MAT / RHM / TMH · DieuChinh_* — chọn chuyên khoa trên thanh công
              cụ rồi nhập phiếu
            </Text>
            {!specialty ? (
              <Text c="dimmed">Chọn chuyên khoa MAT / RHM / TMH ở thanh trên để mở phiếu.</Text>
            ) : (
              <>
                <Text fw={600}>
                  {SPECIALTY_OPTIONS.find((o) => o.value === specialty)?.label} (
                  {SPECIALTY_OPTIONS.find((o) => o.value === specialty)?.winsoft})
                </Text>
                {specialtyItems(specialty as SpecialtyCode).map((item) => (
                  <TextInput
                    key={item.linkId}
                    label={item.text}
                    value={specAnswers[item.linkId] || ''}
                    onChange={(e) =>
                      setSpecAnswers((prev) => ({ ...prev, [item.linkId]: e.currentTarget.value }))
                    }
                  />
                ))}
                <Button
                  loading={saving}
                  onClick={async () => {
                    if (!encounter?.id || !site || !encounter.subject?.reference || !specialty) {
                      return;
                    }
                    setSaving(true);
                    try {
                      const saved = await saveSpecialtyPhieu(medplum, {
                        site,
                        patient: {
                          reference: encounter.subject.reference,
                          display: encounter.subject.display,
                        },
                        encounter: { reference: `Encounter/${encounter.id}` },
                        specialty: specialty as SpecialtyCode,
                        answers: specAnswers,
                        existing: specQr,
                      });
                      setSpecQr(saved);
                      showNotification({ color: 'teal', message: 'Đã lưu phiếu chuyên khoa' });
                    } catch (err) {
                      showNotification({ color: 'red', message: (err as Error).message });
                    } finally {
                      setSaving(false);
                    }
                  }}
                >
                  Lưu phiếu chuyên khoa
                </Button>
              </>
            )}
          </Stack>
        </Tabs.Panel>

        <Tabs.Panel value="truyendich" pt="md">
          <Stack gap="md" maw={720}>
            <Text size="sm" c="dimmed">
              WinSoft KB_TruyenDich · KB_ThucHienTruyenDich · KB_PhieuTheoDoiTruyenDich
            </Text>
            <Group grow align="flex-end">
              <TextInput
                label="Dung dịch"
                value={infDungDich}
                onChange={(e) => setInfDungDich(e.currentTarget.value)}
              />
              <TextInput label="Thể tích (ml)" value={infMl} onChange={(e) => setInfMl(e.currentTarget.value)} />
              <TextInput
                label="Tốc độ"
                value={infTocDo}
                onChange={(e) => setInfTocDo(e.currentTarget.value)}
              />
              <Button
                onClick={async () => {
                  if (!encounter?.id || !site || !encounter.subject?.reference) return;
                  try {
                    await recordTruyenDich(medplum, {
                      site,
                      patient: {
                        reference: encounter.subject.reference,
                        display: encounter.subject.display,
                      },
                      encounter: { reference: `Encounter/${encounter.id}` },
                      dungDich: infDungDich,
                      theTichMl: Number(infMl) || undefined,
                      tocDo: infTocDo,
                    });
                    showNotification({ color: 'teal', message: 'Đã ghi truyền dịch' });
                    void reloadOrders();
                  } catch (err) {
                    showNotification({ color: 'red', message: (err as Error).message });
                  }
                }}
              >
                Bắt đầu
              </Button>
            </Group>
            <Table>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Dung dịch</Table.Th>
                  <Table.Th>Liều / tốc độ</Table.Th>
                  <Table.Th>TT</Table.Th>
                  <Table.Th />
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {infusions.map((a) => (
                  <Table.Tr key={a.id}>
                    <Table.Td>{a.medicationCodeableConcept?.text}</Table.Td>
                    <Table.Td>{a.dosage?.text || '—'}</Table.Td>
                    <Table.Td>{a.status}</Table.Td>
                    <Table.Td>
                      {a.status === 'in-progress' && (
                        <Button
                          size="xs"
                          variant="light"
                          onClick={async () => {
                            await completeTruyenDich(medplum, a);
                            void reloadOrders();
                          }}
                        >
                          Kết thúc
                        </Button>
                      )}
                    </Table.Td>
                  </Table.Tr>
                ))}
                {infusions.length === 0 && (
                  <Table.Tr>
                    <Table.Td colSpan={4}>
                      <Text c="dimmed" size="sm">
                        Chưa có buổi truyền dịch
                      </Text>
                    </Table.Td>
                  </Table.Tr>
                )}
              </Table.Tbody>
            </Table>
          </Stack>
        </Tabs.Panel>

        <Tabs.Panel value="chidinh" pt="md">
          <Stack gap="md" maw={900}>
            <Text size="sm" c="dimmed">
              WinSoft KB_ChiDinhDichVu · His_DeleteDVKTKhongThucHien (nút Hủy)
            </Text>
            <Group align="flex-end" grow>
              <Select
                label="Loại"
                data={[
                  { value: 'xn', label: 'Xét nghiệm' },
                  { value: 'cdha', label: 'CĐHA' },
                  { value: 'thu-thuat', label: 'Thủ thuật' },
                ]}
                value={orderCat}
                onChange={setOrderCat}
              />
              <Select
                label="Bảng giá DV (VP_DMDichVu)"
                searchable
                data={priceSelectData(
                  orderCat === 'cdha' ? 'cdha' : orderCat === 'xn' ? 'xn' : undefined
                )}
                value={orderCode}
                onChange={(v) => {
                  if (!v) return;
                  setOrderCode(v);
                  const hit = priceSelectData().find((p) => p.value === v);
                  if (hit) setOrderName(hit.label.split(' — ')[0] || v);
                }}
              />
              <TextInput
                label="Tên DV"
                value={orderName}
                onChange={(e) => setOrderName(e.currentTarget.value)}
              />
              <Button onClick={() => void addOrder()}>Thêm</Button>
              <Button variant="default" onClick={() => setDlg('goi')}>Theo gói</Button>
              <Button variant="default" onClick={() => setDlg('uu-dai')}>Ưu đãi</Button>
              <Button variant="default" onClick={() => setDlg('hen')}>Hẹn CLS</Button>
            </Group>
            <Table>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Loại</Table.Th>
                  <Table.Th>Dịch vụ</Table.Th>
                  <Table.Th>TT</Table.Th>
                  <Table.Th />
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {orders.map((o) => (
                  <Table.Tr key={o.id}>
                    <Table.Td>{o.category?.[0]?.text || '—'}</Table.Td>
                    <Table.Td>{o.code?.text || o.code?.coding?.[0]?.display}</Table.Td>
                    <Table.Td>
                      {o.status}
                      {hasWaitingPaymentTag(o) ? ' · chờ thu' : ''}
                    </Table.Td>
                    <Table.Td>
                      {o.status === 'active' && (
                        <Button
                          size="xs"
                          variant="subtle"
                          color="red"
                          onClick={() => void cancelOrder(o)}
                        >
                          Hủy
                        </Button>
                      )}
                    </Table.Td>
                  </Table.Tr>
                ))}
                {orders.length === 0 && (
                  <Table.Tr>
                    <Table.Td colSpan={4}>
                      <Text c="dimmed" size="sm">
                        Chưa có chỉ định
                      </Text>
                    </Table.Td>
                  </Table.Tr>
                )}
              </Table.Tbody>
            </Table>
          </Stack>
        </Tabs.Panel>

        <Tabs.Panel value="toa" pt="md">
          <Stack gap="md" maw={900}>
            <Group justify="space-between">
              <Text size="sm" c="dimmed">
                WinSoft KB_KeToaThuoc · DongY · MuaNgoai · His_LoiDan · DiUngThuoc
              </Text>
              <Group gap="xs">
                <Button size="xs" variant="light" onClick={() => setDlg('toa-cu')} disabled={encounter.status === 'finished'}>
                  Toa thuốc cũ (copy)
                </Button>
                <Button size="xs" variant="default" onClick={() => setDlg('anh-cls')}>
                  Xem hình ảnh CLS
                </Button>
              </Group>
            </Group>
            <Group align="flex-end" grow>
              <Select
                label="Toa mẫu (Duoc_ToaMau / DMToaMau)"
                clearable
                data={
                  toaMauCoSo.length
                    ? toaMauCoSo.map((t) => ({ value: `core:${t.id}`, label: `${t.code} — ${t.name}` }))
                    : TOA_MAU_SEED.map((t) => ({ value: t.code, label: `${t.code} — ${t.name}` }))
                }
                onChange={(v) => {
                  if (v?.startsWith('core:') && site?.cskcbCode) {
                    void getToaMau(site.cskcbCode, v.slice(5))
                      .then((t) => {
                        const l = t.lines[0];
                        if (!l) return;
                        setToaLoai(t.kind);
                        setMedCode(l.med_code);
                        const lieu = [['Sáng', l.sang], ['Trưa', l.trua], ['Chiều', l.chieu], ['Tối', l.toi]]
                          .filter(([, x]) => Number(x) > 0)
                          .map(([k, x]) => `${k} ${Number(x)}`)
                          .join(', ');
                        setMedDose([lieu, l.usage].filter(Boolean).join(' · '));
                        setMedQty(String(Number(l.qty)));
                        if (t.lines.length > 1) {
                          showNotification({ color: 'blue', message: `Toa mẫu ${t.code} có ${t.lines.length} thuốc — đã điền thuốc đầu, các thuốc còn lại: ${t.lines.slice(1).map((x) => x.med_name || x.med_code).join(', ')}` });
                        }
                      })
                      .catch(() => undefined);
                    return;
                  }
                  const mau = TOA_MAU_SEED.find((t) => t.code === v);
                  if (!mau?.lines[0]) return;
                  setToaLoai(mau.toaLoai);
                  setMedCode(mau.lines[0].medCode);
                  setMedDose(mau.lines[0].dose);
                  setMedQty(mau.lines[0].qty);
                }}
                w={260}
              />
              <Select
                label="Loại toa"
                data={[
                  { value: 'tay-y', label: 'Tây y' },
                  { value: 'dong-y', label: 'Đông y (KB_KeToaThuoc_DongY)' },
                  { value: 'mua-ngoai', label: 'Mua ngoài' },
                ]}
                value={toaLoai}
                onChange={setToaLoai}
                w={200}
              />
              <Select
                label="Thuốc (mã kho)"
                searchable
                clearable={toaLoai === 'mua-ngoai'}
                data={medCatalogSelectData()}
                value={medCode}
                onChange={setMedCode}
              />
              {toaLoai === 'mua-ngoai' && !medCode ? (
                <TextInput
                  label="Tên thuốc mua ngoài"
                  placeholder="Thuốc không có trong kho PK"
                  value={muaNgoaiTen}
                  onChange={(e) => setMuaNgoaiTen(e.currentTarget.value)}
                />
              ) : null}
              <TextInput
                label="Cách dùng"
                value={medDose}
                onChange={(e) => setMedDose(e.currentTarget.value)}
              />
              <TextInput
                label="SL"
                w={80}
                value={medQty}
                onChange={(e) => setMedQty(e.currentTarget.value)}
              />
              <Button onClick={() => void addMed()}>Thêm</Button>
            </Group>
            <TextInput
              label="Lời dặn BN (His_LoiDan)"
              placeholder="Uống sau ăn, tái khám…"
              value={loiDan}
              onChange={(e) => setLoiDan(e.currentTarget.value)}
            />
            <Table>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Thuốc</Table.Th>
                  <Table.Th>Cách dùng</Table.Th>
                  <Table.Th>Lời dặn</Table.Th>
                  <Table.Th>SL</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {meds.map((m) => (
                  <Table.Tr key={m.id}>
                    <Table.Td>
                      {m.medicationCodeableConcept?.text}
                      {m.category?.[0]?.text ? ` · ${m.category[0].text}` : ''}
                      {hasWaitingPaymentTag(m) ? ' · chờ thu' : ''}
                    </Table.Td>
                    <Table.Td>{m.dosageInstruction?.[0]?.text}</Table.Td>
                    <Table.Td>{m.note?.[0]?.text?.replace(/^Lời dặn:\s*/i, '') || '—'}</Table.Td>
                    <Table.Td>{m.dispenseRequest?.quantity?.value ?? '—'}</Table.Td>
                  </Table.Tr>
                ))}
                {meds.length === 0 && (
                  <Table.Tr>
                    <Table.Td colSpan={4}>
                      <Text c="dimmed" size="sm">
                        Chưa kê thuốc
                      </Text>
                    </Table.Td>
                  </Table.Tr>
                )}
              </Table.Tbody>
            </Table>
            {meds.length > 0 && encounterId && (
              <Button
                variant="light"
                loading={saving}
                onClick={async () => {
                  if (!site) return;
                  setSaving(true);
                  try {
                    const r = await submitDonThuocQgForEncounter(medplum, site, encounterId);
                    showNotification({
                      color: r.ok ? 'teal' : 'red',
                      title: r.remoteId || 'Đơn thuốc QG',
                      message: r.message,
                    });
                    void reloadOrders();
                  } catch (err) {
                    showNotification({ color: 'red', message: (err as Error).message });
                  } finally {
                    setSaving(false);
                  }
                }}
              >
                Gửi stub Đơn thuốc quốc gia
              </Button>
            )}
          </Stack>
        </Tabs.Panel>

        <Tabs.Panel value="lichsu" pt="md">
          <Stack gap="sm" maw={800}>
            <Text size="sm" c="dimmed">
              Lịch sử tại cơ sở (GetHistoryPatients / KB_ShowHistoryReceive)
            </Text>
            {history?.encounters?.length ? (
              history.encounters.slice(0, 8).map((e) => (
                <Text key={e.id} size="sm">
                  {(e.period?.start || '').slice(0, 10)} · {e.status} ·{' '}
                  {e.reasonCode?.[0]?.text || e.location?.[0]?.location?.display || '—'}
                  {e.id && (
                    <Button
                      size="compact-xs"
                      variant="subtle"
                      ml="xs"
                      onClick={() => navigate(`/kham/${e.id}`)}
                    >
                      Mở
                    </Button>
                  )}
                </Text>
              ))
            ) : (
              <Text c="dimmed" size="sm">
                Chưa có đợt khám trước.
              </Text>
            )}
            {history?.conditions?.length ? (
              <>
                <Divider label="Chẩn đoán cũ" labelPosition="left" />
                <Text size="sm">
                  {history.conditions
                    .slice(0, 8)
                    .map((c) => c.code?.text || c.code?.coding?.[0]?.code)
                    .filter(Boolean)
                    .join(' · ')}
                </Text>
              </>
            ) : null}
          </Stack>
        </Tabs.Panel>
      </Tabs>
    </Stack>
  );
}
