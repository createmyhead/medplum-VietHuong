/**
 * Nhóm ribbon như e.Medical (frmStartupMedical_CongTy: RibbonPage → RibbonPageGroup → nút / menu con).
 * Sinh từ mã giao diện WinSoft (chỉ tên nút, không dữ liệu). code = tên nút = MenuSecurity.MenuCode (phân quyền từng nút).
 * path trống = chức năng WinSoft chưa có trên HIS (hiện mờ). Nhóm "HIS bổ sung" = trang HIS không có nút WinSoft tương ứng.
 */
export type RibbonItem = { code: string; label: string; path?: string; sep?: boolean; items?: RibbonItem[] };
export type RibbonGroup = { label: string; his?: boolean; items: RibbonItem[] };

export const WINSOFT_RIBBON_GROUPS: Record<string, RibbonGroup[]> = {
  "tiep-nhan": [
    {
      "label": "Tiếp nhận - Nhận bệnh",
      "items": [
        {
          "code": "barItem_TiepNhan_NhanBenh",
          "label": "Nhận bệnh",
          "path": "/tiep-don"
        },
        {
          "code": "barItem_TiepNhan_ThongKeNhanh",
          "label": "Thống kê ca tiếp nhận KCB",
          "sep": true,
          "path": "/bao-cao/luot-kham"
        },
        {
          "code": "barSubItem_HenKB",
          "label": "Hẹn Khám Bệnh",
          "sep": true,
          "items": [
            {
              "code": "barItem_Hen_QLyLichHen",
              "label": "Quản Lý Lịch Hẹn",
              "path": "/lich-hen"
            }
          ]
        }
      ]
    },
    {
      "label": "HIS bổ sung",
      "his": true,
      "items": [
        {
          "code": "",
          "label": "Chức năng khác",
          "items": [
            {
              "code": "",
              "label": "Nhật ký quét QR CCCD / BHYT",
              "path": "/tiep-don/nhat-ky-qr"
            },
            {
              "code": "",
              "label": "Kiểm tra thông tuyến BHYT",
              "path": "/tiep-don/thong-tuyen"
            },
            {
              "code": "",
              "label": "Màn hình STT LCD 2 dãy số",
              "path": "/lcd/2-day-so"
            },
            {
              "code": "",
              "label": "Thiết lập LCD 2 dãy số",
              "path": "/lcd/2-day-so?setup=1"
            }
          ]
        }
      ]
    }
  ],
  "kham-benh": [
    {
      "label": "Khám bệnh - Nghiệp vụ",
      "items": [
        {
          "code": "barItem_KB_HoSoKhamBenh",
          "label": "Kh.Bệnh - P.Khám",
          "path": "/hang-doi"
        },
        {
          "code": "barItem_KB_LuuBenh",
          "label": "Lưu Bệnh (Cấp cứu)",
          "sep": true
        },
        {
          "code": "barItem_KB_TruyenDich",
          "label": "Truyền Dịch",
          "sep": true
        },
        {
          "code": "barItem_KB_InDSHoSoNgoaiTru",
          "label": "Hồ Sơ Bệnh Án Ngoại Trú",
          "sep": true,
          "path": "/bao-cao/kb/ho-so-ngoai-tru"
        },
        {
          "code": "barItem_KB_XuatThuocTuTruc",
          "label": "Xuất thuốc tủ Trực & Vật Tư",
          "sep": true,
          "path": "/tu-truc?kho=tutruc-kham&nguon=kham"
        },
        {
          "code": "barItem_KB_KSK_TienSuBenh",
          "label": "Nhập Tiền Sử Bệnh - DHST KSK",
          "sep": true,
          "path": "/ksk/ket-qua"
        }
      ]
    },
    {
      "label": "Khám bệnh - Danh mục",
      "items": [
        {
          "code": "subItem_QLKhamBenh",
          "label": "Danh mục",
          "items": [
            {
              "code": "barItem_ICD10",
              "label": "Chẩn đoán bệnh chính ICD-10",
              "path": "/danh-muc?kind=icd"
            },
            {
              "code": "barItem_TrieuChungBenh",
              "label": "Triệu chứng bệnh",
              "path": "/danh-muc?kind=trieu-chung"
            },
            {
              "code": "barItem_LoiDan",
              "label": "Lời dặn",
              "path": "/danh-muc?kind=loi-dan"
            }
          ]
        }
      ]
    },
    {
      "label": "HIS bổ sung",
      "his": true,
      "items": [
        {
          "code": "",
          "label": "Chức năng khác",
          "items": [
            {
              "code": "",
              "label": "Cấp STT kết luận",
              "path": "/kham/stt-ket-luan"
            },
            {
              "code": "",
              "label": "Theo dõi sinh tồn",
              "path": "/kham/sinh-ton"
            },
            {
              "code": "",
              "label": "DHST mặc định",
              "path": "/thiet-lap/dhst"
            }
          ]
        }
      ]
    }
  ],
  "vien-phi": [
    {
      "label": "VP - Phiếu thu",
      "items": [
        {
          "code": "barItem_VP_PhieuThu",
          "label": "Phiếu thu tiền",
          "path": "/thu-ngan"
        },
        {
          "code": "barItem_VP_PhieuThuTamUng",
          "label": "Phiếu thu tạm ứng",
          "sep": true
        },
        {
          "code": "barItem_VP_XuatHDDT",
          "label": "Xuất HĐĐT",
          "sep": true,
          "path": "/vien-phi/hoa-don"
        },
        {
          "code": "barItem_NhanTraBHYT",
          "label": "Nhận trả thẻ BHYT",
          "sep": true,
          "path": "/tiep-don/giu-the"
        }
      ]
    },
    {
      "label": "VP - Danh mục",
      "items": [
        {
          "code": "subItem_QLVienPhi",
          "label": "Danh mục",
          "items": [
            {
              "code": "barItem_NhomVP_HT",
              "label": "Nhóm viện phí hệ thống"
            },
            {
              "code": "barItemVP_NhomCKBYT",
              "label": "Khai báo nhóm chuyên khoa BYT"
            },
            {
              "code": "barItem_NhomVP",
              "label": "Khai báo nhóm viện phí (PK)"
            },
            {
              "code": "barItem_LoaiVP",
              "label": "Khai báo loại viện phí",
              "path": "/dmc"
            },
            {
              "code": "barItemVP_NhomInDVKT",
              "label": "Khai báo nhóm in",
              "sep": true
            },
            {
              "code": "barItem_DMLoaiVP",
              "label": "Khai báo dịch vụ kỹ thuật"
            },
            {
              "code": "barItem_Khaibaogia",
              "label": "Khai báo giá dịch vụ kỹ thuật"
            },
            {
              "code": "barItem_GoiVP",
              "label": "Khai báo gói dịch vụ kỹ thuật",
              "path": "/vien-phi/goi"
            },
            {
              "code": "barItem_MenuUnitOfService",
              "label": "Đơn vị tính"
            },
            {
              "code": "barItemVP_KhaiBaoQSo",
              "label": "Khai báo quyển sổ",
              "path": "/vien-phi/quyen-so"
            },
            {
              "code": "barItemVP_GioiHanTGChiDinh",
              "label": "Khai báo giới hạn thời gian chỉ định DVKT"
            },
            {
              "code": "barItemVP_GioiHanDVKTChiDinhCung",
              "label": "Khai báo DVKT không cho phép chỉ định đồng thời"
            },
            {
              "code": "barItemVP_CanhBaoGhiChuDV",
              "label": "Khai báo dịch vụ cảnh báo viết ghi chú trong chỉ định"
            },
            {
              "code": "barItemVP_KhaiBaoDVKTBatBuocCoKQ",
              "label": "Khai báo DVKT bắt buộc có kết quả khi KQ điều trị Tử Vong"
            },
            {
              "code": "barItemVP_MapDanhMucMayCLS",
              "label": "Map danh mục DVKT với máy thực hiện cận lâm sàng"
            },
            {
              "code": "barItemVP_KhaiBaoDVKT_PTTTXML5",
              "label": "Khai báo DVKT thực hiện phẫu thuật xuất XML5"
            },
            {
              "code": "barItemVP_ThoiGianThucHienDVKT",
              "label": "Khai báo thời gian thực hiện DVKT (PHCN, YHCT, CLS)"
            },
            {
              "code": "barItemVP_KhaiBaoMaChiSo_CLS",
              "label": "Khai báo mã chỉ số CLS theo QĐ 7603/QĐ-BYT",
              "path": "/dmc/cls-ma-chi-so"
            }
          ]
        }
      ]
    },
    {
      "label": "HIS bổ sung",
      "his": true,
      "items": [
        {
          "code": "",
          "label": "Chức năng khác",
          "items": [
            {
              "code": "",
              "label": "Danh sách phiếu thu (hủy / xuất HĐ)",
              "path": "/vien-phi/phieu-thu"
            },
            {
              "code": "",
              "label": "Sổ thu tổng hợp",
              "path": "/vien-phi/so-thu"
            },
            {
              "code": "",
              "label": "Doanh thu theo dịch vụ",
              "path": "/bao-cao/kb/doanh-thu-dv"
            },
            {
              "code": "",
              "label": "Doanh số bác sĩ (khám + chỉ định)",
              "path": "/bao-cao/kb/bs-chi-dinh"
            },
            {
              "code": "",
              "label": "Khai báo ghi chú DVKT",
              "path": "/vien-phi/ghi-chu-dvkt"
            },
            {
              "code": "",
              "label": "Xóa DVKT qua ngày chưa thực hiện",
              "path": "/vien-phi/dv-qua-ngay"
            },
            {
              "code": "",
              "label": "Khai báo DVKT - giá viện phí",
              "path": "/danh-muc/bhyt"
            },
            {
              "code": "",
              "label": "Doanh thu gói dịch vụ",
              "path": "/bao-cao/kb/doanh-thu-goi"
            },
            {
              "code": "",
              "label": "Chiết khấu BS thực hiện",
              "path": "/bao-cao/chiet-khau/thuc-hien"
            },
            {
              "code": "",
              "label": "Chiết khấu BS chỉ định",
              "path": "/bao-cao/chiet-khau/chi-dinh"
            },
            {
              "code": "",
              "label": "Chiết khấu người giới thiệu",
              "path": "/bao-cao/chiet-khau/gioi-thieu"
            },
            {
              "code": "",
              "label": "Tỷ lệ chiết khấu",
              "path": "/dmc/ck-ty-le"
            },
            {
              "code": "",
              "label": "DS nhận GiftCode (Card)",
              "path": "/uu-dai/gift-code"
            },
            {
              "code": "",
              "label": "Bảng kê CP DV - thuốc + VTYT mẫu kế toán",
              "path": "/bao-cao/kb/bang-ke-ke-toan"
            },
            {
              "code": "",
              "label": "Báo cáo thu",
              "path": "/bao-cao"
            },
            {
              "code": "",
              "label": "Báo cáo viện phí (WinSoft)",
              "path": "/vien-phi/bao-cao-winsoft"
            }
          ]
        }
      ]
    }
  ],
  "pt-tt": [
    {
      "label": "PTTT  - Thực hiện",
      "items": [
        {
          "code": "barItem_PTTT_ThuThuat",
          "label": "T.Thuật - P.Thuật",
          "path": "/pt-tt"
        }
      ]
    },
    {
      "label": "PTTT - Danh mục",
      "items": [
        {
          "code": "barSubMenu_PTTT",
          "label": "Danh mục",
          "items": [
            {
              "code": "barItemPTTT_TuongTrinh",
              "label": "Khai báo tường trình PT-TT"
            },
            {
              "code": "barSub_EkipPTTT",
              "label": "Khai báo Ekip PT-TT"
            }
          ]
        }
      ]
    },
    {
      "label": "HIS bổ sung",
      "his": true,
      "items": [
        {
          "code": "",
          "label": "Chức năng khác",
          "items": [
            {
              "code": "",
              "label": "Danh mục",
              "path": "/pt-tt/danh-muc"
            },
            {
              "code": "",
              "label": "Sổ PTTT / cam đoan",
              "path": "/bao-cao/kb/so-pttt"
            }
          ]
        }
      ]
    }
  ],
  "can-lam-sang": [
    {
      "label": "CDHA - Thực hiện",
      "items": [
        {
          "code": "barItem_CDHA_SieuAm",
          "label": "Siêu âm",
          "path": "/cls/sieu-am"
        },
        {
          "code": "barItem_CDHA_NoiSoi",
          "label": "Nội soi",
          "sep": true,
          "path": "/cls/noi-soi"
        },
        {
          "code": "barItem_CDHA_XQuang",
          "label": "X-Quang",
          "sep": true,
          "path": "/cls/x-quang"
        },
        {
          "code": "barItem_Scanner",
          "label": "CT Scanner",
          "sep": true,
          "path": "/cls/doc-kq/ct"
        },
        {
          "code": "barItem_CDHA_MRI",
          "label": "MRI",
          "sep": true,
          "path": "/cls/doc-kq/mri"
        },
        {
          "code": "barItem_CDHA_DienTim",
          "label": "Điện Tim - TDCN",
          "sep": true,
          "path": "/cls/dien-tim"
        },
        {
          "code": "barItem_CDHA_DoMatDoXuong",
          "label": "Đo mật độ xương",
          "sep": true,
          "path": "/cls/mat-do-xuong"
        }
      ]
    },
    {
      "label": "CDHA - Danh mục",
      "items": [
        {
          "code": "subItem_QLCDHA",
          "label": "Danh mục",
          "items": [
            {
              "code": "barItem_MauMoTa",
              "label": "Mẫu mô tả kết quả"
            },
            {
              "code": "barItemPacs_KhaiBaoSoLuongFilm",
              "label": "Khai báo số lượng film chụp X-Quang",
              "path": "/cls/x-quang"
            },
            {
              "code": "barItem_CLS_XuatVTTH",
              "label": "Xuất VTTH",
              "path": "/xn/vtth"
            }
          ]
        }
      ]
    },
    {
      "label": "HIS bổ sung",
      "his": true,
      "items": [
        {
          "code": "",
          "label": "Chức năng khác",
          "items": [
            {
              "code": "",
              "label": "Danh mục",
              "path": "/cls/danh-muc"
            },
            {
              "code": "",
              "label": "Xuất VTTH CLS (tủ trực)",
              "path": "/tu-truc?kho=tutruc-cls&nguon=cls"
            },
            {
              "code": "",
              "label": "Đo mật độ xương (đọc KQ)",
              "path": "/cls/doc-kq/dmdx"
            },
            {
              "code": "",
              "label": "Đọc KQ siêu âm",
              "path": "/cls/doc-kq/sieu-am"
            },
            {
              "code": "",
              "label": "Đọc KQ X-Quang",
              "path": "/cls/doc-kq/x-quang"
            },
            {
              "code": "",
              "label": "Worklist CĐHA",
              "path": "/cls"
            }
          ]
        }
      ]
    }
  ],
  "xet-nghiem": [
    {
      "label": "XN - Kết quả xét nghiệm",
      "items": [
        {
          "code": "barItem_XN_LayMau",
          "label": "Lấy mẫu xét nghiệm",
          "path": "/xn"
        },
        {
          "code": "barItem_XN_KetQua",
          "label": "Trả kết quả xét nghiệm",
          "sep": true,
          "path": "/xn"
        },
        {
          "code": "barItem_XN_LayMau_KetQua",
          "label": "Lấy mẫu - Trả kết quả XN",
          "sep": true,
          "path": "/xn"
        },
        {
          "code": "barItem_XN_XNDSGuiMau",
          "label": "Lập danh sách gửi mẫu xét nghiệm",
          "sep": true
        },
        {
          "code": "barItem_XN_DSLayMau_KQ",
          "label": "Danh sách lấy mẫu - kết quả",
          "sep": true,
          "path": "/xn/danh-sach"
        },
        {
          "code": "barItem_XNDuyetVTTH",
          "label": "Xuất VTTH xét nghiệm",
          "sep": true,
          "path": "/xn/vtth"
        }
      ]
    },
    {
      "label": "XN - Danh mục",
      "items": [
        {
          "code": "subItem_QLXN",
          "label": "Danh mục",
          "items": [
            {
              "code": "barItem_NhapKQXN",
              "label": "Khai báo kết quả xét nghiệm"
            },
            {
              "code": "barItem_ThongSoXN",
              "label": "Khai báo thông số xét nghiệm"
            },
            {
              "code": "barItem_DonViDo",
              "label": "Khai báo đơn vị đo thông số"
            },
            {
              "code": "barItem_MapTypeResult",
              "label": "Khai báo hình thức mô tả xét nghiệm"
            },
            {
              "code": "barItem_XN_DM_DMNhomXN",
              "label": "DM - Nhóm Xét Nghiệm",
              "sep": true
            },
            {
              "code": "barItem_XN_DM_DMLoaiXN",
              "label": "DM - Loại Xét Nghiệm"
            },
            {
              "code": "barItem_BoXN",
              "label": "Khai báo bộ thông số XN theo dịch vụ",
              "sep": true
            },
            {
              "code": "barItem_DinhMucHoaChat",
              "label": "Định mức hóa chất thực hiện DVKT",
              "sep": true
            },
            {
              "code": "barItem_CategoryAttach",
              "label": "Mẫu KQ đính kèm/ Tên ống mẫu theo loại XN"
            },
            {
              "code": "barItem_DMOngChuaMau",
              "label": "Khai báo ống đựng mẫu XN"
            },
            {
              "code": "barItem_DMMapSample_DV",
              "label": "Khai báo ống đựng mẫu theo dịch vụ xét nghiệm"
            },
            {
              "code": "barItem_DMDCXN_QD6061",
              "label": "DM dùng chung Xét Nghiệm - QĐ_6061",
              "sep": true
            },
            {
              "code": "barButtonItem1",
              "label": "DM nhóm xét nghiệm - QĐ_6061"
            }
          ]
        },
        {
          "code": "subItem_XN_BaoCao",
          "label": "Báo cáo XN",
          "sep": true,
          "items": [
            {
              "code": "barItem_bcxn_TKeTaiChinh",
              "label": "Thống kê doanh thu xét nhiệm",
              "path": "/bao-cao/kb/xn-doanh-thu"
            },
            {
              "code": "barItem_TKGuiMauXetNghiem",
              "label": "Thống kê gửi mẫu xét nghiệm",
              "path": "/bao-cao/kb/gui-mau-xn"
            }
          ]
        }
      ]
    },
    {
      "label": "HIS bổ sung",
      "his": true,
      "items": [
        {
          "code": "",
          "label": "Chức năng khác",
          "items": [
            {
              "code": "",
              "label": "Xuất hóa chất / VTTH (tủ XN)",
              "path": "/tu-truc?kho=tutruc-xn&nguon=xn"
            },
            {
              "code": "",
              "label": "Danh mục",
              "path": "/xn/danh-muc"
            },
            {
              "code": "",
              "label": "Connect máy",
              "path": "/cls/connect"
            }
          ]
        }
      ]
    }
  ],
  "tiem-chung": [
    {
      "label": "Tiêm chủng - Thực hiện",
      "items": [
        {
          "code": "barItem_TC_TiemChung",
          "label": "Tiêm chủng",
          "path": "/tiem-chung"
        },
        {
          "code": "barItem_TC_LichTC",
          "label": "Khai báo lịch tiêm chủng",
          "sep": true,
          "path": "/dmc/lich-tiem"
        },
        {
          "code": "barItemKB_TimVaccin",
          "label": "Báo cáo tiêm Vaccin",
          "sep": true,
          "path": "/bao-cao/kb/tiem-vaccin"
        }
      ]
    },
    {
      "label": "HIS bổ sung",
      "his": true,
      "items": [
        {
          "code": "",
          "label": "Chức năng khác",
          "items": [
            {
              "code": "",
              "label": "Danh mục",
              "path": "/tiem-chung/danh-muc"
            },
            {
              "code": "",
              "label": "Thực hiện tiêm / duyệt cấp vaccine",
              "path": "/tiem-chung/thuc-hien"
            },
            {
              "code": "",
              "label": "DS hẹn tiêm chủng",
              "path": "/bao-cao/kb/hen-tiem-chung"
            },
            {
              "code": "",
              "label": "Tổng hợp tiêm chủng (BM04 YTTN)",
              "path": "/bao-cao/kb/tiem-chung"
            }
          ]
        }
      ]
    }
  ],
  "yhct-vltl": [
    {
      "label": "VLTL - Y học cổ truyền",
      "items": [
        {
          "code": "barItem_YHCT",
          "label": "Châm Cứu YHCT",
          "path": "/yhct-vltl/thuc-hien"
        },
        {
          "code": "barItem_VLTL",
          "label": "Tập Vật Lý Trị Liệu",
          "sep": true,
          "path": "/yhct-vltl/thuc-hien"
        }
      ]
    },
    {
      "label": "VLTL - Danh mục",
      "items": [
        {
          "code": "barSubMenu_DMVLTL",
          "label": "Danh mục",
          "items": [
            {
              "code": "barItem_VLTL_VungDieuTri_ViTri",
              "label": "VLTL - Vùng điều trị - Vị Trí"
            },
            {
              "code": "barItem_VLTL_VungDieuTri_Ben",
              "label": "VLTL - Vùng điều trị - Bên"
            },
            {
              "code": "barItem_VLTL_CuongDo",
              "label": "VLTL - Danh mục đơn vị đo"
            },
            {
              "code": "barItem_VLTL_ThongSoKT",
              "label": "VLTL - DM Thông Số Kỹ Thuật"
            },
            {
              "code": "barItem_YHCT_DM_VungCoThe",
              "label": "YHCT - Danh mục vùng cơ thể",
              "sep": true
            },
            {
              "code": "barItem_YHCT_DMHuyet",
              "label": "YHCT - Danh mục huyệt cơ thể"
            },
            {
              "code": "barItem_YHCT_MapDVKT_PhatDoHuyet",
              "label": "YHCT - Map DVKT & phát đồ huyệt"
            },
            {
              "code": "barItem_YHCT_KhaiMau_DBThucHien",
              "label": "Khai báo mẫu theo dõi DB tập"
            }
          ]
        }
      ]
    },
    {
      "label": "HIS bổ sung",
      "his": true,
      "items": [
        {
          "code": "",
          "label": "Chức năng khác",
          "items": [
            {
              "code": "",
              "label": "YHCT - VLTL",
              "path": "/yhct-vltl"
            },
            {
              "code": "",
              "label": "Thực hiện YHCT",
              "path": "/yhct-vltl/thuc-hien?loai=yhct"
            },
            {
              "code": "",
              "label": "Thực hiện VLTL-PHCN",
              "path": "/yhct-vltl/thuc-hien?loai=vltl"
            },
            {
              "code": "",
              "label": "PTTT YHCT",
              "path": "/yhct-vltl/pttt?loai=yhct"
            },
            {
              "code": "",
              "label": "PTTT VLTL",
              "path": "/yhct-vltl/pttt?loai=vltl"
            },
            {
              "code": "",
              "label": "DS BN đã thực hiện",
              "path": "/bao-cao/kb/yhct-vltl-ds"
            },
            {
              "code": "",
              "label": "Danh mục",
              "path": "/yhct-vltl/danh-muc"
            }
          ]
        }
      ]
    }
  ],
  "ksk": [
    {
      "label": "KSK - Thự hiện",
      "items": [
        {
          "code": "barItem_KSK_KhaiBaoHD",
          "label": "Khai báo hợp đồng - Gói Khám",
          "sep": true,
          "path": "/ksk/hop-dong"
        },
        {
          "code": "barItem_KSK_XN_LayMau",
          "label": "Lấy mẫu xét nghiệm KSK",
          "sep": true,
          "path": "/ksk/xet-nghiem"
        },
        {
          "code": "barItem_KSK_XN_TraKQ",
          "label": "Trả KQ xét nghiệm KSK",
          "sep": true,
          "path": "/ksk/xet-nghiem"
        },
        {
          "code": "barItem_KSK_InHoSoKetQua",
          "label": "In trả kết quả HS KSK",
          "sep": true
        },
        {
          "code": "barSubItem_KSK_DanhMuc",
          "label": "Danh mục",
          "sep": true,
          "items": [
            {
              "code": "barItem_KSK_DMChucVu",
              "label": "Khai báo chức vụ nhân viên KSK"
            },
            {
              "code": "barItem_KSK_DMPhong",
              "label": "Khai báo phòng ban Cty KSK",
              "path": "/ksk/danh-muc"
            },
            {
              "code": "barItem_KSK_DMGoiKSK",
              "label": "Danh sách gói khám KSK",
              "path": "/ksk/goi"
            }
          ]
        },
        {
          "code": "barItem_KSK_DongBo_DMHIS",
          "label": "Đồng bộ DM HIS",
          "sep": true
        },
        {
          "code": "barSubItem_KSK_BaoCao",
          "label": "Báo cáo KSK",
          "sep": true,
          "items": [
            {
              "code": "barItem_KSK_BC_DSChiPhiPhatSinh",
              "label": "KSK - Bảng kê chi phí phát sinh chi tiết CLS",
              "path": "/ksk/bao-cao/bang-ke"
            },
            {
              "code": "barItem_KSK_BC_DSNVXepTheoPL",
              "label": "KSK - DS nhân viên chỉ định thêm CLS",
              "path": "/ksk/bao-cao/chi-dinh-them"
            },
            {
              "code": "barItem_KSK_BC_DSNV_KSKTongQuat",
              "label": "KSK - DS Nhân viên KSK tổng quát",
              "path": "/ksk/bao-cao/tong-quat"
            },
            {
              "code": "barItem_KSK_BC_DSNV_ChuaDuyetHS",
              "label": "KSK - DS Nhân viên chưa duyệt HS khám bệnh",
              "path": "/ksk/bao-cao/chua-duyet"
            },
            {
              "code": "barItem_KSK_BC_CongNo",
              "label": "KSK - Theo dõi công nợ KH",
              "path": "/ksk/bao-cao/cong-no"
            },
            {
              "code": "barItem_KSK_BC_DSKQXetNghiem",
              "label": "KSK - Sổ trả kết quả xét nghiệm",
              "path": "/ksk/so-xn"
            }
          ]
        }
      ]
    },
    {
      "label": "HIS bổ sung",
      "his": true,
      "items": [
        {
          "code": "",
          "label": "Chức năng khác",
          "items": [
            {
              "code": "",
              "label": "Tổng hợp kết quả CLS bệnh lý",
              "path": "/ksk/tong-hop-cls"
            },
            {
              "code": "",
              "label": "Danh sách công ty KSK",
              "path": "/dmc/ksk-cong-ty"
            },
            {
              "code": "",
              "label": "Liên thông KSK (BYT / VNeID)",
              "path": "/lien-thong/ksk"
            }
          ]
        }
      ]
    }
  ],
  "duoc": [
    {
      "label": "Dược nhà thuốc",
      "items": [
        {
          "code": "subItem_MedicinesRetail",
          "label": "Nhà Thuốc",
          "sep": true,
          "items": [
            {
              "code": "barItem_NT_KeToa",
              "label": "Kê toa bán lẻ",
              "path": "/duoc/ke-toa-ban-le/tan-duoc"
            },
            {
              "code": "barItem_NT_XuatKho_InPhieu",
              "label": "In phiếu thu nhà thuốc"
            },
            {
              "code": "barItem_NT_KeToa_InPhieu",
              "label": "Kê toa bán lẻ & Xuất phiếu thu",
              "path": "/duoc/ke-toa-ban-le/tan-duoc"
            },
            {
              "code": "barItem_NT_NhanHoanTraThuoc",
              "label": "Nhận hoàn trả toa bán lẻ nhà thuốc"
            }
          ]
        },
        {
          "code": "subItem_ExpMedicines",
          "label": "Duyệt - Cấp phát thuốc",
          "sep": true,
          "items": [
            {
              "code": "subItem_DuyetCapBHYT",
              "label": "Duyệt toa cấp BHYT"
            },
            {
              "code": "subItem_DuyetCapThuPhi",
              "label": "Duyệt toa thuốc BHYT - DV",
              "path": "/duoc/duyet-toa"
            },
            {
              "code": "subItem_DuyetCapThuPhi_DongY",
              "label": "Duyệt toa thuốc BHYT - DV - Đông Y"
            },
            {
              "code": "subItem_DanhSachDuyetToa",
              "label": "Danh sách toa thuốc đã duyệt",
              "path": "/duoc/duyet-toa/da-duyet"
            },
            {
              "code": "subItem_CapPhatToaBHYT",
              "label": "Đánh dấu đơn thuốc phát"
            }
          ]
        },
        {
          "code": "subItem_PTADR_SST",
          "label": "ADR/ Sai sót thuốc",
          "sep": true,
          "items": [
            {
              "code": "barItem_PTADR",
              "label": "ADR",
              "path": "/duoc/adr"
            },
            {
              "code": "barItem_SaiSotThuoc",
              "label": "Sai sót thuốc",
              "path": "/duoc/sai-sot-thuoc"
            }
          ]
        },
        {
          "code": "subItem_PTVenABC",
          "label": "P.Tích VEN/ABC",
          "sep": true,
          "items": [
            {
              "code": "barItemPTVenABC_PTVenABC",
              "label": "Phân Tích ABC/VEN"
            },
            {
              "code": "barItemPTVenABC_PTChiSo",
              "label": "Phân tích chỉ số"
            }
          ]
        },
        {
          "code": "subItem_Inventory",
          "label": "Quản lý kho",
          "sep": true,
          "items": [
            {
              "code": "subItem_NhapKho",
              "label": "Nhập kho",
              "path": "/duoc/nhap-kho"
            },
            {
              "code": "subItem_ChuyenKho",
              "label": "Chuyển kho",
              "sep": true,
              "path": "/duoc/chuyen-kho"
            },
            {
              "code": "subItem_HoanTraKho",
              "label": "Hoàn trả kho",
              "sep": true,
              "path": "/duoc/hoan-tra-kho"
            },
            {
              "code": "subItem_HoanTraNCC",
              "label": "Hoàn trả nhà cung cấp"
            },
            {
              "code": "subItem_DuTruKhoNgay",
              "label": "Dự trù - Lập phiếu lĩnh thuốc",
              "sep": true
            },
            {
              "code": "subItem_DuyetCapKhoDuTru",
              "label": "Dự trù - Duyệt cấp phiếu lĩnh",
              "path": "/duoc/du-tru"
            },
            {
              "code": "subItem_hoantra_lapphieuhoantra",
              "label": "Hoàn trả - Lập phiếu hoàn trả kho",
              "sep": true,
              "path": "/duoc/hoan-tra-kho"
            },
            {
              "code": "subItem_hoantra_duyethoantra",
              "label": "Hoàn trả - Duyệt phiếu hoàn trả kho",
              "path": "/duoc/hoan-tra-kho"
            },
            {
              "code": "subItem_XuatHaoPhiKP",
              "label": "Xuất hao phí khoa phòng",
              "sep": true,
              "path": "/duoc/xuat-hao-phi"
            },
            {
              "code": "subItem_Kho_DieuChinhTonKho",
              "label": "Điều chỉnh số lượng kho"
            },
            {
              "code": "barItem_AmountVirtual",
              "label": "Xem tồn khả dụng (tồn treo)",
              "path": "/duoc/bao-cao/ton-kha-dung"
            },
            {
              "code": "barItem_XuatDuocNoiBo",
              "label": "Xuất dược nội bộ"
            }
          ]
        },
        {
          "code": "subItem_InventoryInfo",
          "label": "Cập nhật phiếu nhập",
          "sep": true,
          "items": [
            {
              "code": "barSub_UpdWarehousing",
              "label": "Cập nhật phiếu nhập kho",
              "path": "/duoc/cap-nhat-phieu-nhap"
            },
            {
              "code": "barSub_UpdDateEnd",
              "label": "Cập nhật lô, hạn dùng, ...",
              "path": "/duoc/lo-han"
            }
          ]
        },
        {
          "code": "subItem_QLThuoc",
          "label": "Danh mục",
          "sep": true,
          "items": [
            {
              "code": "barItem_DMATC",
              "label": "Danh mục ATC"
            },
            {
              "code": "barItem_DMATC_ICD",
              "label": "Danh mục ATC - ICD"
            },
            {
              "code": "barItem_DMDVT",
              "label": "Đơn vị tính"
            },
            {
              "code": "barItem_DMDuongDung",
              "label": "Đường dùng",
              "path": "/danh-muc?kind=don-vi-tinh"
            },
            {
              "code": "barItem_DMCachDung",
              "label": "Cách dùng"
            },
            {
              "code": "barItem_HSX",
              "label": "Hãng sản xuất",
              "sep": true
            },
            {
              "code": "barItem_NSX",
              "label": "Nước sản xuất"
            },
            {
              "code": "barItem_NCC",
              "label": "Nhà cung cấp"
            },
            {
              "code": "barItem_DMPhanNhom",
              "label": "Phân nhóm",
              "sep": true
            },
            {
              "code": "barItem_DMPhanLoai",
              "label": "Phân loại",
              "path": "/duoc/lam-sang/ven"
            },
            {
              "code": "barItem_DMThuoc",
              "label": "Thuốc & Vật tư y tế",
              "sep": true
            },
            {
              "code": "barItem_DMThuocChuyenMon",
              "label": "Danh mục chuyên môn"
            },
            {
              "code": "barItem_DM_DonViThau",
              "label": "Danh mục đơn vị thầu"
            },
            {
              "code": "barItem_ThauBHYT",
              "label": "Danh mục thuốc thầu BHYT",
              "path": "/dmc/bhyt-thuoc-thau"
            },
            {
              "code": "barItem_DMToaMau",
              "label": "Toa mẫu",
              "path": "/duoc/danh-muc/toa-mau"
            },
            {
              "code": "barItem_DMKho",
              "label": "Kho",
              "sep": true,
              "path": "/duoc/the-kho"
            },
            {
              "code": "barItem_CoSoTuTruc",
              "label": "Định mức cơ số tủ trực"
            },
            {
              "code": "barItem_NhomIn",
              "label": "Khai báo nhóm in"
            }
          ]
        }
      ]
    },
    {
      "label": "HIS bổ sung",
      "his": true,
      "items": [
        {
          "code": "",
          "label": "Chức năng khác",
          "items": [
            {
              "code": "",
              "label": "Cấp thuốc",
              "path": "/duoc"
            },
            {
              "code": "",
              "label": "Kho dược",
              "path": "/duoc/kho"
            },
            {
              "code": "",
              "label": "Hoàn trả NCC",
              "path": "/duoc/hoan-tra-ncc"
            },
            {
              "code": "",
              "label": "Tủ trực: cơ số, xuất BN, bảng kê",
              "path": "/tu-truc"
            },
            {
              "code": "",
              "label": "Xuất sử dụng nội bộ",
              "path": "/duoc/xuat-noi-bo"
            },
            {
              "code": "",
              "label": "Xuất hủy",
              "path": "/duoc/xuat-huy"
            },
            {
              "code": "",
              "label": "Kiểm kê / điều chỉnh tồn",
              "path": "/duoc/kiem-ke"
            },
            {
              "code": "",
              "label": "Bán lẻ",
              "path": "/duoc/ban-le"
            },
            {
              "code": "",
              "label": "Kê toa đông y",
              "path": "/duoc/ke-toa-ban-le/dong-y"
            },
            {
              "code": "",
              "label": "DS toa bán lẻ / cập nhật thông tin toa",
              "path": "/duoc/toa-ban-le"
            },
            {
              "code": "",
              "label": "Báo cáo & tồn kho (WinSoft)",
              "path": "/duoc/bao-cao-winsoft"
            },
            {
              "code": "",
              "label": "Danh mục Thuốc - VTYT",
              "path": "/duoc/danh-muc/thuoc"
            },
            {
              "code": "",
              "label": "Danh mục kho",
              "path": "/duoc/danh-muc/kho"
            },
            {
              "code": "",
              "label": "Chốt số liệu kho",
              "path": "/duoc/chot-so-lieu"
            },
            {
              "code": "",
              "label": "P.Tích VEN/ABC (Dược lâm sàng)",
              "path": "/duoc/lam-sang/abc"
            },
            {
              "code": "",
              "label": "Thống kê thuốc sử dụng",
              "path": "/duoc/thong-ke/su-dung"
            },
            {
              "code": "",
              "label": "Xuất VTTH tủ trực",
              "path": "/duoc/thong-ke/xuat-vtth"
            },
            {
              "code": "",
              "label": "Tồn kho và hạn mức tối thiểu",
              "path": "/duoc/bao-cao/ton-toi-thieu"
            },
            {
              "code": "",
              "label": "NXT tổng hợp duyệt BV01",
              "path": "/duoc/bao-cao/nxt-tong-hop"
            },
            {
              "code": "",
              "label": "NXT chi tiết (theo lô)",
              "path": "/duoc/bao-cao/nxt-chi-tiet"
            },
            {
              "code": "",
              "label": "Thuốc xuất chi tiết cho BN",
              "path": "/duoc/bao-cao/xuat-toa-bn"
            },
            {
              "code": "",
              "label": "Bảng kê phiếu kho (nhập / xuất)",
              "path": "/duoc/bao-cao/phieu-kho"
            },
            {
              "code": "",
              "label": "Xuất hao phí khoa phòng",
              "path": "/duoc/bao-cao/hao-phi-khoa"
            }
          ]
        }
      ]
    }
  ],
  "bao-cao": [
    {
      "label": "Nhóm 1",
      "items": [
        {
          "code": "subItem_BCKhamBenh",
          "label": "Hoạt động khám bệnh",
          "items": [
            {
              "code": "barItemKB_TKChuyenVien",
              "label": "Thống kê bệnh nhân chuyển tuyến",
              "path": "/bao-cao/kb/chuyen-tuyen"
            },
            {
              "code": "barItem_rptThongkeKB",
              "label": "Thống kê bệnh tổng hợp",
              "path": "/bao-cao/kb/thong-ke-bn-tong-hop"
            },
            {
              "code": "barItem_TKLuotKhamBenh",
              "label": "Thống kê lượt khám bệnh"
            },
            {
              "code": "sub_BCKetquadieutri",
              "label": "Danh sách bệnh nhân điều trị khám bệnh",
              "sep": true
            },
            {
              "code": "barSub_TheoDoiDHST",
              "label": "Theo dõi dấu hiệu sinh tồn",
              "path": "/bao-cao/kb/dhst"
            },
            {
              "code": "barSub_VuDieuTri",
              "label": "Vụ điều trị",
              "sep": true,
              "items": [
                {
                  "code": "barItemKB_HDKCB",
                  "label": "BM : 3/YTTN - Hoạt động KCB và CLS",
                  "path": "/bao-cao/kb/bm03"
                },
                {
                  "code": "barItemKB_TNTT",
                  "label": "BM : 4/YTTN - Tai nạn thương tích",
                  "path": "/bao-cao/kb/bm04"
                },
                {
                  "code": "barItemKB_SKSS",
                  "label": "BM: 5/YTTN - Sức Khoẻ Sinh Sản",
                  "path": "/bao-cao/kb/bm05"
                },
                {
                  "code": "barItemKB_BTNGD",
                  "label": "BM : 6/YTTN - Tình hình bệnh truyền nhiễm"
                }
              ]
            },
            {
              "code": "barItem_KB_KhuyenMai",
              "label": "Thống kê danh sách khuyến mãi",
              "path": "/bao-cao/kb/khuyen-mai"
            }
          ]
        },
        {
          "code": "subItem_BCVienPhi",
          "label": "Viện phí tài chính",
          "sep": true,
          "items": [
            {
              "code": "barItem_TKeDaily",
              "label": "Thống kê doanh thu tổng hợp"
            },
            {
              "code": "barItem_TKeDoanhThu",
              "label": "Thống kê doanh thu chi tiết bệnh nhân",
              "path": "/bao-cao/kb/thong-ke-bn"
            },
            {
              "code": "barItem_BangKeTrongNgay",
              "label": "Bảng kê chi phí phát sinh hàng ngày",
              "sep": true,
              "path": "/bao-cao/kb/cp-phat-sinh"
            },
            {
              "code": "barItem_BangKeHD",
              "label": "Bảng kê hóa đơn nộp sổ hằng ngày",
              "path": "/bao-cao/kb/hoa-don-ngay"
            },
            {
              "code": "barSub_DThuTheoBSChidinh",
              "label": "Thống Kê Doanh số theo bác sĩ",
              "sep": true
            },
            {
              "code": "barSub_DThuTheoKhoaPhong",
              "label": "Thống Kê Doanh số theo Khoa - Phòng",
              "sep": true,
              "path": "/bao-cao/kb/doanh-so-khoa"
            },
            {
              "code": "barSub_DThuGoiKham",
              "label": "Thống kê gói khám",
              "sep": true
            },
            {
              "code": "barItem_TU_BaoCao",
              "label": "Báo cáo tạm ứng",
              "sep": true,
              "path": "/bao-cao/kb/tam-ung"
            },
            {
              "code": "barSub_VP_TKDoanhThuTienKham_DV",
              "label": "Thống Kê Doanh Thu Dịch Vụ - Thuốc Vật Tư Y Tế mẫu Kế Toán",
              "sep": true
            }
          ]
        },
        {
          "code": "subItem_BCTonKho",
          "label": "Kho dược - nhà thuốc",
          "sep": true,
          "items": [
            {
              "code": "barItem_NXTTongHop",
              "label": "Nhập xuất tồn (Tổng hợp)"
            },
            {
              "code": "barItem_NXTTongHop_NguonDuyetBHYT",
              "label": "Nhập xuất tồn (Tổng hợp) duyệt BV01"
            },
            {
              "code": "barItem_NXTChiTiet",
              "label": "Nhập xuất tồn (Chi tiết)"
            },
            {
              "code": "barItem_TheKho",
              "label": "Thẻ kho",
              "sep": true,
              "path": "/duoc/the-kho"
            },
            {
              "code": "barItem_TonToiThieu",
              "label": "Xem nhanh tồn kho và hạn mức tồn kho",
              "sep": true
            },
            {
              "code": "barItem_HD_Losx",
              "label": "Xem hạn dùng - lô sản xuất",
              "path": "/duoc/bao-cao/han-dung"
            },
            {
              "code": "barItem_TKToathuoc",
              "label": "Thống kê thuốc xuất chi tiết theo bệnh nhân",
              "sep": true,
              "path": "/bao-cao/kb/thong-ke-bn"
            },
            {
              "code": "barItem_TKThuocXB",
              "label": "Thống kê thuốc xuất bán lẻ",
              "path": "/duoc/bao-cao/ban-le"
            },
            {
              "code": "barSub_BCDoanhthuNT",
              "label": "Thống kê doanh thu thuốc bán lẻ",
              "path": "/duoc/bao-cao/ban-le"
            },
            {
              "code": "barItem_BCThongKeToaThuocKhongNhan",
              "label": "Thống kê toa duyệt không cấp phát",
              "path": "/duoc/bao-cao/toa-khong-cap-phat"
            },
            {
              "code": "barSub_BaoCaoLaiSuat",
              "label": "Báo cáo lãi suất nhà thuốc",
              "path": "/duoc/bao-cao/lai-suat"
            },
            {
              "code": "barItem_TKThuoctutruc",
              "label": "Thống kê xuất thuốc tủ trực",
              "sep": true
            },
            {
              "code": "barItem_THThongKeNhap",
              "label": "Thống kê thuốc nhập - xuất kho",
              "sep": true
            },
            {
              "code": "barItem_BaoCaoKhangSinh",
              "label": "Báo cáo thuốc kháng sinh/ KSĐB",
              "path": "/duoc/bao-cao/khang-sinh"
            },
            {
              "code": "barItem_BaoCaoHaoPhiKP",
              "label": "Thống kê thuốc xuất hao phí khoa phòng",
              "path": "/duoc/xuat-hao-phi"
            },
            {
              "code": "barItem_BaoCaoThongKeSoNhapHang",
              "label": "Thống kê sổ nhập hàng",
              "path": "/duoc/thong-ke/nhap-hang"
            }
          ]
        }
      ]
    },
    {
      "label": "Nhóm 2",
      "items": [
        {
          "code": "subItem_BC_CLS",
          "label": "Thống kê thuốc - dịch vụ",
          "items": [
            {
              "code": "barSub_BCSoCaCD",
              "label": "Thống kê số ca bác sĩ chỉ định"
            },
            {
              "code": "barSub_BCSoCaTH",
              "label": "Thống kê số ca bác sĩ thực hiện",
              "sep": true,
              "path": "/bao-cao/kb/doanh-thu-bs"
            },
            {
              "code": "barItemKB_TKTheoCa",
              "label": "Thống kê khám bệnh & dịch vụ theo ca"
            },
            {
              "code": "barItemKB_TKTheoBSY",
              "label": "Thống kê khám bệnh & dịch vụ theo bác sỹ"
            },
            {
              "code": "barItem_TKToaThuocBS",
              "label": "Thống kê toa thuốc theo bác sỹ",
              "sep": true
            },
            {
              "code": "barItem_TKDuyetToaThuocBS",
              "label": "Thống kê duyệt toa bác sĩ bán lẻ",
              "path": "/bao-cao/kb/duyet-toa-bs"
            }
          ]
        }
      ]
    },
    {
      "label": "Nhóm 3",
      "items": [
        {
          "code": "subItem_BC_CK",
          "label": "Chiết khấu bác sỹ",
          "items": [
            {
              "code": "butItem_BC_CK_BSGioiThieu",
              "label": "Chiết khấu bác sỹ giới thiệu"
            },
            {
              "code": "butItem_BC_CK_BSKB",
              "label": "Chiết khấu bác sỹ thực hiện khám bệnh, SA, PTTT, ..."
            },
            {
              "code": "butItem_BC_CK_BSCD",
              "label": "Chiết khấu bác sỹ chỉ định"
            },
            {
              "code": "butItem_BC_CK_NguoiGuiMau",
              "label": "Chiết khấu người gửi mẫu",
              "path": "/bao-cao/chiet-khau/gui-mau"
            }
          ]
        }
      ]
    },
    {
      "label": "Nhóm 4",
      "items": [
        {
          "code": "subItem_BC_BHYT",
          "label": "Báo cáo BHYT",
          "items": [
            {
              "code": "butItem_BC_BHYT_Mau19",
              "label": "Mẫu 19 - VTYT"
            },
            {
              "code": "butItem_BC_BHYT_Mau20",
              "label": "Mẫu 20 - Thuốc"
            },
            {
              "code": "butItem_BC_BHYT_Mau21",
              "label": "Mẫu 21 - DVKT"
            },
            {
              "code": "butItem_BC_BHYT_Mau79a",
              "label": "Mẫu 79a - KCB"
            },
            {
              "code": "butItem_BC_BHYT_Mau79a_TH",
              "label": "Mẫu 79a - Tổng Hợp"
            },
            {
              "code": "butItem_BC_BHYT_Mau79a_TH_TT2018",
              "label": "Mẫu 79a TH - TT 102/2018/BTC"
            },
            {
              "code": "butItem_BC_BHYT_Mau80a",
              "label": "Mẫu 80a"
            },
            {
              "code": "butItem_BC_BHYT_MauTE",
              "label": "Mẫu TE",
              "path": "/bao-cao/kb/bhyt-te"
            },
            {
              "code": "butItem_BC_BHYT_Mau19_20_21_79_80_TE",
              "label": "Mẫu 19, 20, 21, 79a"
            },
            {
              "code": "butItem_BC_BHYT_DSBN_CDThem_DVKT",
              "label": "Danh sách BN chỉ định DVKT từ kiểm duyệt BV01",
              "path": "/giam-dinh"
            },
            {
              "code": "butItem_BC_BHYT_TK_CPKCB_ICD",
              "label": "Thống kê chi phí KCB theo ICD",
              "path": "/bao-cao/kb/chi-phi-icd"
            }
          ]
        }
      ]
    },
    {
      "label": "Nhóm 5",
      "items": [
        {
          "code": "barSub06_SoBaoCao",
          "label": "Sổ báo cáo",
          "items": [
            {
              "code": "barItem_SoKhamBenh",
              "label": "Sổ khám bệnh (MS:01/BV - 01)"
            },
            {
              "code": "barItem_SoXN",
              "label": "Sổ xét nghiệm (MS:14/BV - 01)",
              "sep": true
            },
            {
              "code": "barItem_SoCDHA",
              "label": "Sổ CĐHA (MS:16/BV - 01)"
            },
            {
              "code": "barItem_SoThuThuat",
              "label": "Sổ thủ thuật (MS:12/BV-01)",
              "sep": true
            },
            {
              "code": "barItem_SoKhamThai",
              "label": "Số khám thai",
              "sep": true,
              "path": "/bao-cao/kb/so-kham-thai"
            },
            {
              "code": "barItem_SoPhaThai",
              "label": "Số phá thai",
              "path": "/bao-cao/kb/so-pha-thai"
            },
            {
              "code": "barItem_SoSinhDe",
              "label": "Số sinh đẻ",
              "path": "/bao-cao/kb/so-de"
            },
            {
              "code": "barItem_SoNghiHuongBHXH",
              "label": "Sổ nghỉ việc hưởng BHXH (MS 07-GNO)",
              "path": "/bao-cao/kb/so-nghi-bhxh"
            },
            {
              "code": "barItem_TK_KCB_ThongTu14_2013",
              "label": "Báo cáo thống kê KCB theo thông tư 14/2013",
              "path": "/bao-cao/kb/7925"
            },
            {
              "code": "barItem_TK_DS_TNTT",
              "label": "Thống kê danh sách TNTT",
              "sep": true,
              "path": "/bao-cao/kb/ds-tntt"
            },
            {
              "code": "barItem_TK_DS_ThoiGianLV_BS_KTV",
              "label": "Thống kê thời gian làm việc BS, KTV",
              "path": "/bao-cao/kb/tg-lam-viec"
            },
            {
              "code": "barItem_TK_CDDV_KSK",
              "label": "Thống kê chỉ định dịch vụ KSK (Sổ KSK)",
              "path": "/ksk/thong-ke-dv"
            }
          ]
        }
      ]
    },
    {
      "label": "Nhóm 6",
      "items": [
        {
          "code": "barSub07_CLS_XN",
          "label": "XN - CLS - PTTT"
        },
        {
          "code": "barSub08_BC_AppMobile",
          "label": "Báo cáo AppMobile",
          "sep": true,
          "items": [
            {
              "code": "barItem_BC_AppMobile_LTBaoCaoTKDTNgay",
              "label": "Liên thông báo cáo doanh thu ngày lên AppMobile",
              "path": "/he-thong/doanh-thu-app"
            }
          ]
        }
      ]
    },
    {
      "label": "HIS bổ sung",
      "his": true,
      "items": [
        {
          "code": "",
          "label": "Chức năng khác",
          "items": [
            {
              "code": "",
              "label": "Báo cáo tổng hợp",
              "path": "/bao-cao"
            },
            {
              "code": "",
              "label": "Thống kê BN khám (tái khám)",
              "path": "/bao-cao/kb/luot-kham-bn"
            },
            {
              "code": "",
              "label": "Giấy tờ - biên bản (ra viện, hội chẩn…)",
              "path": "/bao-cao/kb/giay-to"
            },
            {
              "code": "",
              "label": "Thống kê bệnh theo ICD-10",
              "path": "/bao-cao/kb/benh-theo-icd"
            },
            {
              "code": "",
              "label": "BM06 bệnh truyền nhiễm",
              "path": "/bao-cao/kb/bm06"
            },
            {
              "code": "",
              "label": "Sổ phẫu thuật - thủ thuật",
              "path": "/bao-cao/kb/so-pttt"
            },
            {
              "code": "",
              "label": "Thống kê cấp toa bác sĩ",
              "path": "/bao-cao/kb/toa-bs"
            },
            {
              "code": "",
              "label": "Báo cáo WinSoft — tổng hợp",
              "path": "/bao-cao/winsoft/bao-cao"
            },
            {
              "code": "",
              "label": "Báo cáo WinSoft — khám bệnh",
              "path": "/bao-cao/winsoft/kham"
            },
            {
              "code": "",
              "label": "Báo cáo WinSoft — CLS",
              "path": "/bao-cao/winsoft/cls"
            },
            {
              "code": "",
              "label": "Báo cáo WinSoft — BHYT",
              "path": "/bao-cao/winsoft/bhyt"
            },
            {
              "code": "",
              "label": "Báo cáo WinSoft — khác",
              "path": "/bao-cao/winsoft/khac"
            },
            {
              "code": "",
              "label": "Tất cả chức năng WinSoft (xem)",
              "path": "/bao-cao/winsoft/all"
            },
            {
              "code": "",
              "label": "Mẫu in WinSoft (353 mẫu)",
              "path": "/bao-cao/mau-in-winsoft"
            }
          ]
        }
      ]
    }
  ],
  "bhyt": [
    {
      "label": "BHYT",
      "items": [
        {
          "code": "barSub_BHYT_GiamDinh",
          "label": "Giám Định BHYT",
          "items": [
            {
              "code": "barSub_Kiemduyet",
              "label": "Kiểm, duyệt mẫu BV",
              "path": "/giam-dinh"
            },
            {
              "code": "barSub_BHYT_QD4750_DanhSachCheckIn",
              "label": "Đồng bộ danh sách Check In",
              "path": "/giam-dinh/check-in"
            },
            {
              "code": "barSub_Ketxuat",
              "label": "Gửi hồ sơ GĐ BHXH",
              "path": "/giam-dinh/xuat-xml"
            },
            {
              "code": "barSub_HoSoGuiGDBH",
              "label": "Danh sách In BV01 & Gửi GĐ BHXH",
              "sep": true
            },
            {
              "code": "barSub_CapNhatHSGuiGD",
              "label": "Cập nhật BV01 gửi hồ sơ giám định"
            },
            {
              "code": "barSub_BHYT_DSTachToa_InBV01",
              "label": "Danh sách theo dõi tách BV01"
            },
            {
              "code": "barSub_BHYT_CNhat_ThuocDuyetBV01",
              "label": "Cập nhật QL tồn thuốc duyệt BV01",
              "path": "/giam-dinh/thuoc-duyet"
            }
          ]
        }
      ]
    },
    {
      "label": "Cập nhật thông tin BV01",
      "items": [
        {
          "code": "barSub_CapNhatNgayVaoRa_QuyetToanBHYT",
          "label": "Cập nhật thông tin BV01",
          "sep": true,
          "path": "/giam-dinh/nhat-ky/ngay-vao-ra"
        },
        {
          "code": "barItem_BHYT_DSChinhSuaHSBA",
          "label": "DS chỉnh sửa HSBA khi đã gửi BV01",
          "sep": true,
          "path": "/giam-dinh/nhat-ky/da-gui"
        }
      ]
    },
    {
      "label": "HIS bổ sung",
      "his": true,
      "items": [
        {
          "code": "",
          "label": "Chức năng khác",
          "items": [
            {
              "code": "",
              "label": "BV01 WinSoft (xem)",
              "path": "/giam-dinh/winsoft"
            },
            {
              "code": "",
              "label": "Upload hồ sơ giám định (file XML)",
              "path": "/giam-dinh/upload-file"
            },
            {
              "code": "",
              "label": "Nhập file XML (xem / đối chiếu)",
              "path": "/giam-dinh/nhap-xml"
            },
            {
              "code": "",
              "label": "Danh mục BHYT",
              "path": "/danh-muc/bhyt"
            },
            {
              "code": "",
              "label": "DS DVKT chỉ định thêm từ duyệt BV01",
              "path": "/giam-dinh/nhat-ky/dv-them"
            },
            {
              "code": "",
              "label": "DS theo dõi tách toa BV01",
              "path": "/giam-dinh/nhat-ky/tach-toa"
            },
            {
              "code": "",
              "label": "DM đúng tuyến",
              "path": "/dmc/bhyt-dung-tuyen"
            },
            {
              "code": "",
              "label": "Nơi ĐK KCB ban đầu",
              "path": "/dmc/bhyt-kcbbd"
            },
            {
              "code": "",
              "label": "Nhóm viện phí BHYT",
              "path": "/dmc/vp-nhom-bhyt"
            },
            {
              "code": "",
              "label": "DM thuốc BHYT (BYT)",
              "path": "/dmc/bhyt-thuoc"
            },
            {
              "code": "",
              "label": "Báo cáo BHYT",
              "path": "/giam-dinh/bao-cao"
            },
            {
              "code": "",
              "label": "Đối soát tiền BHYT (HIS ↔ WinSoft)",
              "path": "/giam-dinh/doi-soat"
            }
          ]
        }
      ]
    }
  ],
  "tien-ich": [
    {
      "label": "Tiện ích - Nhóm 01",
      "items": [
        {
          "code": "subItem_BenhNhanInfo",
          "label": "Thông tin bệnh nhân",
          "items": [
            {
              "code": "barSub_UpdateBN",
              "label": "Cập nhật thông tin hành chánh - chuyển phòng"
            },
            {
              "code": "barSubBN_ChiTietDieuTri",
              "label": "Cập nhật thông tin chi tiết cận lâm sàng"
            },
            {
              "code": "barSubBN_CapSTT_DocTraKQ_KB",
              "label": "Cấp STT đọc trả kết quả"
            },
            {
              "code": "barSubBN_InGiayHuongBHXH",
              "label": "Cấp giấy nghỉ hưởng BHXH",
              "path": "/giay-to/nghi-bhxh"
            },
            {
              "code": "barSubBN_ChuyenDT_DVKT_THUOC",
              "label": "Chuyển đổi đối tượng DVKT - Thuốc, VTYT",
              "path": "/vien-phi/chuyen-doi-doi-tuong"
            },
            {
              "code": "barSubBN_InGiayChuyenTuyen",
              "label": "In giấy chuyển tuyến",
              "path": "/giay-to/chuyen-tuyen"
            },
            {
              "code": "barSubBN_CapNhatDongHSKB",
              "label": "Cập nhật trạng thái đóng HS Khám bệnh"
            },
            {
              "code": "barSubBN_HuyDKKB",
              "label": "Hủy hồ sơ đăng ký khám bệnh"
            },
            {
              "code": "barSubBN_TomTaHSCaNhan",
              "label": "Tóm tắt hồ sơ sức khỏe KCB cá nhân"
            },
            {
              "code": "barSubBN_DSBenhNhanDongHSChuaTTVP",
              "label": "Danh sách bệnh nhân đóng HSBA tự động"
            },
            {
              "code": "barSub_ListReceive",
              "label": "DS bệnh nhân điều trị & Đồng bộ web HSBA",
              "path": "/hsba/dong-bo"
            },
            {
              "code": "barSubBN_GopMaHSBA",
              "label": "Gộp mã HSBA",
              "path": "/hsba/tien-ich"
            }
          ]
        },
        {
          "code": "subItem_CSKH",
          "label": "Chăm sóc KH",
          "sep": true,
          "items": [
            {
              "code": "barItem_KH_DSDangKyKham",
              "label": "Danh sách bệnh nhân ĐK Khám",
              "path": "/cskh/ds-dang-ky"
            },
            {
              "code": "barItem_KH_SendSMS",
              "label": "Gửi tin nhắn SMS"
            },
            {
              "code": "barItem_KH_SendMail",
              "label": "Gửi hồ sơ qua Email",
              "path": "/cskh/gui-ho-so"
            }
          ]
        }
      ]
    },
    {
      "label": "Tiện ích - Nhóm 03",
      "items": [
        {
          "code": "subItem_QLPhongKham",
          "label": "Phòng Khám",
          "items": [
            {
              "code": "barItem_PhongKham",
              "label": "Danh mục khoa phòng"
            },
            {
              "code": "barItem_GioihanChidinh",
              "label": "Giới hạn chỉ định khoa phòng"
            },
            {
              "code": "barItem_TiLeCoQuanBHYT",
              "label": "Tỷ lệ thẻ BHYT khám chữa bệnh",
              "sep": true,
              "path": "/dmc/bhyt-ti-le"
            },
            {
              "code": "barItem_GioiHanBHYTChiTra",
              "label": "Mức giới hạn cơ quan BHYT chi trả",
              "path": "/dmc/bhyt-gioi-han"
            },
            {
              "code": "barItem_DKKCB",
              "label": "Nơi đăng ký KCB ban đầu (BHYT)"
            },
            {
              "code": "barSub_TNTT",
              "label": "Danh mục tai nạn thương tích",
              "path": "/bao-cao/kb/bm04"
            },
            {
              "code": "barSub_NguoiGioiThieu",
              "label": "DS Người giới thiệu",
              "sep": true,
              "path": "/dmc/nguoi-gioi-thieu"
            },
            {
              "code": "barSub_CCHN",
              "label": "Khai báo danh mục CCHN"
            },
            {
              "code": "barSub_DMNhanVien",
              "label": "Khai báo danh sách nhân viên CCHN"
            },
            {
              "code": "barListMedicalPattern",
              "label": "Khai báo mẫu hồ sơ khám bệnh",
              "path": "/kham"
            },
            {
              "code": "barListMenuRelation",
              "label": "Danh mục thông tin gia đình"
            },
            {
              "code": "barItem_Machine",
              "label": "Danh mục máy XN, CĐHA, ...",
              "path": "/xn/bao-cao"
            },
            {
              "code": "barItem_LichKhamBS",
              "label": "Khai báo lịch làm việc Bác sĩ, ĐD, KVT, ...",
              "sep": true
            },
            {
              "code": "barSub_Reason",
              "label": "Khai báo lý do vào viện"
            },
            {
              "code": "barItem_Diagnosis",
              "label": "Khai báo chẩn đoán bệnh theo người dùng"
            },
            {
              "code": "barItem_DoiTuongUuTien",
              "label": "Khai báo đối tượng ưu tiên KCB"
            },
            {
              "code": "barItem_DMQuyenLoi",
              "label": "Danh mục quyền lợi",
              "path": "/dmc/bhyt-quyen-loi"
            },
            {
              "code": "barSub_NgheNghiep",
              "label": "Nghề nghiệp",
              "sep": true
            },
            {
              "code": "barItem_DanToc",
              "label": "Dân tộc"
            },
            {
              "code": "barListTQPXa",
              "label": "Khai báo T/T.Phố, Q/Huyện, P/Xã",
              "items": [
                {
                  "code": "barSubTinhTPho",
                  "label": "Danh mục Tỉnh/T.Phố"
                },
                {
                  "code": "barSubQuanHuyen",
                  "label": "Danh mục Quận/Huyện"
                },
                {
                  "code": "barSubPhuongXa",
                  "label": "Danh mục Phường/Xã"
                }
              ]
            },
            {
              "code": "barItem_DM_PK_KhaiBaoVietTat",
              "label": "Khai báo viết tắt"
            },
            {
              "code": "barSub_arrUuDai",
              "label": "Ưu đãi ( Khuyễn mãi)",
              "items": [
                {
                  "code": "barItem_KhaiBaoChuongTrinhUuDai",
                  "label": "Khai báo chương trình ưu đãi"
                },
                {
                  "code": "barItem_KhaiBaoChiTiet_ChuongTrinhUuDai",
                  "label": "Khai báo chi tiết chương trình ưu đãi"
                },
                {
                  "code": "barItem_KhaiBaoDanhSachUuDai",
                  "label": "Khai báo danh sách ưu đãi"
                },
                {
                  "code": "barItem_KhaiBaoDanhSachNhanGiftCode",
                  "label": "Khai báo danh sách nhận GiftCode (Card)"
                }
              ]
            },
            {
              "code": "barSub_NguoiGuiMau",
              "label": "DS Người gửi mẫu"
            },
            {
              "code": "barItem_KhaiBaoDMDungTuyen",
              "label": "Khai báo danh mục đúng tuyến"
            },
            {
              "code": "barSub_PK_Item_QuocTich",
              "label": "DM Quốc Tịch"
            },
            {
              "code": "barSub_PK_Item_DMICD10_YHCT",
              "label": "DM ICD10 YHCT"
            },
            {
              "code": "barSub_PK_Item_DMICD10_YHHD",
              "label": "DM ICD10 YHHĐ"
            }
          ]
        },
        {
          "code": "barSub_Management",
          "label": "Quản trị hệ thống",
          "sep": true,
          "items": [
            {
              "code": "barItem_ThongSoHeThong",
              "label": "Cấu hình thông số hệ thống",
              "path": "/cau-hinh/he-thong"
            },
            {
              "code": "barItem_PhanQuyen",
              "label": "Khai báo user và phân quyền",
              "path": "/phan-quyen"
            },
            {
              "code": "barItem_ThongTinPK",
              "label": "Thông tin phòng khám (Công ty)"
            }
          ]
        }
      ]
    },
    {
      "label": "Tiện ích - Nhóm 04",
      "items": [
        {
          "code": "subItem_Backup_Restore",
          "label": "Quản lý dữ liệu",
          "sep": true,
          "items": [
            {
              "code": "barSub_Backupdata",
              "label": "Sao lưu dữ liệu",
              "path": "/he-thong/sao-luu"
            },
            {
              "code": "barSub_Restoredata",
              "label": "Phục hồi dữ liệu"
            }
          ]
        },
        {
          "code": "subItem_LKDuLieuQG",
          "label": "Kết nối dữ liệu chung quốc gia",
          "sep": true,
          "items": [
            {
              "code": "barItem_LKDuLieuQG_LTDonThuoc",
              "label": "Đơn Thuốc QG - Liên Thông",
              "path": "/lien-thong"
            },
            {
              "code": "barItem_DQG_DMThuoc",
              "label": "DQG - DM Thuốc liên thông",
              "sep": true
            },
            {
              "code": "barItem_DQG_MapDanhMucThuocHIS",
              "label": "DQG - Map DM Thuốc PK Với DM Thuốc DQG"
            },
            {
              "code": "barItem_DQG_LTDonThuoc",
              "label": "DQG - LT Đơn thuốc KB",
              "path": "/lien-thong/qg/dqg-don-thuoc"
            },
            {
              "code": "barItem_DQG_LTHoaDonBanLeGPP",
              "label": "DQG - LT HĐ thuốc bán lẻ cơ sở GPP",
              "path": "/lien-thong/qg/dqg-ban-le"
            },
            {
              "code": "barItem_DQG_LTPhieuNhapGPP",
              "label": "DQG - LT Phiếu nhập từ cơ sở GPP",
              "path": "/lien-thong/qg/dqg-nhap"
            },
            {
              "code": "barItem_DQG_LTPhieuXuatGPP",
              "label": "DQG - LT Phiếu xuất từ cơ sở GPP",
              "path": "/lien-thong/qg/dqg-xuat"
            }
          ]
        },
        {
          "code": "subItem_ChangePass",
          "label": "Đổi mật khẩu",
          "sep": true,
          "path": "/doi-mat-khau"
        },
        {
          "code": "subItem_Logout",
          "label": "Đăng xuất",
          "sep": true
        },
        {
          "code": "subItem_Exit",
          "label": "Thoát",
          "sep": true
        },
        {
          "code": "subItem_UpdToolApp",
          "label": "Cập nhật eMed",
          "sep": true
        }
      ]
    },
    {
      "label": "HIS bổ sung",
      "his": true,
      "items": [
        {
          "code": "",
          "label": "Chức năng khác",
          "items": [
            {
              "code": "",
              "label": "ĐTQG · LT đơn thuốc PK",
              "path": "/lien-thong/qg/don-thuoc"
            },
            {
              "code": "",
              "label": "ĐTQG · LT đơn thuốc kê đơn",
              "path": "/lien-thong/qg/don-thuoc-bs"
            },
            {
              "code": "",
              "label": "Liên thông KSK (BYT / VNeID)",
              "path": "/lien-thong/ksk"
            },
            {
              "code": "",
              "label": "Cập nhật chi tiết điều trị / CLS",
              "path": "/tien-ich/chi-tiet-dieu-tri"
            },
            {
              "code": "",
              "label": "CSKH",
              "path": "/cskh"
            },
            {
              "code": "",
              "label": "Gửi tin nhắn hẹn tái khám",
              "path": "/cskh/sms-hen"
            },
            {
              "code": "",
              "label": "Lịch làm việc BS, ĐD, KTV",
              "path": "/he-thong/lich-lam-viec"
            },
            {
              "code": "",
              "label": "Mở rộng",
              "path": "/mo-rong"
            },
            {
              "code": "",
              "label": "Kết nối hệ thống",
              "path": "/he-thong/ket-noi"
            },
            {
              "code": "",
              "label": "Gửi mail",
              "path": "/he-thong/email"
            },
            {
              "code": "",
              "label": "Thiết lập kết nối DB",
              "path": "/cau-hinh/ket-noi-db"
            },
            {
              "code": "",
              "label": "DB WinSoft",
              "path": "/cau-hinh/winsoft-db"
            },
            {
              "code": "",
              "label": "Danh mục chung",
              "path": "/danh-muc"
            },
            {
              "code": "",
              "label": "Parity còn lại",
              "path": "/parity"
            }
          ]
        }
      ]
    }
  ],
  "hsba": [
    {
      "label": "Tra cứu hồ sơ bệnh án",
      "items": [
        {
          "code": "barItemHSBA_Online",
          "label": "Hồ sơ khám bệnh (Online)",
          "path": "/hsba/dong-bo"
        },
        {
          "code": "barItemHSBA_TraCuu",
          "label": "Tra cứu HSBA",
          "sep": true,
          "path": "/hsba"
        }
      ]
    },
    {
      "label": "HIS bổ sung",
      "his": true,
      "items": [
        {
          "code": "",
          "label": "Chức năng khác",
          "items": [
            {
              "code": "",
              "label": "Bệnh án điện tử (ký số)",
              "path": "/hsba/benh-an-dt"
            },
            {
              "code": "",
              "label": "Ghép hồ sơ trùng",
              "path": "/hsba/ghep-ho-so"
            }
          ]
        }
      ]
    }
  ]
};
