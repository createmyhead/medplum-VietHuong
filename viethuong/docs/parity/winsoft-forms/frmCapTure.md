# `frmCapTure` — Chụp Hình Ảnh

- **Tiêu đề gốc trong mã:** Chụp Hình Ảnh
- **File nguồn:** `e.Medical/winHIS.ViewPopup/frmCapTure.cs` (loại `RibbonForm`)
- **Kích thước form:** 1014×630
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Chẩn đoán hình ảnh, TDCN, scan (dùng chung cho B) · Luồng A · Mục 5.5 · GĐ A2
- **Mở các form:** [`frmViewImage`](frmViewImage.md)
- **Stored procedure (qua BLL/DAL):** —

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| txtFilename | TextBox | .avi |  | 647,6 | 363×21 |
| val2 |  | Hình  |  |  |  |
| val2 |  | Hình  |  |  |  |
| val4 |  | Hình  |  |  |  |
| butSave | SimpleButton | Đồng Ý |  | 427,5 | 84×23 |
| butCancel | SimpleButton | Thoát |  | 512,5 | 75×23 |
| tool_mnucapture | ToolStrip | toolStrip1 |  | 0,27 | 882×25 |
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
| toolStripSplitButton1 | ToolStripSplitButton | Records |  |  | 81×22 |
| butStartRecording | ToolStripMenuItem | Start |  |  | 98×22 |
| butStopRecording | ToolStripMenuItem | Stop |  |  | 98×22 |
| tool_SelectImages | ToolStripButton | Image |  |  | 60×22 |
| tool_Photo | ToolStripButton | F10 - Capture |  |  | 98×22 |