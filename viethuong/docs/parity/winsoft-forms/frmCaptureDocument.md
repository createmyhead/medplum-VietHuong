# `frmCaptureDocument` — Chụp Văn Bản Đính Kèm

- **Tiêu đề gốc trong mã:** Chụp Văn Bản Đính Kèm
- **File nguồn:** `e.Medical/winHIS.ViewPopup/frmCaptureDocument.cs` (loại `RibbonForm`)
- **Kích thước form:** 1014×595
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Chẩn đoán hình ảnh, TDCN, scan (dùng chung cho B) · Luồng A · Mục 5.5 · GĐ A2
- **Mở các form:** [`frmViewImage`](frmViewImage.md), [`frmViewImage_Edit`](frmViewImage_Edit.md)
- **Stored procedure (qua BLL/DAL):** `pro_Ins_BHYTParameters`, `pro_Ins_BanksAccountDetail`, `pro_Ins_BracketPrice`, `pro_Ins_Career`, `pro_Ins_Catalog_ExchangeRate`, `pro_Ins_Catalog_SurgicalCrew`, `pro_Ins_ClinicInformation`, `pro_Ins_Country`, `pro_Ins_DiagnosisAbbreviations`, `pro_Ins_ExportVendor`, `pro_Ins_ExportWarehousing`, `pro_Ins_Introducer`, `pro_Ins_Laboratory`, `pro_Ins_MedicinesForPatients`, `pro_Ins_MedicinesRetail`, `pro_Ins_PatientAppointment`, `pro_Ins_PatientReceiveCocumentImage`, `pro_Ins_Producer`, `pro_Ins_RepositoryCatalog`, `pro_Ins_SampleHeader`, `pro_Ins_SampleLine`, `pro_Ins_Surgeries`, `pro_Ins_SystemParameter`, `pro_Ins_TemplateDescription`, `pro_Ins_UnitOfRaw`, `pro_Ins_UnitValues`, `pro_Ins_Warehousing`

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| txtFilename | TextBox | .avi |  | 810,0 | 200×21 |
| chkImg |  | H  |  |  |  |
| btnXemhinh | BarButtonItem | Xem hình |  |  |  |
| btnEditImage | BarButtonItem | Chỉnh sửa ảnh |  |  |  |
| btnXoa | BarButtonItem | Xóa hình |  |  |  |
| btnXoaTatCa | BarButtonItem | Xóa tất cả hình |  |  |  |
| butSave | SimpleButton | Đồng Ý |  | 357,2 | 75×23 |
| butCancel | SimpleButton | Thoát |  | 433,2 | 75×23 |
| tool_mnucapture | ToolStrip | toolStrip1 |  | 0,27 | 810×25 |
| tool_Devices | ToolStripSplitButton | Devices |  |  | 79×22 |
| mnuVideoDevices | ToolStripMenuItem | Video Devices |  |  | 198×22 |
| mnuAudioDevices | ToolStripMenuItem | Audio Device |  |  | 198×22 |
| mnuVideoCompressors | ToolStripMenuItem | Video Compressors |  |  | 198×22 |
| mnuAudioCompressors | ToolStripMenuItem | Audio Compressors |  |  | 198×22 |
| menuAudioViaPci1 | ToolStripMenuItem | Audio via Pci |  |  | 198×22 |
| menuAllowSampleGrabber1 | ToolStripMenuItem | Allow SampleGrabber |  |  | 198×22 |
| menuUseVMR9 | ToolStripMenuItem | Use VMR9 |  |  | 198×22 |
| menuUseDeInterlace1 | ToolStripMenuItem | Use DeInterlace |  |  | 198×22 |
| menuAVRecFileModes | ToolStripMenuItem | File recording &mode |  |  | 198×22 |
| menuAsfFileFormat | ToolStripMenuItem | File audio/video format |  |  | 198×22 |
| tool_Option | ToolStripSplitButton | Option |  |  | 76×22 |
| mnuPreview | ToolStripMenuItem | Preview |  |  | 189×22 |
| mnuChannel | ToolStripMenuItem | TV Tuner Chennel |  |  | 189×22 |
| menuSampleGrabber | ToolStripMenuItem | Sample Gabber |  |  | 189×22 |
| mnuVideoSources | ToolStripMenuItem | Video Sources |  |  | 189×22 |
| menuVideoStandard1 | ToolStripMenuItem | Video Standard |  |  | 189×22 |
| menuVidCapSettings1 | ToolStripMenuItem | Video Capture Setting |  |  | 189×22 |
| mnuFrameSizes | ToolStripMenuItem | Video Frame Size |  |  | 168×22 |
| mnuFrameRates | ToolStripMenuItem | Video Frame Rate |  |  | 168×22 |
| menuColorSpace1 | ToolStripMenuItem | Color Space |  |  | 168×22 |
| mnuVideoCaps | ToolStripMenuItem | Video Capabilities |  |  | 168×22 |
| menuVidPrevSettings1 | ToolStripMenuItem | Video Preview Setting |  |  | 189×22 |
| menuPreviewCaps | ToolStripMenuItem | Video Capabilities |  |  | 168×22 |
| mnuAudioSources | ToolStripMenuItem | Audio Sources |  |  | 189×22 |
| mnuAudioChannels | ToolStripMenuItem | Audio Channels |  |  | 189×22 |
| mnuAudioSamplingRate | ToolStripMenuItem | Audio Sampling Rate |  |  | 189×22 |
| mnuAudioSampleSizes | ToolStripMenuItem | Audio Sample Size |  |  | 189×22 |
| mnuAudioCaps | ToolStripMenuItem | Audio Capabilities |  |  | 189×22 |
| mnuInputType | ToolStripMenuItem | TV Tuner Input Type |  |  | 189×22 |
| menuTunerModes1 | ToolStripMenuItem | TV Tuner Mode |  |  | 189×22 |
| mnuPropertyPages | ToolStripMenuItem | PropertyPages |  |  | 189×22 |
| menuVideoRenderer1 | ToolStripMenuItem | Video Renderer |  |  | 189×22 |
| menuDeInterlaceFilter1 | ToolStripMenuItem | DeInterlace Filter |  |  | 189×22 |
| tool_Records | ToolStripSplitButton | Records |  |  | 81×22 |
| butStartRecording | ToolStripMenuItem | Start |  |  | 98×22 |
| butStopRecording | ToolStripMenuItem | Stop |  |  | 98×22 |
| tool_SelectImages | ToolStripButton | Image |  |  | 60×22 |
| tool_Photo | ToolStripButton | Capture |  |  | 69×22 |
| tool_PathSaveFile | ToolStripSplitButton | Đường dẫn |  |  | 98×22 |
| toolSaveFile_SaveImage | ToolStripMenuItem | Đường dẫn lưu hình ảnh |  |  | 204×22 |
| toolSaveFile_SaveVideo | ToolStripMenuItem | Đường dẫn lưu file video |  |  | 204×22 |