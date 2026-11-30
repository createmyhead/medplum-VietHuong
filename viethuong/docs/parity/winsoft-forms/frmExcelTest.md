# `frmExcelTest` — Báo cáo & Thống kê bệnh nhân khám chữa bệnh

- **Tiêu đề gốc trong mã:** Báo cáo & Thống kê bệnh nhân khám chữa bệnh
- **File nguồn:** `e.Medical/winHIS.Statistics/frmExcelTest.cs` (loại `RibbonForm`)
- **Kích thước form:** 1007×394
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Thành phần giao diện / test (không phải chức năng) · Luồng — · Mục — · GĐ —
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_gr_RowID | RowID | `RowID` |
| col_gr_ServiceGroupCode | Mã Nhóm | `ServiceGroupCode` |
| col_gr_ServiceGroupName | Nhóm | `ServiceGroupName` |
| col_gr_ServiceModuleCode | ServiceModuleCode | `ServiceModuleCode` |
| col_gr_STT | STT | `STT` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| butPrint | SimpleButton | In |  | 139,163 | 67×26 |
| butOK | SimpleButton | Lấy số liệu |  | 59,163 | 79×26 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContainerControl1 | SplitContainerControl | splitContainerControl1 |  | 0,143 | 1007×251 |
| groupControl2 | GroupControl | Thông số báo cáo |  | 0,0 | 301×251 |
| btnPrintGrid | SimpleButton | In theo Grid |  | 207,163 | 84×26 |
| Properties |  | Lấy danh sách chỉ định từ tiếp nhận |  |  |  |
| labelControl3 | LabelControl | Nhóm dịch vụ |  | 13,97 | 64×13 |
| sheetResult | SpreadsheetControl | Kết quả thống kê |  | 197,6 | 501×241 |
| val2 |  | General |  |  |  |
| val3 |  | Number |  |  |  |
| val4 |  | Currency |  |  |  |
| val5 |  | Accounting |  |  |  |
| val6 |  | Short Date |  |  |  |
| val7 |  | Long Date |  |  |  |
| val8 |  | Time |  |  |  |
| val9 |  | Percentage |  |  |  |
| val10 |  | Fraction |  |  |  |
| val11 |  | Scientific |  |  |  |
| val12 |  | Text |  |  |  |
| val14 |  | Blue Data Bar (Gradient) |  |  |  |
| val15 |  | Green Data Bar (Gradient) |  |  |  |
| val16 |  | Red Data Bar (Gradient) |  |  |  |
| val17 |  | Orange Data Bar (Gradient) |  |  |  |
| val18 |  | Light Blue Data Bar (Gradient) |  |  |  |
| val19 |  | Purple Data Bar (Gradient) |  |  |  |
| val21 |  | Blue Data Bar (Solid) |  |  |  |
| val22 |  | Green Data Bar (Solid) |  |  |  |
| val23 |  | Red Data Bar (Solid) |  |  |  |
| val24 |  | Orange Data Bar (Solid) |  |  |  |
| val25 |  | Light Blue Data Bar (Solid) |  |  |  |
| val26 |  | Purple Data Bar (Solid) |  |  |  |
| val28 |  | Green - Yellow - Red Color Scale |  |  |  |
| val29 |  | Red - Yellow - Green Color Scale |  |  |  |
| val30 |  | Green - White - Red Color Scale |  |  |  |
| val31 |  | Red - White - Green Color Scale |  |  |  |
| val32 |  | Blue - White - Red Color Scale |  |  |  |
| val33 |  | Red - White - Blue Color Scale |  |  |  |
| val34 |  | White - Red Color Scale |  |  |  |
| val35 |  | Red - White Color Scale |  |  |  |
| val36 |  | Green - White Color Scale |  |  |  |
| val37 |  | White - Green Color Scale |  |  |  |
| val38 |  | Green - Yellow Color Scale |  |  |  |
| val39 |  | Yellow - Green Color Scale |  |  |  |
| val41 |  | 3 Arrows (Colored) |  |  |  |
| val42 |  | 3 Arrows (Gray) |  |  |  |
| val43 |  | 4 Arrows (Colored) |  |  |  |
| val44 |  | 4 Arrows (Gray) |  |  |  |
| val45 |  | 5 Arrows (Colored) |  |  |  |
| val46 |  | 5 Arrows (Gray) |  |  |  |
| val47 |  | 3 Triangles |  |  |  |
| val49 |  | 3 Traffic Lights () |  |  |  |
| val50 |  | 3 Traffic Lights (Rimmed) |  |  |  |
| val51 |  | 4 Traffic Lights |  |  |  |
| val52 |  | 3 Signs |  |  |  |
| val53 |  | Red To Black |  |  |  |
| val55 |  | 3 Symbols (Circled) |  |  |  |
| val56 |  | 3 Symbols (Uncircled) |  |  |  |
| val57 |  | 3 Flags |  |  |  |
| val59 |  | 3 Stars |  |  |  |
| val60 |  | 4 Ratings |  |  |  |
| val61 |  | 5 Ratings |  |  |  |
| val62 |  | 5 Quarters |  |  |  |
| val63 |  | 5 Boxes |  |  |  |
| val65 |  | Clustered Column |  |  |  |
| val66 |  | Stacked Column |  |  |  |
| val67 |  | 100% Stacked Column |  |  |  |
| val69 |  | 3-D Clustered Column |  |  |  |
| val70 |  | Stacked Column in 3-D |  |  |  |
| val71 |  | 100% Stacked Column in 3-D |  |  |  |
| val72 |  | 3-D Column |  |  |  |
| val74 |  | Clustered Cylinder |  |  |  |
| val75 |  | Stacked Cylinder |  |  |  |
| val76 |  | 100% Stacked Cylinder |  |  |  |
| val77 |  | 3-D Cylinder |  |  |  |
| val79 |  | Clustered Cone |  |  |  |
| val80 |  | Stacked Cone |  |  |  |
| val81 |  | 100% Stacked Cone |  |  |  |
| val82 |  | 3-D Cone |  |  |  |
| val84 |  | Clustered Pyramid |  |  |  |
| val85 |  | Stacked Pyramid |  |  |  |
| val86 |  | 100% Stacked Pyramid |  |  |  |
| val87 |  | 3-D Pyramid |  |  |  |
| val89 |  | Line |  |  |  |
| val90 |  | Stacked Line |  |  |  |
| val91 |  | 100% Stacked line |  |  |  |
| val92 |  | Line with Markers |  |  |  |
| val93 |  | Stacked Line with Markers |  |  |  |
| val94 |  | 100% Stacked Line with Markers |  |  |  |
| val96 |  | 3-D Line |  |  |  |
| val98 |  | Pie |  |  |  |
| val99 |  | Exploded Pie |  |  |  |
| val101 |  | Pie in 3-D |  |  |  |
| val102 |  | Exploded pie in 3-D |  |  |  |
| val104 |  | Doughnut |  |  |  |
| val105 |  | Exploded Doughnut |  |  |  |
| val107 |  | Clustered Bar |  |  |  |
| val108 |  | Stacked Bar |  |  |  |
| val109 |  | 100% Stacked Bar |  |  |  |
| val111 |  | Clustered Bar in 3-D |  |  |  |
| val112 |  | Stacked Bar in 3-D |  |  |  |
| val113 |  | 100% Stacked Bar in 3-D |  |  |  |
| val115 |  | Clustered Horizontal Cylinder |  |  |  |
| val116 |  | Stacked Horizontal Cylinder |  |  |  |
| val117 |  | 100% Stacked Horizontal Cylinder |  |  |  |
| val119 |  | Clustered Horizontal Cone |  |  |  |
| val120 |  | Stacked Horizontal Cone |  |  |  |
| val121 |  | 100% Stacked Horizontal Cone |  |  |  |
| val123 |  | Clustered Horizontal Pyramid |  |  |  |
| val124 |  | Stacked Horizontal Pyramid |  |  |  |
| val125 |  | 100% Stacked Horizontal Pyramid |  |  |  |
| val127 |  | Area |  |  |  |
| val128 |  | Stacked Area |  |  |  |
| val129 |  | 100% Stacked Area |  |  |  |
| val131 |  | 3-D Area |  |  |  |
| val132 |  | Stacked Area in 3-D |  |  |  |
| val133 |  | 100% Stacked Area in 3-D |  |  |  |
| val135 |  | Scatter with only Markers |  |  |  |
| val136 |  | Scatter with Smooth Lines and Markers |  |  |  |
| val137 |  | Scatter with Smooth Lines |  |  |  |
| val138 |  | Scatter with Straight Lines and Markers |  |  |  |
| val139 |  | Scatter with Straight Lines |  |  |  |
| val141 |  | Bubble |  |  |  |
| val142 |  | Bubble with a 3-D effect |  |  |  |
| val144 |  | High-Low-Close |  |  |  |
| val145 |  | Open-High-Low-Close |  |  |  |
| val146 |  | Volume-High-Low-Close |  |  |  |
| val147 |  | Volume-Open-High-Low-Close |  |  |  |
| val149 |  | Radar |  |  |  |
| val150 |  | Radar with Markers |  |  |  |
| val151 |  | Filled Radar |  |  |  |
| val153 |  | None |  |  |  |
| val154 |  | Centered Overlay Title |  |  |  |
| val155 |  | Above Chart |  |  |  |
| val157 |  | None |  |  |  |
| val158 |  | Title Below Axis |  |  |  |
| val160 |  | None |  |  |  |
| val161 |  | Rotated Title |  |  |  |
| val162 |  | Vertical Title |  |  |  |
| val163 |  | Horizontal Title |  |  |  |
| val165 |  | None |  |  |  |
| val166 |  | Show Legend at Right |  |  |  |
| val167 |  | Show Legend at Top |  |  |  |
| val168 |  | Show Legend at Left |  |  |  |
| val169 |  | Show Legend at Bottom |  |  |  |
| val170 |  | Overlay Legend at Right |  |  |  |
| val171 |  | Overlay Legend at Left |  |  |  |
| val173 |  | None |  |  |  |
| val174 |  | Show |  |  |  |
| val175 |  | Center |  |  |  |
| val176 |  | Inside End |  |  |  |
| val177 |  | Inside Base |  |  |  |
| val178 |  | Outside End |  |  |  |
| val179 |  | Best Fit |  |  |  |
| val180 |  | Left |  |  |  |
| val181 |  | Right |  |  |  |
| val182 |  | Above |  |  |  |
| val183 |  | Below |  |  |  |
| val185 |  | None |  |  |  |
| val186 |  | Show Left to Right Axis |  |  |  |
| val187 |  | Show Axis without Labeling |  |  |  |
| val188 |  | Show Right to Left Axis |  |  |  |
| val189 |  | Show Default Axis |  |  |  |
| val190 |  | Show Axis in Thousands |  |  |  |
| val191 |  | Show Axis in Millions |  |  |  |
| val192 |  | Show Axis in Billions |  |  |  |
| val193 |  | Show Axis in Log Scale |  |  |  |
| val195 |  | None |  |  |  |
| val196 |  | Show Left to Right Axis |  |  |  |
| val197 |  | Show Axis without Labeling |  |  |  |
| val198 |  | Show Right to Left Axis |  |  |  |
| val199 |  | Show Default Axis |  |  |  |
| val200 |  | Show Axis in Thousands |  |  |  |
| val201 |  | Show Axis in Millions |  |  |  |
| val202 |  | Show Axis in Billions |  |  |  |
| val203 |  | Show Axis in Log Scale |  |  |  |
| val205 |  | None |  |  |  |
| val206 |  | Major Gridlines |  |  |  |
| val207 |  | Minor Gridlines |  |  |  |
| val208 |  | Major & Minor Gridlines |  |  |  |
| val210 |  | None |  |  |  |
| val211 |  | Major Gridlines |  |  |  |
| val212 |  | Minor Gridlines |  |  |  |
| val213 |  | Major & Minor Gridlines |  |  |  |
| val215 |  | None |  |  |  |
| val216 |  | Drop Lines |  |  |  |
| val217 |  | High-Low Lines |  |  |  |
| val218 |  | Drop and High-Low Lines |  |  |  |
| val219 |  | Series Lines |  |  |  |
| val221 |  | None |  |  |  |
| val222 |  | Up/Down Bars |  |  |  |
| val224 |  | None |  |  |  |
| val225 |  | Error Bars with Standard Error |  |  |  |
| val226 |  | Error Bars with Percentage |  |  |  |
| val227 |  | Error Bars with Standard Deviation |  |  |  |