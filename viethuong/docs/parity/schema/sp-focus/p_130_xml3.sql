-- >>> [dbo].[p_130_xml3] (SQL_STORED_PROCEDURE)

CREATE procedure [dbo].[p_130_xml3]
(
	@frDate date,
	@toDate date,
	@MA_LK varchar(2000)='',
	@SendFile int =0,
	@THANG_QT int =0,
	@NAM_QT int =0,
	@isFor_QT_BHYT bit =0
)
as
begin
	declare @Round smallint =2
	declare @TableReportID table(ReportID varchar(25))
	if LEN(@MA_LK)>0
		insert into @TableReportID(ReportID)(select * from dbo.fnSplitString(@MA_LK,','))
	declare @ngay_th_yl_equal_ngay_yl bit = 0
	if exists(select RowID from SystemParameter where RowID=803 and [Values] = 1)
		set @ngay_th_yl_equal_ngay_yl = 1
	if (select count(ReportID) sl from @TableReportID) <=0
	begin
		if @isFor_QT_BHYT = 0
		begin
			select r.MA_LK, ROW_NUMBER() OVER(ORDER BY r.MA_LK DESC) as STT, s.MaTuongDuong_BHYT as MA_DICH_VU, '' as MA_VAT_TU, '' as MA_PTTT_QT, s.MaNhomTT_BHYT as MA_NHOM,'' as GOI_VTYT, '' as TEN_VAT_TU
			,s.ServiceName_BHYT as TEN_DICH_VU,'' as MA_XANG_DAU,un.UnitOfMeasureName as DON_VI_TINH, (case when (CONCAT(r.Serial01,r.Serial02)='CA5' or CONCAT(r.Serial01,r.Serial02)='QN5') then 3 else 1 end) as PHAM_VI, rd.Quantity as SO_LUONG
			, convert(decimal(18,2),round((case when (sg.ServiceModuleCode='KCB' or sg.ServiceGroupCode='RHM') then rd.BHYTPrice else convert(decimal(18,2), rd.ServicePrice) end),@Round)) as DON_GIA_BV
			, convert(decimal(18,2),round((case when (sg.ServiceModuleCode='KCB' or sg.ServiceGroupCode='RHM') then rd.BHYTPrice else convert(decimal(18,2), rd.ServicePrice) end),@Round)) as DON_GIA_BH
			, '' as TT_THAU, (case when (sg.ServiceModuleCode='KCB'  or sg.ServiceGroupCode='RHM') then rd.RateBHYT else 100 end) as TYLE_TT_DV, 100 as TYLE_TT_BH
			,convert(decimal(18,2),round(rd.Amount,@Round)) as THANH_TIEN_BV,convert(decimal(18,2),round(rd.Amount,@Round)) as THANH_TIEN_BH
			,0 as T_TRANTT,(case when (ROUND(r.TongBH,@Round))<r.BHYTUnderPrice then 100 else r.RateBHYT_Pay end) as MUC_HUONG
			,0 as T_NGUONKHAC_NSNN,0 as T_NGUONKHAC_VTNN,0 as T_NGUONKHAC_VTTN,0 as T_NGUONKHAC_CL,0 as T_NGUONKHAC
			, rd.T_BNTT,convert(decimal(18,2),round(rd.PatientPay+rd.SYTPay,@Round)) as T_BNCCT,convert(decimal(18,2),round(rd.BHYTPay,@Round)) as T_BHTT
			,(case when s.MaNhomTT_BHYT='13' then [dbo].func_Department_CKBHYT(RIGHT(rd.DepartmentCode,6),',') else [dbo].func_Department_CKBHYT(RIGHT(rd.DepartmentCodeOrder,6),',') end) as MA_KHOA,'' as MA_GIUONG
			,(case when s.MaNhomTT_BHYT='13' then rd.MaCCHN else rd.MaCCHN_CD end) as MA_BAC_SI
			,rd.MaCCHN as NGUOI_THUC_HIEN 
			,(case when len(r.ICD10_KT) <1 then r.ICD10_Custom else r.ICD10_Custom +';'+ r.ICD10_KT end) as MA_BENH,r.MA_BENH_YHCT
			,concat(CONVERT(varchar, rd.NGAY_YL, 112),left(REPLACE(CONVERT(varchar, rd.NGAY_YL, 108),':',''),4)) as NGAY_YL
			--,(case when rd.NGAY_TH_YL=null then concat(CONVERT(varchar, rd.NGAY_YL,112),left(REPLACE(CONVERT(varchar, rd.NGAY_YL, 108),':',''),4)) else concat(CONVERT(varchar, rd.NGAY_TH_YL, 112),left(REPLACE(CONVERT(varchar, rd.NGAY_TH_YL, 108),':',''),4)) end) as NGAY_TH_YL
			--,( case when s.MaNhomTT_BHYT='13' then NULL else (case when @ngay_th_yl_equal_ngay_yl = 1 and rd.ServiceMenuID not in(17,19) then concat(CONVERT(varchar, rd.NGAY_YL,112),left(REPLACE(CONVERT(varchar, rd.NGAY_YL, 108),':',''),4))  else concat(CONVERT(varchar, rd.NGAY_TH_YL, 112),left(REPLACE(CONVERT(varchar, rd.NGAY_TH_YL, 108),':',''),4)) end) end) as NGAY_TH_YL
			,concat(CONVERT(varchar, rd.NGAY_TH_YL, 112),left(REPLACE(CONVERT(varchar, rd.NGAY_TH_YL, 108),':',''),4)) as NGAY_TH_YL
			,concat(CONVERT(varchar, rd.NGAY_KQ, 112),left(REPLACE(CONVERT(varchar, rd.NGAY_KQ, 108),':',''),4)) as NGAY_KQ
			, 1 as MA_PTTT,NULL as VET_THUONG_TP,(case when s.MaNhomTT_BHYT='8' then pp.Ma_PPVC else '' end) as PP_VO_CAM,'' as VI_TRI_TH_DVKT
			--,rd.MA_MAY
			,isnull(ma.MachineInformation,'') as MA_MAY
			,'' as MA_HIEU_SP,'' as TAI_SU_DUNG,'' as DU_PHONG
			,rd.SuggestedID
			from Service s inner join ReportBHYTDetail rd on rd.ServiceCode = s.ServiceCode 
			inner join ReportBHYT r on r.ReportID=rd.ReportID
			left join UnitOfMeasure un on un.UnitOfMeasureCode=s.UnitOfMeasureCode inner join ServiceGroup sg on sg.ServiceGroupCode=s.ServiceGroupCode
			left join Surgeries pt on rd.PatientReceiveID =pt.PatientReceiveID and rd.SuggestedID=pt.IDSuggested left join Catalog_Anesthesia pp on pt.IDAnesthesia = pp.RowID
			left join MachineLists ma on rd.MachineID = ma.RowID
			where rd.ObjectCode =1 and r.SendFile=@SendFile and r.Cancel = 0 and CONVERT(date, r.DateOut ,102) between  @frDate and @toDate
			union all
			select r.MA_LK, ROW_NUMBER() OVER(ORDER BY r.MA_LK DESC) as STT, '' as MA_PTTT_QT, '' as MA_DICH_VU, ipk.MaBYT_PK as MA_VAT_TU, ig.GroupID_BHYT as MA_NHOM,'' as GOI_VTYT, ipk.ItemName_BYT_XML as TEN_VAT_TU
			,'' as TEN_DICH_VU,'' as MA_XANG_DAU,un.UnitOfMeasureName as DON_VI_TINH, (case when (CONCAT(r.Serial01,r.Serial02)='CA5' or CONCAT(r.Serial01,r.Serial02)='QN5') then 3 else 1 end) as PHAM_VI, rd.Quantity as SO_LUONG
			,convert(decimal(18,2), rd.ServicePrice) as DON_GIA_BV
			,convert(decimal(18,2), rd.ServicePrice) as DON_GIA_BH
			,ISNULL(ipk.TTThau_4210,'')  as TT_THAU, 100 as TYLE_TT_DV, 100 as TYLE_TT_BH
			,convert(decimal(18,2),round(rd.Amount,@Round)) as THANH_TIEN_BV,convert(decimal(18,2),round(rd.Amount,@Round)) as THANH_TIEN_BH
			,0 as T_TRANTT,(case when (ROUND(r.TongBH,@Round))<r.BHYTUnderPrice then 100 else r.RateBHYT_Pay end) as MUC_HUONG
			,0 as T_NGUONKHAC_NSNN,0 as T_NGUONKHAC_VTNN,0 as T_NGUONKHAC_VTTN,0 as T_NGUONKHAC_CL,0 as T_NGUONKHAC
			,rd.T_BNTT,convert(decimal(18,2),round(rd.PatientPay+rd.SYTPay,@Round)) as T_BNCCT,convert(decimal(18,2),round(rd.BHYTPay,@Round)) as T_BHTT
			,[dbo].func_Department_CKBHYT(RIGHT(rd.DepartmentCode,6),',') as MA_KHOA,'' as MA_GIUONG
			,rd.MaCCHN as MA_BAC_SI,rd.MaCCHN as NGUOI_THUC_HIEN
			, (case when len(r.ICD10_KT)<1 then r.ICD10_Custom else r.ICD10_Custom +';'+ r.ICD10_KT end) as MA_BENH,r.MA_BENH_YHCT
			,concat(CONVERT(varchar, rd.NGAY_YL, 112),left(REPLACE(CONVERT(varchar, rd.NGAY_YL, 108),':',''),4)) as NGAY_YL
			,concat(CONVERT(varchar, rd.NGAY_YL, 112),left(REPLACE(CONVERT(varchar, rd.NGAY_YL, 108),':',''),4)) as NGAY_TH_YL
			--,(case when rd.NGAY_TH_YL=null then concat(CONVERT(varchar, rd.NGAY_YL, 112),left(REPLACE(CONVERT(varchar, rd.NGAY_YL, 108),':',''),4)) else concat(CONVERT(varchar, rd.NGAY_TH_YL, 112),left(REPLACE(CONVERT(varchar, rd.NGAY_TH_YL, 108),':',''),4)) end) as NGAY_TH_YL
			,concat(CONVERT(varchar, rd.NGAY_KQ, 112),left(REPLACE(CONVERT(varchar, rd.NGAY_KQ, 108),':',''),4)) as NGAY_KQ
			, 1 as MA_PTTT,NULL as VET_THUONG_TP,'' as PP_VO_CAM,'' as VI_TRI_TH_DVKT,'' as MA_MAY,'' as MA_HIEU_SP,'' as TAI_SU_DUNG,'' as DU_PHONG
			,rd.SuggestedID
			from Patients p inner join ReportBHYT r on r.PatientCode = p.PatientCode 
			inner join ReportBHYTDetail rd on r.ReportID=rd.ReportID 
			inner join Items i on i.ItemCode = rd.ServiceCode left join Items_BHYT_PK ipk on i.ItemCode_PK = ipk.ItemCode_PK and rd.SODKGP=ipk.MaDauThau_PK
			inner join ItemCategory it on i.ItemCategoryCode=it.ItemCategoryCode inner join ItemGroup ig on it.GroupCode=ig.GroupCode 
			left join UnitOfMeasure un on i.UnitOfMeasureCode=un.UnitOfMeasureCode 
			where r.Cancel = 0 and r.SendFile=@SendFile and rd.ObjectCode=1 and CONVERT(date, r.DateOut ,102) between  @frDate and @toDate 
			and ig.GroupID_BHYT=10 --- lay them VTYT

		end
		else
		begin
			select r.MA_LK, ROW_NUMBER() OVER(ORDER BY r.MA_LK DESC) as STT, s.MaTuongDuong_BHYT as MA_DICH_VU, '' as MA_VAT_TU, '' as MA_PTTT_QT, s.MaNhomTT_BHYT as MA_NHOM,'' as GOI_VTYT, '' as TEN_VAT_TU
			,s.ServiceName_BHYT as TEN_DICH_VU,'' as MA_XANG_DAU,un.UnitOfMeasureName as DON_VI_TINH, (case when (CONCAT(r.Serial01,r.Serial02)='CA5' or CONCAT(r.Serial01,r.Serial02)='QN5') then 3 else 1 end) as PHAM_VI, rd.Quantity as SO_LUONG
			, convert(decimal(18,2),round((case when (sg.ServiceModuleCode='KCB' or sg.ServiceGroupCode='RHM') then rd.BHYTPrice else convert(decimal(18,2), rd.ServicePrice) end),@Round)) as DON_GIA_BV
			, convert(decimal(18,2),round((case when (sg.ServiceModuleCode='KCB' or sg.ServiceGroupCode='RHM') then rd.BHYTPrice else convert(decimal(18,2), rd.ServicePrice) end),@Round)) as DON_GIA_BH
			, '' as TT_THAU, (case when (sg.ServiceModuleCode='KCB'  or sg.ServiceGroupCode='RHM') then rd.RateBHYT else 100 end) as TYLE_TT_DV, 100 as TYLE_TT_BH
			,convert(decimal(18,2),round(rd.Amount,@Round)) as THANH_TIEN_BV,convert(decimal(18,2),round(rd.Amount,@Round)) as THANH_TIEN_BH
			,0 as T_TRANTT,(case when (ROUND(r.TongBH,@Round))<r.BHYTUnderPrice then 100 else r.RateBHYT_Pay end) as MUC_HUONG
			,0 as T_NGUONKHAC_NSNN,0 as T_NGUONKHAC_VTNN,0 as T_NGUONKHAC_VTTN,0 as T_NGUONKHAC_CL,0 as T_NGUONKHAC
			, rd.T_BNTT,convert(decimal(18,2),round(rd.PatientPay+rd.SYTPay,@Round)) as T_BNCCT,convert(decimal(18,2),round(rd.BHYTPay,@Round)) as T_BHTT
			,(case when s.MaNhomTT_BHYT='13' then [dbo].func_Department_CKBHYT(RIGHT(rd.DepartmentCode,6),',') else [dbo].func_Department_CKBHYT(RIGHT(rd.DepartmentCodeOrder,6),',') end) as MA_KHOA,'' as MA_GIUONG
			,(case when s.MaNhomTT_BHYT='13' then rd.MaCCHN else rd.MaCCHN_CD end) as MA_BAC_SI
			,rd.MaCCHN as NGUOI_THUC_HIEN 
			,(case when len(r.ICD10_KT) <1 then r.ICD10_Custom else r.ICD10_Custom +';'+ r.ICD10_KT end) as MA_BENH,r.MA_BENH_YHCT
			,concat(CONVERT(varchar, rd.NGAY_YL, 112),left(REPLACE(CONVERT(varchar, rd.NGAY_YL, 108),':',''),4)) as NGAY_YL
			--,( case when s.MaNhomTT_BHYT='13' then NULL else (case when @ngay_th_yl_equal_ngay_yl = 1 and rd.ServiceMenuID not in(17,19) then concat(CONVERT(varchar, rd.NGAY_YL,112),left(REPLACE(CONVERT(varchar, rd.NGAY_YL, 108),':',''),4))  else concat(CONVERT(varchar, rd.NGAY_TH_YL, 112),left(REPLACE(CONVERT(varchar, rd.NGAY_TH_YL, 108),':',''),4)) end) end) as NGAY_TH_YL
			,concat(CONVERT(varchar, rd.NGAY_TH_YL, 112),left(REPLACE(CONVERT(varchar, rd.NGAY_TH_YL, 108),':',''),4)) as NGAY_TH_YL
			,concat(CONVERT(varchar, rd.NGAY_KQ, 112),left(REPLACE(CONVERT(varchar, rd.NGAY_KQ, 108),':',''),4)) as NGAY_KQ
			, 1 as MA_PTTT,NULL as VET_THUONG_TP,(case when s.MaNhomTT_BHYT='8' then pp.Ma_PPVC else '' end) as PP_VO_CAM,'' as VI_TRI_TH_DVKT,isnull(ma.MachineInformation,'') as MA_MAY,'' as MA_HIEU_SP,'' as TAI_SU_DUNG,'' as DU_PHONG
			,rd.SuggestedID
			from Service s inner join ReportBHYTDetail rd on rd.ServiceCode = s.ServiceCode 
			inner join ReportBHYT r on r.ReportID=rd.ReportID
			left join UnitOfMeasure un on un.UnitOfMeasureCode=s.UnitOfMeasureCode inner join ServiceGroup sg on sg.ServiceGroupCode=s.ServiceGroupCode
			left join Surgeries pt on rd.PatientReceiveID =pt.PatientReceiveID and rd.SuggestedID=pt.IDSuggested left join Catalog_Anesthesia pp on pt.IDAnesthesia = pp.RowID
			left join MachineLists ma on rd.MachineID = ma.RowID
			where rd.ObjectCode =1 and r.SendFile=@SendFile and r.Cancel = 0 and r.THANG_QT = @THANG_QT and r.NAM_QT = @NAM_QT
			union all
			select r.MA_LK, ROW_NUMBER() OVER(ORDER BY r.MA_LK DESC) as STT, '' as MA_PTTT_QT, '' as MA_DICH_VU, ipk.MaBYT_PK as MA_VAT_TU, ig.GroupID_BHYT as MA_NHOM,'' as GOI_VTYT, ipk.ItemName_BYT_XML as TEN_VAT_TU
			,'' as TEN_DICH_VU,'' as MA_XANG_DAU,un.UnitOfMeasureName as DON_VI_TINH, (case when (CONCAT(r.Serial01,r.Serial02)='CA5' or CONCAT(r.Serial01,r.Serial02)='QN5') then 3 else 1 end) as PHAM_VI, rd.Quantity as SO_LUONG
			,convert(decimal(18,2), rd.ServicePrice) as DON_GIA_BV
			,convert(decimal(18,2), rd.ServicePrice) as DON_GIA_BH
			,ISNULL(ipk.TTThau_4210,'')  as TT_THAU, 100 as TYLE_TT_DV, 100 as TYLE_TT_BH
			,convert(decimal(18,2),round(rd.Amount,@Round)) as THANH_TIEN_BV,convert(decimal(18,2),round(rd.Amount,@Round)) as THANH_TIEN_BH
			,0 as T_TRANTT,(case when (ROUND(r.TongBH,@Round))<r.BHYTUnderPrice then 100 else r.RateBHYT_Pay end) as MUC_HUONG
			,0 as T_NGUONKHAC_NSNN,0 as T_NGUONKHAC_VTNN,0 as T_NGUONKHAC_VTTN,0 as T_NGUONKHAC_CL,0 as T_NGUONKHAC
				,rd.T_BNTT,convert(decimal(18,2),round(rd.PatientPay+rd.SYTPay,@Round)) as T_BNCCT,convert(decimal(18,2),round(rd.BHYTPay,@Round)) as T_BHTT
			,[dbo].func_Department_CKBHYT(RIGHT(rd.DepartmentCode,6),',') as MA_KHOA,'' as MA_GIUONG
			,rd.MaCCHN as MA_BAC_SI,rd.MaCCHN as NGUOI_THUC_HIEN
			, (case when len(r.ICD10_KT)<1 then r.ICD10_Custom else r.ICD10_Custom +';'+ r.ICD10_KT end) as MA_BENH,r.MA_BENH_YHCT
			,concat(CONVERT(varchar, rd.NGAY_YL, 112),left(REPLACE(CONVERT(varchar, rd.NGAY_YL, 108),':',''),4)) as NGAY_YL
			,concat(CONVERT(varchar, rd.NGAY_YL, 112),left(REPLACE(CONVERT(varchar, rd.NGAY_YL, 108),':',''),4)) as NGAY_TH_YL
			,concat(CONVERT(varchar, rd.NGAY_KQ, 112),left(REPLACE(CONVERT(varchar, rd.NGAY_KQ, 108),':',''),4)) as NGAY_KQ
			, 1 as MA_PTTT,NULL as VET_THUONG_TP,'' as PP_VO_CAM,'' as VI_TRI_TH_DVKT,'' as MA_MAY,'' as MA_HIEU_SP,'' as TAI_SU_DUNG,'' as DU_PHONG
			,rd.SuggestedID
			from Patients p inner join ReportBHYT r on r.PatientCode = p.PatientCode 
			inner join ReportBHYTDetail rd on r.ReportID=rd.ReportID 
			inner join Items i on i.ItemCode = rd.ServiceCode left join Items_BHYT_PK ipk on i.ItemCode_PK = ipk.ItemCode_PK and rd.SODKGP=ipk.MaDauThau_PK
			inner join ItemCategory it on i.ItemCategoryCode=it.ItemCategoryCode inner join ItemGroup ig on it.GroupCode=ig.GroupCode 
			left join UnitOfMeasure un on i.UnitOfMeasureCode=un.UnitOfMeasureCode 
			where r.Cancel = 0 and r.SendFile=@SendFile and rd.ObjectCode=1 and r.THANG_QT = @THANG_QT and r.NAM_QT = @NAM_QT 
			and ig.GroupID_BHYT=10 --- lay them VTYT

		end
	end
	else
	begin
		select r.MA_LK, ROW_NUMBER() OVER(ORDER BY r.MA_LK DESC) as STT, s.MaTuongDuong_BHYT as MA_DICH_VU, '' as MA_VAT_TU, '' as MA_PTTT_QT, s.MaNhomTT_BHYT as MA_NHOM,'' as GOI_VTYT, '' as TEN_VAT_TU
		,s.ServiceName_BHYT as TEN_DICH_VU,'' as MA_XANG_DAU,un.UnitOfMeasureName as DON_VI_TINH, (case when (CONCAT(r.Serial01,r.Serial02)='CA5' or CONCAT(r.Serial01,r.Serial02)='QN5') then 3 else 1 end) as PHAM_VI, rd.Quantity as SO_LUONG
		, convert(decimal(18,2),round((case when (sg.ServiceModuleCode='KCB' or sg.ServiceGroupCode='RHM') then rd.BHYTPrice else convert(decimal(18,2), rd.ServicePrice) end),@Round)) as DON_GIA_BV
		, convert(decimal(18,2),round((case when (sg.ServiceModuleCode='KCB' or sg.ServiceGroupCode='RHM') then rd.BHYTPrice else convert(decimal(18,2), rd.ServicePrice) end),@Round)) as DON_GIA_BH
		, '' as TT_THAU, (case when (sg.ServiceModuleCode='KCB'  or sg.ServiceGroupCode='RHM') then rd.RateBHYT else 100 end) as TYLE_TT_DV, 100 as TYLE_TT_BH
		,convert(decimal(18,2),round(rd.Amount,@Round)) as THANH_TIEN_BV,convert(decimal(18,2),round(rd.Amount,@Round)) as THANH_TIEN_BH
		,0 as T_TRANTT,(case when (ROUND(r.TongBH,@Round))<r.BHYTUnderPrice then 100 else r.RateBHYT_Pay end) as MUC_HUONG
		,0 as T_NGUONKHAC_NSNN,0 as T_NGUONKHAC_VTNN,0 as T_NGUONKHAC_VTTN,0 as T_NGUONKHAC_CL,0 as T_NGUONKHAC
		, rd.T_BNTT,convert(decimal(18,2),round(rd.PatientPay+rd.SYTPay,@Round)) as T_BNCCT,convert(decimal(18,2),round(rd.BHYTPay,@Round)) as T_BHTT
		,(case when s.MaNhomTT_BHYT='13' then [dbo].func_Department_CKBHYT(RIGHT(rd.DepartmentCode,6),',') else [dbo].func_Department_CKBHYT(RIGHT(rd.DepartmentCodeOrder,6),',') end) as MA_KHOA,'' as MA_GIUONG
		,(case when s.MaNhomTT_BHYT='13' then rd.MaCCHN else rd.MaCCHN_CD end) as MA_BAC_SI
		,rd.MaCCHN as NGUOI_THUC_HIEN 
		,(case when len(r.ICD10_KT) <1 then r.ICD10_Custom else r.ICD10_Custom +';'+ r.ICD10_KT end) as MA_BENH,r.MA_BENH_YHCT
		,concat(CONVERT(varchar, rd.NGAY_YL, 112),left(REPLACE(CONVERT(varchar, rd.NGAY_YL, 108),':',''),4)) as NGAY_YL
		--,( case when s.MaNhomTT_BHYT='13' then NULL else (case when @ngay_th_yl_equal_ngay_yl = 1 and rd.ServiceMenuID not in(17,19) then concat(CONVERT(varchar, rd.NGAY_YL,112),left(REPLACE(CONVERT(varchar, rd.NGAY_YL, 108),':',''),4))  else concat(CONVERT(varchar, rd.NGAY_TH_YL, 112),left(REPLACE(CONVERT(varchar, rd.NGAY_TH_YL, 108),':',''),4)) end) end) as NGAY_TH_YL
		,concat(CONVERT(varchar, rd.NGAY_TH_YL, 112),left(REPLACE(CONVERT(varchar, rd.NGAY_TH_YL, 108),':',''),4)) as NGAY_TH_YL
		,concat(CONVERT(varchar, rd.NGAY_KQ, 112),left(REPLACE(CONVERT(varchar, rd.NGAY_KQ, 108),':',''),4)) as NGAY_KQ
		, 1 as MA_PTTT,NULL as VET_THUONG_TP,(case when s.MaNhomTT_BHYT='8' then pp.Ma_PPVC else '' end) as PP_VO_CAM,'' as VI_TRI_TH_DVKT,isnull(ma.MachineInformation,'') as MA_MAY,'' as MA_HIEU_SP,'' as TAI_SU_DUNG,'' as DU_PHONG
		,rd.SuggestedID
		from Service s inner join ReportBHYTDetail rd on rd.ServiceCode = s.ServiceCode 
		inner join ReportBHYT r on r.ReportID=rd.ReportID
		left join UnitOfMeasure un on un.UnitOfMeasureCode=s.UnitOfMeasureCode inner join ServiceGroup sg on sg.ServiceGroupCode=s.ServiceGroupCode
		left join Surgeries pt on rd.PatientReceiveID =pt.PatientReceiveID and rd.SuggestedID=pt.IDSuggested left join Catalog_Anesthesia pp on pt.IDAnesthesia = pp.RowID
		left join MachineLists ma on rd.MachineID = ma.RowID
		where rd.ObjectCode =1 and r.SendFile=@SendFile and r.Cancel = 0 
		and r.MA_LK in (select ReportID from @TableReportID)
		union all
		select r.MA_LK, ROW_NUMBER() OVER(ORDER BY r.MA_LK DESC) as STT, '' as MA_PTTT_QT, '' as MA_DICH_VU, ipk.MaBYT_PK as MA_VAT_TU, ig.GroupID_BHYT as MA_NHOM,'' as GOI_VTYT, ipk.ItemName_BYT_XML as TEN_VAT_TU
		,'' as TEN_DICH_VU,'' as MA_XANG_DAU,un.UnitOfMeasureName as DON_VI_TINH, (case when (CONCAT(r.Serial01,r.Serial02)='CA5' or CONCAT(r.Serial01,r.Serial02)='QN5') then 3 else 1 end) as PHAM_VI, rd.Quantity as SO_LUONG
		,convert(decimal(18,2), rd.ServicePrice) as DON_GIA_BV
		,convert(decimal(18,2), rd.ServicePrice) as DON_GIA_BH
		,ISNULL(ipk.TTThau_4210,'')  as TT_THAU, 100 as TYLE_TT_DV, 100 as TYLE_TT_BH
		,convert(decimal(18,2),round(rd.Amount,@Round)) as THANH_TIEN_BV,convert(decimal(18,2),round(rd.Amount,@Round)) as THANH_TIEN_BH
		,0 as T_TRANTT,(case when (ROUND(r.TongBH,@Round))<r.BHYTUnderPrice then 100 else r.RateBHYT_Pay end) as MUC_HUONG
		,0 as T_NGUONKHAC_NSNN,0 as T_NGUONKHAC_VTNN,0 as T_NGUONKHAC_VTTN,0 as T_NGUONKHAC_CL,0 as T_NGUONKHAC
			,rd.T_BNTT,convert(decimal(18,2),round(rd.PatientPay+rd.SYTPay,@Round)) as T_BNCCT,convert(decimal(18,2),round(rd.BHYTPay,@Round)) as T_BHTT
		,[dbo].func_Department_CKBHYT(RIGHT(rd.DepartmentCode,6),',') as MA_KHOA,'' as MA_GIUONG
		,rd.MaCCHN as MA_BAC_SI,rd.MaCCHN as NGUOI_THUC_HIEN
		, (case when len(r.ICD10_KT)<1 then r.ICD10_Custom else r.ICD10_Custom +';'+ r.ICD10_KT end) as MA_BENH,r.MA_BENH_YHCT
		,concat(CONVERT(varchar, rd.NGAY_YL, 112),left(REPLACE(CONVERT(varchar, rd.NGAY_YL, 108),':',''),4)) as NGAY_YL
		,concat(CONVERT(varchar, rd.NGAY_YL, 112),left(REPLACE(CONVERT(varchar, rd.NGAY_YL, 108),':',''),4)) as NGAY_TH_YL
		,concat(CONVERT(varchar, rd.NGAY_KQ, 112),left(REPLACE(CONVERT(varchar, rd.NGAY_KQ, 108),':',''),4)) as NGAY_KQ
		, 1 as MA_PTTT,NULL as VET_THUONG_TP,'' as PP_VO_CAM,'' as VI_TRI_TH_DVKT,'' as MA_MAY,'' as MA_HIEU_SP,'' as TAI_SU_DUNG,'' as DU_PHONG
		,rd.SuggestedID
		from Patients p inner join ReportBHYT r on r.PatientCode = p.PatientCode 
		inner join ReportBHYTDetail rd on r.ReportID=rd.ReportID 
		inner join Items i on i.ItemCode = rd.ServiceCode left join Items_BHYT_PK ipk on i.ItemCode_PK = ipk.ItemCode_PK and rd.SODKGP=ipk.MaDauThau_PK
		inner join ItemCategory it on i.ItemCategoryCode=it.ItemCategoryCode inner join ItemGroup ig on it.GroupCode=ig.GroupCode 
		left join UnitOfMeasure un on i.UnitOfMeasureCode=un.UnitOfMeasureCode 
		where rd.ObjectCode =1 and r.SendFile=@SendFile and r.Cancel = 0 
		and r.MA_LK in (select ReportID from @TableReportID)
		and ig.GroupID_BHYT=10 --- lay them VTYT

	end
end

GO


