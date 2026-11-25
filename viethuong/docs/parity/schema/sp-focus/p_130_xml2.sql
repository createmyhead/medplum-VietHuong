-- >>> [dbo].[p_130_xml2] (SQL_STORED_PROCEDURE)
create procedure p_130_xml2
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
	if (select count(ReportID) sl from @TableReportID) <=0
	begin
		if @isFor_QT_BHYT = 0
		begin
			select r.MA_LK, ROW_NUMBER() OVER(ORDER BY r.MA_LK DESC) as STT,ipk.ActiceCode as MA_THUOC
			,'' as MA_PP_CHEBIEN,'' as MA_CSKCB_THUOC
			, ig.GroupID_BHYT as MA_NHOM
			, ipk.ItemName_BYT_XML as TEN_THUOC,un.UnitOfMeasureName as DON_VI_TINH, ipk.ItemContent_BYT_XML as HAM_LUONG
			,ipk.UsageCode_BYT_XML as DUONG_DUNG,i.DosageForms as DANG_BAO_CHE
			, rd.Lieu_Dung_XML as LIEU_DUNG,rd.Instruction as CACH_DUNG, ipk.SODKGP as SO_DANG_KY, ISNULL(ipk.TTThau_4210,'')  as TT_THAU, (case when (CONCAT(r.Serial01,r.Serial02)='CA5' or CONCAT(r.Serial01,r.Serial02)='QN5') then 3 else 1 end) as PHAM_VI
			, ipk.Rate_BHYT as TYLE_TT_BH, rd.Quantity as SO_LUONG, CONVERT(decimal(18,3), rd.ServicePrice) as DON_GIA,CONVERT(decimal(18,2),round(rd.Amount,@Round)) as THANH_TIEN_BV, CONVERT(decimal(18,2),(case when rd.RateBHYT_DV_TH = 100 then round(rd.Amount,@Round) else round((rd.Amount * rd.RateBHYT_DV_TH/100),@Round) end)) as THANH_TIEN_BH
			,0 as T_NGUONKHAC_NSNN,0 as T_NGUONKHAC_VTNN,0 as T_NGUONKHAC_VTTN,0 as T_NGUONKHAC_CL,0 as T_NGUONKHAC
			,(case when (ROUND(r.TongBH,@Round))<r.BHYTUnderPrice then 100 else r.RateBHYT_Pay end) as MUC_HUONG
			, rd.T_BNTT
			----,convert(decimal(18,2),round((case when r.Serial01='CN' and r.Serial03='79' then rd.PatientPay else rd.PatientPay+rd.SYTPay end),@Round)) as T_BNCCT
			,convert(decimal(18,2),round(rd.PatientPay+rd.SYTPay,@Round)) as T_BNCCT
			--,(case when r.Serial01 <> 'QN' and r.Serial01 <> 'CA' and r.Serial01 <> 'CY' then convert(decimal(18,2),round(rd.BHYTPay,@Round)) else 0 end) as T_BHTT
			,convert(decimal(18,2),round(rd.BHYTPay,@Round)) as T_BHTT
			,[dbo].func_Department_CKBHYT(RIGHT(rd.DepartmentCode,6),',') as MA_KHOA,rd.MaCCHN as MA_BAC_SI
			,'' as MA_DICH_VU,concat(CONVERT(varchar, rd.NGAY_YL, 112),left(REPLACE(CONVERT(varchar, rd.NGAY_YL, 108),':',''),4)) as NGAY_YL,concat(CONVERT(varchar, rd.NGAY_YL, 112),left(REPLACE(CONVERT(varchar, rd.NGAY_YL, 108),':',''),4)) as NGAY_TH_YL
			,1 as MA_PTTT, 1 as NGUON_CTRA,NULL as VET_THUONG_TP,'' as DU_PHONG
			,rd.SuggestedID
			from ReportBHYT r inner join Patients p on r.PatientCode = p.PatientCode 
			inner join ReportBHYTDetail rd on r.ReportID=rd.ReportID 
			inner join Items i on i.ItemCode = rd.ServiceCode left join Items_BHYT_PK ipk on i.ItemCode_PK = ipk.ItemCode_PK and rd.SODKGP=ipk.MaDauThau_PK
			inner join ItemCategory it on i.ItemCategoryCode=it.ItemCategoryCode inner join ItemGroup ig on it.GroupCode=ig.GroupCode 
			left join UnitOfMeasure un on i.UnitOfMeasureCode=un.UnitOfMeasureCode 
			left join Usage_BHYT usbh on ipk.UsageCode_BYT_XML=usbh.UsageCode
			where r.Cancel = 0 and r.SendFile=@SendFile and rd.ObjectCode=1 and CONVERT(date, r.DateOut ,102) between @frDate and @toDate
			and ig.GroupID_BHYT=4 --- ch? l?y thu?c
		end
		else
		begin
			select r.MA_LK, ROW_NUMBER() OVER(ORDER BY r.MA_LK DESC) as STT,ipk.ActiceCode as MA_THUOC
			,'' as MA_PP_CHEBIEN,'' as MA_CSKCB_THUOC
			, ig.GroupID_BHYT as MA_NHOM
			, ipk.ItemName_BYT_XML as TEN_THUOC,un.UnitOfMeasureName as DON_VI_TINH, ipk.ItemContent_BYT_XML as HAM_LUONG
			,ipk.UsageCode_BYT_XML as DUONG_DUNG,i.DosageForms as DANG_BAO_CHE
			, rd.Lieu_Dung_XML as LIEU_DUNG,rd.Instruction as CACH_DUNG, ipk.SODKGP as SO_DANG_KY, ISNULL(ipk.TTThau_4210,'')  as TT_THAU,(case when (CONCAT(r.Serial01,r.Serial02)='CA5' or CONCAT(r.Serial01,r.Serial02)='QN5') then 3 else 1 end) as PHAM_VI
			, ipk.Rate_BHYT as TYLE_TT_BH, rd.Quantity as SO_LUONG, CONVERT(decimal(18,3), rd.ServicePrice) as DON_GIA,CONVERT(decimal(18,2),round(rd.Amount,@Round)) as THANH_TIEN_BV,CONVERT(decimal(18,2),(case when rd.RateBHYT_DV_TH = 100 then round(rd.Amount,@Round) else round((rd.Amount * rd.RateBHYT_DV_TH/100),@Round) end)) as THANH_TIEN_BH
			,0 as T_NGUONKHAC_NSNN,0 as T_NGUONKHAC_VTNN,0 as T_NGUONKHAC_VTTN,0 as T_NGUONKHAC_CL,0 as T_NGUONKHAC
			,(case when (ROUND(r.TongBH,@Round))<r.BHYTUnderPrice then 100 else r.RateBHYT_Pay end) as MUC_HUONG
			, rd.T_BNTT
			----,convert(decimal(18,2),round((case when r.Serial01='CN' and r.Serial03='79' then rd.PatientPay else rd.PatientPay+rd.SYTPay end),@Round)) as T_BNCCT
			,convert(decimal(18,2),round(rd.PatientPay+rd.SYTPay,@Round)) as T_BNCCT
			--,(case when r.Serial01 <> 'QN' and r.Serial01 <> 'CA' and r.Serial01 <> 'CY' then convert(decimal(18,2),round(rd.BHYTPay,@Round)) else 0 end) as T_BHTT
			,convert(decimal(18,2),round(rd.BHYTPay,@Round)) as T_BHTT
			,[dbo].func_Department_CKBHYT(RIGHT(rd.DepartmentCode,6),',') as MA_KHOA,rd.MaCCHN as MA_BAC_SI
			,'' as MA_DICH_VU,concat(CONVERT(varchar, rd.NGAY_YL, 112),left(REPLACE(CONVERT(varchar, rd.NGAY_YL, 108),':',''),4)) as NGAY_YL,concat(CONVERT(varchar, rd.NGAY_YL, 112),left(REPLACE(CONVERT(varchar, rd.NGAY_YL, 108),':',''),4)) as NGAY_TH_YL
			,1 as MA_PTTT, 1 as NGUON_CTRA,NULL as VET_THUONG_TP,'' as DU_PHONG
			,rd.SuggestedID
			from ReportBHYT r inner join Patients p on r.PatientCode = p.PatientCode 
			inner join ReportBHYTDetail rd on r.ReportID=rd.ReportID 
			inner join Items i on i.ItemCode = rd.ServiceCode left join Items_BHYT_PK ipk on i.ItemCode_PK = ipk.ItemCode_PK and rd.SODKGP=ipk.MaDauThau_PK
			inner join ItemCategory it on i.ItemCategoryCode=it.ItemCategoryCode inner join ItemGroup ig on it.GroupCode=ig.GroupCode 
			left join UnitOfMeasure un on i.UnitOfMeasureCode=un.UnitOfMeasureCode 
			left join Usage_BHYT usbh on ipk.UsageCode_BYT_XML=usbh.UsageCode
			where r.Cancel = 0 and r.SendFile=@SendFile and rd.ObjectCode=1 
			and r.THANG_QT = @THANG_QT and r.NAM_QT = @NAM_QT 
			and ig.GroupID_BHYT=4 --- ch? l?y thu?c
		end
	end
	else
	begin
		select r.MA_LK, ROW_NUMBER() OVER(ORDER BY r.MA_LK DESC) as STT,ipk.ActiceCode as MA_THUOC
		,'' as MA_PP_CHEBIEN,'' as MA_CSKCB_THUOC
		, ig.GroupID_BHYT as MA_NHOM
		, ipk.ItemName_BYT_XML as TEN_THUOC,un.UnitOfMeasureName as DON_VI_TINH, ipk.ItemContent_BYT_XML as HAM_LUONG
		,ipk.UsageCode_BYT_XML as DUONG_DUNG,i.DosageForms as DANG_BAO_CHE
		, rd.Lieu_Dung_XML as LIEU_DUNG,rd.Instruction as CACH_DUNG, ipk.SODKGP as SO_DANG_KY, ISNULL(ipk.TTThau_4210,'')  as TT_THAU, (case when (CONCAT(r.Serial01,r.Serial02)='CA5' or CONCAT(r.Serial01,r.Serial02)='QN5') then 3 else 1 end) as PHAM_VI
		, ipk.Rate_BHYT as TYLE_TT_BH, rd.Quantity as SO_LUONG, CONVERT(decimal(18,3), rd.ServicePrice) as DON_GIA,CONVERT(decimal(18,2),round(rd.Amount,@Round)) as THANH_TIEN_BV,CONVERT(decimal(18,2),(case when rd.RateBHYT_DV_TH = 100 then round(rd.Amount,@Round) else round((rd.Amount * rd.RateBHYT_DV_TH/100),@Round) end)) as THANH_TIEN_BH
		,0 as T_NGUONKHAC_NSNN,0 as T_NGUONKHAC_VTNN,0 as T_NGUONKHAC_VTTN,0 as T_NGUONKHAC_CL,0 as T_NGUONKHAC
		,(case when (ROUND(r.TongBH,@Round))<r.BHYTUnderPrice then 100 else r.RateBHYT_Pay end) as MUC_HUONG
		, rd.T_BNTT
		----,convert(decimal(18,2),round((case when r.Serial01='CN' and r.Serial03='79' then rd.PatientPay else rd.PatientPay+rd.SYTPay end),@Round)) as T_BNCCT
		,convert(decimal(18,2),round(rd.PatientPay+rd.SYTPay,@Round)) as T_BNCCT
		--,(case when r.Serial01 <> 'QN' and r.Serial01 <> 'CA' and r.Serial01 <> 'CY' then convert(decimal(18,2),round(rd.BHYTPay,@Round)) else 0 end) as T_BHTT
		,convert(decimal(18,2),round(rd.BHYTPay,@Round)) as T_BHTT
		,[dbo].func_Department_CKBHYT(RIGHT(rd.DepartmentCode,6),',') as MA_KHOA,rd.MaCCHN as MA_BAC_SI
		,'' as MA_DICH_VU,concat(CONVERT(varchar, rd.NGAY_YL, 112),left(REPLACE(CONVERT(varchar, rd.NGAY_YL, 108),':',''),4)) as NGAY_YL,concat(CONVERT(varchar, rd.NGAY_YL, 112),left(REPLACE(CONVERT(varchar, rd.NGAY_YL, 108),':',''),4)) as NGAY_TH_YL
		,1 as MA_PTTT, 1 as NGUON_CTRA,NULL as VET_THUONG_TP,'' as DU_PHONG
		,rd.SuggestedID
		from ReportBHYT r inner join Patients p on r.PatientCode = p.PatientCode 
		inner join ReportBHYTDetail rd on r.ReportID=rd.ReportID 
		inner join Items i on i.ItemCode = rd.ServiceCode left join Items_BHYT_PK ipk on i.ItemCode_PK = ipk.ItemCode_PK and rd.SODKGP=ipk.MaDauThau_PK
		inner join ItemCategory it on i.ItemCategoryCode=it.ItemCategoryCode inner join ItemGroup ig on it.GroupCode=ig.GroupCode 
		left join UnitOfMeasure un on i.UnitOfMeasureCode=un.UnitOfMeasureCode 
		left join Usage_BHYT usbh on ipk.UsageCode_BYT_XML=usbh.UsageCode
		where r.Cancel = 0 and r.SendFile=@SendFile and rd.ObjectCode=1 
		and r.MA_LK in(select ReportID from @TableReportID) 
		and ig.GroupID_BHYT=4 --- ch? l?y thu?c
	end
end

GO


