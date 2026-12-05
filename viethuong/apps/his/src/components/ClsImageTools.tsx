/**
 * Ảnh CĐHA như WinSoft (đợt 4c) — lưu Media Medplum gắn ServiceRequest/DiagnosticReport:
 *  ImageThumbnails   UscThumbnailImage — ảnh thu nhỏ, ô "In" (chkImg) chọn ảnh in kết quả, bấm xem / sửa / chi tiết
 *  CaptureModal      frmCapTure — xem trực tiếp camera / card capture, Chụp (Space), Start/Stop quay video, Đồng Ý
 *  OpenFileModal     frmPacs_OpenFileSave — chọn file hình ảnh CLS (nhiều file ảnh / video)
 *  ViewImageModal    frmViewImage — xem ảnh lớn, Lưu hình về máy tính, Xóa (khi chưa duyệt)
 *  EditImageModal    frmViewImage_Edit — chỉnh độ sáng / độ tương phản / xoay → lưu thành ảnh mới
 *  ImageDetailModal  frmHIS_XemChiTietAnh — HIS - Image Viewer: thông tin bệnh nhân + ảnh phóng to
 *  ClsImagesModal    frmDiUngThuoc ("Xem hình ảnh cận lâm sàng") — ảnh CLS của lượt khám, mở từ khám bệnh / kê toa
 */
import { Box, Button, Checkbox, Group, Modal, Slider, Stack, Text } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import type { MedplumClient } from '@medplum/core';
import type { DiagnosticReport, Media, Patient } from '@medplum/fhirtypes';
import { useMedplum } from '@medplum/react';
import React, { useEffect, useRef, useState } from 'react';

const isVideo = (m: Media): boolean => (m.content?.contentType || '').startsWith('video/');
const title = (m: Media): string => m.content?.title || `Media/${m.id}`;

/** Tải nội dung Media về Blob (cùng phiên đăng nhập — dùng cho canvas / lưu file, tránh lỗi CORS). */
export async function mediaBlob(medplum: MedplumClient, m: Media): Promise<Blob> {
  const url = m.content?.url;
  if (!url) throw new Error('Ảnh chưa có nội dung');
  return medplum.download(url);
}

export function saveBlob(name: string, blob: Blob): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/** Ảnh dataURL (để in kết quả). */
export async function mediaDataUrl(medplum: MedplumClient, m: Media): Promise<string> {
  const blob = await mediaBlob(medplum, m);
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });
}

// ---------------- UscThumbnailImage ----------------
export function ImageThumbnails(props: {
  media: Media[];
  printIds?: Set<string>;
  onTogglePrint?: (id: string, on: boolean) => void;
  onOpen?: (m: Media) => void;
  onDetail?: (m: Media) => void;
  size?: number;
}): React.JSX.Element {
  const size = props.size ?? 150;
  if (!props.media.length) return <Text size="xs" c="dimmed">Chưa có hình ảnh</Text>;
  return (
    <Box style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
      {props.media.map((m) => (
        <Box key={m.id} style={{ width: size, border: '1px solid #9db4d6', background: '#f4f7fb', padding: 2 }}>
          <Box
            style={{ width: '100%', height: size * 0.75, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', background: '#000' }}
            onClick={() => props.onOpen?.(m)}
            onDoubleClick={() => props.onDetail?.(m)}
            title={`${title(m)} — bấm: xem · bấm đúp: chi tiết`}
          >
            {isVideo(m) ? (
              <video src={m.content?.url} style={{ maxWidth: '100%', maxHeight: '100%' }} muted />
            ) : (
              <img src={m.content?.url} alt={title(m)} style={{ maxWidth: '100%', maxHeight: '100%' }} />
            )}
          </Box>
          <Group gap={4} justify="space-between" wrap="nowrap">
            {props.onTogglePrint && !isVideo(m) ? (
              <Checkbox size="xs" label="In" checked={props.printIds?.has(m.id as string) ?? false} onChange={(e) => props.onTogglePrint?.(m.id as string, e.currentTarget.checked)} />
            ) : (
              <span />
            )}
            <Text size="xs" c="dimmed" truncate maw={size - 40}>
              {isVideo(m) ? '🎬 ' : ''}
              {title(m)}
            </Text>
          </Group>
        </Box>
      ))}
    </Box>
  );
}

// ---------------- frmCapTure ----------------
export function CaptureModal(props: { opened: boolean; onClose: () => void; onAccept: (files: File[]) => Promise<void> | void }): React.JSX.Element {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | undefined>(undefined);
  const recRef = useRef<MediaRecorder | undefined>(undefined);
  const chunks = useRef<Blob[]>([]);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [deviceId, setDeviceId] = useState<string>('');
  const [shots, setShots] = useState<{ file: File; url: string }[]>([]);
  const [recording, setRecording] = useState(false);
  const [err, setErr] = useState<string>();
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!props.opened) return undefined;
    let stop = false;
    (async () => {
      try {
        setErr(undefined);
        const stream = await navigator.mediaDevices.getUserMedia({ video: deviceId ? { deviceId: { exact: deviceId } } : { width: 1280, height: 720 }, audio: false });
        if (stop) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        const all = await navigator.mediaDevices.enumerateDevices();
        setDevices(all.filter((d) => d.kind === 'videoinput'));
      } catch (e) {
        setErr(`Không mở được camera / card capture: ${(e as Error).message}`);
      }
    })();
    return () => {
      stop = true;
      recRef.current?.state === 'recording' && recRef.current.stop();
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = undefined;
    };
  }, [props.opened, deviceId]);

  const snap = async (): Promise<void> => {
    const v = videoRef.current;
    if (!v || !v.videoWidth) return;
    const c = document.createElement('canvas');
    c.width = v.videoWidth;
    c.height = v.videoHeight;
    c.getContext('2d')?.drawImage(v, 0, 0);
    const blob = await new Promise<Blob | null>((r) => c.toBlob(r, 'image/jpeg', 0.92));
    if (!blob) return;
    const file = new File([blob], `capture-${Date.now()}.jpg`, { type: 'image/jpeg' });
    setShots((s) => [...s, { file, url: URL.createObjectURL(blob) }]);
  };
  const startRec = (): void => {
    if (!streamRef.current || typeof MediaRecorder === 'undefined') {
      setErr('Trình duyệt không hỗ trợ quay video');
      return;
    }
    chunks.current = [];
    const rec = new MediaRecorder(streamRef.current, { mimeType: MediaRecorder.isTypeSupported('video/webm') ? 'video/webm' : '' });
    rec.ondataavailable = (e) => e.data.size && chunks.current.push(e.data);
    rec.onstop = () => {
      const blob = new Blob(chunks.current, { type: rec.mimeType || 'video/webm' });
      const file = new File([blob], `video-${Date.now()}.webm`, { type: blob.type });
      setShots((s) => [...s, { file, url: URL.createObjectURL(blob) }]);
      setRecording(false);
    };
    rec.start();
    recRef.current = rec;
    setRecording(true);
  };
  const stopRec = (): void => recRef.current?.stop();
  const close = (): void => {
    shots.forEach((s) => URL.revokeObjectURL(s.url));
    setShots([]);
    props.onClose();
  };
  const accept = async (): Promise<void> => {
    if (!shots.length) return close();
    setBusy(true);
    try {
      await props.onAccept(shots.map((s) => s.file));
      close();
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal opened={props.opened} onClose={close} size={1014} title="Chụp Hình Ảnh">
      <Box
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.code === 'Space') {
            e.preventDefault();
            void snap();
          }
        }}
        style={{ outline: 'none' }}
      >
        <Group align="flex-start" wrap="nowrap">
          <Box style={{ flex: 1, background: '#000', minHeight: 420, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {err ? <Text c="red.3" p="md">{err}</Text> : <video ref={videoRef} style={{ maxWidth: '100%', maxHeight: 480 }} muted playsInline />}
          </Box>
          <Stack gap={4} w={190}>
            {devices.length > 1 ? (
              <select value={deviceId} onChange={(e) => setDeviceId(e.target.value)} style={{ fontSize: 12 }}>
                <option value="">(Thiết bị mặc định)</option>
                {devices.map((d, i) => (
                  <option key={d.deviceId} value={d.deviceId}>
                    {d.label || `Camera ${i + 1}`}
                  </option>
                ))}
              </select>
            ) : null}
            <Button size="xs" onClick={() => void snap()} disabled={!!err}>
              Chụp (Space)
            </Button>
            <Group gap={4} grow>
              <Button size="xs" variant="light" color="red" onClick={startRec} disabled={recording || !!err}>
                Start
              </Button>
              <Button size="xs" variant="light" onClick={stopRec} disabled={!recording}>
                Stop
              </Button>
            </Group>
            {recording ? <Text size="xs" c="red">● Đang quay...</Text> : null}
            <Text size="xs" c="dimmed">
              {shots.length} ảnh/video chờ lưu
            </Text>
            <Button size="xs" color="teal" loading={busy} onClick={() => void accept()} disabled={recording}>
              Đồng Ý
            </Button>
            <Button size="xs" variant="default" onClick={close}>
              Thoát
            </Button>
          </Stack>
        </Group>
        <Box style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 6 }}>
          {shots.map((s, i) => (
            <Box key={s.url} style={{ position: 'relative', width: 120, height: 90, background: '#000' }}>
              {s.file.type.startsWith('video/') ? <video src={s.url} style={{ width: '100%', height: '100%' }} /> : <img src={s.url} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />}
              <button
                type="button"
                style={{ position: 'absolute', top: 0, right: 0, fontSize: 10 }}
                onClick={() => {
                  URL.revokeObjectURL(s.url);
                  setShots((x) => x.filter((_y, j) => j !== i));
                }}
              >
                ✕
              </button>
            </Box>
          ))}
        </Box>
      </Box>
    </Modal>
  );
}

// ---------------- frmPacs_OpenFileSave ----------------
export function OpenFileModal(props: { opened: boolean; onClose: () => void; onAccept: (files: File[]) => Promise<void> | void }): React.JSX.Element {
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const bad = files.filter((f) => !/^(image|video)\//.test(f.type));
  return (
    <Modal opened={props.opened} onClose={props.onClose} size={562} title="Chọn file hình ảnh">
      <Stack gap={6}>
        <Group gap={6}>
          <Text size="sm">Đường dẫn file :</Text>
          <input type="file" multiple accept="image/*,video/*" onChange={(e) => setFiles(Array.from(e.target.files || []))} />
        </Group>
        <Box style={{ minHeight: 120, maxHeight: 180, overflow: 'auto', border: '1px solid #9db4d6', padding: 4, fontSize: 12 }}>
          {files.map((f) => (
            <div key={f.name} style={{ color: bad.includes(f) ? '#c00' : undefined }}>
              {f.name} · {Math.round(f.size / 1024)} KB{bad.includes(f) ? ' — không phải file hình ảnh/video' : ''}
            </div>
          ))}
        </Box>
        <Group justify="flex-end">
          <Button
            size="xs"
            loading={busy}
            disabled={!files.length || !!bad.length}
            onClick={async () => {
              setBusy(true);
              try {
                await props.onAccept(files);
                setFiles([]);
                props.onClose();
              } finally {
                setBusy(false);
              }
            }}
          >
            Đồng ý
          </Button>
          <Button size="xs" variant="default" onClick={props.onClose}>
            Thoát
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}

// ---------------- frmViewImage ----------------
export function ViewImageModal(props: {
  media: Media[];
  current?: Media;
  onClose: () => void;
  onNavigate: (m: Media) => void;
  onDelete?: (m: Media) => Promise<void>;
  onEdit?: (m: Media) => void;
}): React.JSX.Element {
  const medplum = useMedplum();
  const m = props.current;
  const idx = m ? props.media.findIndex((x) => x.id === m.id) : -1;
  const go = (d: number): void => {
    const n = props.media[idx + d];
    if (n) props.onNavigate(n);
  };
  return (
    <Modal opened={!!m} onClose={props.onClose} size={692} title={`Hình Ảnh ${idx + 1}/${props.media.length}`}>
      {m ? (
        <Stack gap={6}>
          <Box style={{ background: '#000', height: 460, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {isVideo(m) ? <video src={m.content?.url} controls style={{ maxWidth: '100%', maxHeight: '100%' }} /> : <img src={m.content?.url} alt={title(m)} style={{ maxWidth: '100%', maxHeight: '100%' }} />}
          </Box>
          <Group justify="space-between">
            <Group gap={4}>
              <Button size="xs" variant="default" disabled={idx <= 0} onClick={() => go(-1)}>
                ◀
              </Button>
              <Button size="xs" variant="default" disabled={idx >= props.media.length - 1} onClick={() => go(1)}>
                ▶
              </Button>
            </Group>
            <Group gap={4}>
              <Button
                size="xs"
                onClick={() =>
                  mediaBlob(medplum, m)
                    .then((b) => saveBlob(title(m), b))
                    .catch((e: Error) => showNotification({ color: 'red', message: e.message }))
                }
              >
                Lưu hình về máy tính
              </Button>
              {props.onEdit && !isVideo(m) ? (
                <Button size="xs" variant="light" onClick={() => props.onEdit?.(m)}>
                  Chỉnh sửa ảnh
                </Button>
              ) : null}
              {props.onDelete ? (
                <Button
                  size="xs"
                  color="red"
                  variant="light"
                  onClick={async () => {
                    if (!window.confirm('Xóa hình ảnh này khỏi kết quả?')) return;
                    await props.onDelete?.(m);
                  }}
                >
                  Xóa
                </Button>
              ) : null}
            </Group>
          </Group>
        </Stack>
      ) : null}
    </Modal>
  );
}

// ---------------- frmViewImage_Edit ----------------
export function EditImageModal(props: { media?: Media; onClose: () => void; onSave: (file: File) => Promise<void> }): React.JSX.Element {
  const medplum = useMedplum();
  const [src, setSrc] = useState<string>();
  const [bright, setBright] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [rotate, setRotate] = useState(0);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    setBright(100);
    setContrast(100);
    setRotate(0);
    setSrc(undefined);
    if (!props.media) return undefined;
    let url: string | undefined;
    mediaBlob(medplum, props.media)
      .then((b) => {
        url = URL.createObjectURL(b);
        setSrc(url);
      })
      .catch((e: Error) => showNotification({ color: 'red', message: e.message }));
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [medplum, props.media]);
  const filter = `brightness(${bright}%) contrast(${contrast}%)`;
  const save = async (): Promise<void> => {
    if (!src) return;
    setBusy(true);
    try {
      const img = new Image();
      img.src = src;
      await img.decode();
      const c = document.createElement('canvas');
      const swap = rotate % 180 !== 0;
      c.width = swap ? img.naturalHeight : img.naturalWidth;
      c.height = swap ? img.naturalWidth : img.naturalHeight;
      const ctx = c.getContext('2d');
      if (!ctx) throw new Error('Canvas không khả dụng');
      ctx.filter = filter;
      ctx.translate(c.width / 2, c.height / 2);
      ctx.rotate((rotate * Math.PI) / 180);
      ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
      const blob = await new Promise<Blob | null>((r) => c.toBlob(r, 'image/jpeg', 0.92));
      if (!blob) throw new Error('Không tạo được ảnh');
      const base = (props.media?.content?.title || 'anh').replace(/\.[a-z0-9]+$/i, '');
      await props.onSave(new File([blob], `${base}-sua.jpg`, { type: 'image/jpeg' }));
      props.onClose();
    } catch (e) {
      showNotification({ color: 'red', message: (e as Error).message });
    } finally {
      setBusy(false);
    }
  };
  return (
    <Modal opened={!!props.media} onClose={props.onClose} size={1014} title="Chỉnh Sửa Ảnh">
      <Group align="flex-start" wrap="nowrap">
        <Box style={{ flex: 1, background: '#000', height: 540, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
          {src ? <img src={src} alt="" style={{ maxWidth: '100%', maxHeight: '100%', filter, transform: `rotate(${rotate}deg)` }} /> : <Text c="gray.4">Đang tải ảnh...</Text>}
        </Box>
        <Stack w={220} gap={8}>
          <Text size="sm">Độ sáng : {bright}%</Text>
          <Slider min={20} max={250} value={bright} onChange={setBright} />
          <Text size="sm">Độ tương phản : {contrast}%</Text>
          <Slider min={20} max={250} value={contrast} onChange={setContrast} />
          <Group gap={4} grow>
            <Button size="xs" variant="default" onClick={() => setRotate((r) => (r + 270) % 360)}>
              ⟲ Xoay trái
            </Button>
            <Button size="xs" variant="default" onClick={() => setRotate((r) => (r + 90) % 360)}>
              Xoay phải ⟳
            </Button>
          </Group>
          <Button size="xs" variant="default" onClick={() => (setBright(100), setContrast(100), setRotate(0))}>
            Mặc định
          </Button>
          <Button size="xs" color="teal" loading={busy} disabled={!src} onClick={() => void save()}>
            Lưu ảnh mới
          </Button>
          <Button size="xs" variant="default" onClick={props.onClose}>
            Thoát
          </Button>
        </Stack>
      </Group>
    </Modal>
  );
}

// ---------------- frmHIS_XemChiTietAnh ----------------
export function ImageDetailModal(props: { media?: Media; patient?: Patient; service?: string; conclusion?: string; onClose: () => void }): React.JSX.Element {
  const [zoom, setZoom] = useState(1);
  const p = props.patient;
  const m = props.media;
  return (
    <Modal opened={!!m} onClose={() => (setZoom(1), props.onClose())} size={829} title="Thông tin chi tiết của bệnh nhân">
      {m ? (
        <Stack gap={4}>
          <Text size="xs">
            <b>{p?.name?.[0]?.text || [p?.name?.[0]?.family, ...(p?.name?.[0]?.given || [])].filter(Boolean).join(' ') || ''}</b>
            {p?.birthDate ? ` · NS ${p.birthDate.split('-').reverse().join('/')}` : ''}
            {p?.gender ? ` · ${p.gender === 'male' ? 'Nam' : p.gender === 'female' ? 'Nữ' : ''}` : ''}
            {props.service ? ` · ${props.service}` : ''} · {title(m)}
            {m.createdDateTime || m.meta?.lastUpdated ? ` · ${new Date(m.createdDateTime || (m.meta?.lastUpdated as string)).toLocaleString('vi-VN')}` : ''}
          </Text>
          <Box style={{ background: '#000', height: 400, overflow: 'auto', display: 'flex', alignItems: zoom > 1 ? 'flex-start' : 'center', justifyContent: zoom > 1 ? 'flex-start' : 'center' }}>
            {isVideo(m) ? (
              <video src={m.content?.url} controls style={{ maxWidth: '100%', maxHeight: '100%' }} />
            ) : (
              <img src={m.content?.url} alt="" style={zoom > 1 ? { width: `${zoom * 100}%` } : { maxWidth: '100%', maxHeight: '100%' }} />
            )}
          </Box>
          {props.conclusion ? (
            <Text size="xs" style={{ whiteSpace: 'pre-wrap' }}>
              <b>Kết luận:</b> {props.conclusion}
            </Text>
          ) : null}
          <Group justify="space-between">
            <Group gap={4}>
              <Button size="xs" variant="default" onClick={() => setZoom((z) => Math.max(1, z - 0.5))}>
                −
              </Button>
              <Text size="xs">{Math.round(zoom * 100)}%</Text>
              <Button size="xs" variant="default" onClick={() => setZoom((z) => Math.min(5, z + 0.5))}>
                +
              </Button>
            </Group>
            <Button size="xs" variant="default" onClick={() => (setZoom(1), props.onClose())}>
              Thoát
            </Button>
          </Group>
        </Stack>
      ) : null}
    </Modal>
  );
}

// ---------------- frmDiUngThuoc: Xem hình ảnh cận lâm sàng ----------------
export function ClsImagesModal(props: { encounterId?: string; patient?: Patient; opened: boolean; onClose: () => void }): React.JSX.Element {
  const medplum = useMedplum();
  const [reports, setReports] = useState<{ report: DiagnosticReport; media: Media[] }[]>([]);
  const [loading, setLoading] = useState(false);
  const [view, setView] = useState<{ m: Media; list: Media[]; report: DiagnosticReport }>();
  useEffect(() => {
    if (!props.opened || !props.encounterId) return;
    setLoading(true);
    (async () => {
      const [rps, meds] = await Promise.all([
        medplum.searchResources('DiagnosticReport', { encounter: `Encounter/${props.encounterId}`, _count: 100 }),
        medplum.searchResources('Media', { encounter: `Encounter/${props.encounterId}`, _count: 200 }),
      ]);
      const byId = new Map(meds.map((m) => [`Media/${m.id}`, m]));
      const out: { report: DiagnosticReport; media: Media[] }[] = rps
        .map((r) => ({ report: r, media: (r.media || []).map((x) => byId.get(x.link?.reference || '')).filter((x): x is NonNullable<typeof x> => !!x) as Media[] }))
        .filter((r) => r.media.length);
      const used = new Set(out.flatMap((r) => r.media.map((m) => m.id)));
      const loose = meds.filter((m) => !used.has(m.id));
      if (loose.length) out.push({ report: { resourceType: 'DiagnosticReport', status: 'preliminary', code: { text: 'Ảnh chưa có kết quả' } }, media: loose });
      setReports(out);
    })()
      .catch((e: Error) => showNotification({ color: 'red', message: e.message }))
      .finally(() => setLoading(false));
  }, [medplum, props.opened, props.encounterId]);
  return (
    <Modal opened={props.opened} onClose={props.onClose} size={1000} title="Xem hình ảnh cận lâm sàng">
      {loading ? <Text size="sm">Đang tải...</Text> : null}
      {!loading && !reports.length ? <Text size="sm" c="dimmed">Lượt khám chưa có hình ảnh CLS</Text> : null}
      <Stack gap={8}>
        {reports.map((r, i) => (
          <Box key={r.report.id || i}>
            <Text size="sm" fw={700} c="#15428b">
              {r.report.code?.text || r.report.code?.coding?.[0]?.display || 'CĐHA'}
              {r.report.status === 'final' ? ' · đã duyệt' : ''}
            </Text>
            {r.report.conclusion ? (
              <Text size="xs" mb={2} style={{ whiteSpace: 'pre-wrap' }}>
                {r.report.conclusion}
              </Text>
            ) : null}
            <ImageThumbnails media={r.media} size={130} onOpen={(m) => setView({ m, list: r.media, report: r.report })} />
          </Box>
        ))}
      </Stack>
      <ImageDetailModal media={view?.m} patient={props.patient} service={view?.report.code?.text} conclusion={view?.report.conclusion} onClose={() => setView(undefined)} />
    </Modal>
  );
}
