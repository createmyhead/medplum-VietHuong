-- >>> [dbo].[p_130_xml1] (SQL_STORED_PROCEDURE)
create procedure p_130_xml1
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
	
	-- @isXML_4750 = 1
		-- thay ð?i: SUBSTRING(nn.CareerCode_BHYT,1,2) as MA_NGHE_NGHIEP
	------7. Update ngay ði?u tr?
	/*
	S? ngày ði?u tr? = NGAY_RA - NGAY_VAO + 1
	Trý?ng h?p ngý?i b?nh ð?n khám b?nh ðý?c h?n vào ði?u tr? n?i trú th? s? ngày ði?u tr? không bao g?m th?i gian h?n ngý?i b?nh.
	Lýu ?:
	- MA_LOAI_KCB = 02 ho?c 08: Ghi s? ngày có th?c hi?n d?ch v? k? thu?t trong ð?t ði?u tr? ngo?i trú;
	- MA_LOAI_KCB = 05 ho?c 07: Ghi s? ngày s? d?ng thu?c dài nh?t trong ð?t ði?u tr? ngo?i trú b?nh m?n tính ho?c trong l?n l?nh thu?c theo h?n;
	- MA_LOAI_KCB = 09: Ghi s? 0
	*/

	declare @Table_NgayDT table(ReportID varchar(25), MA_LOAI_KCB varchar(2), SoNgay_DT smallint)
	
	
	--- MA_LYDO_VVIEN: l?y t? table: select * from DMDC_DOITUONG_KCB
	declare @KCBBDCode varchar(15) =  ''
	declare @MA_TTDV nvarchar(50)=''
	(select top(1) @KCBBDCode=REPLACE(REPLACE( KCBBDCode,'-' ,''),' ',''),@MA_TTDV=MA_TTDV  from ClinicInformation where ClinicCode=1)
	--if(@isXML_4750=0)
		set @MA_TTDV = (select nv_cc.MaCCHN from ClinicInformation pk inner join Employee nv on pk.EmployeeCode_TTDV=nv.EmployeeCode inner join Hospital_Staff nv_cc on nv.StaffCode=nv_cc.StaffCode where ClinicCode=1)
	
	declare @Round smallint =2
	--declare @BHYTUnderPrice decimal(18,2)= (select BHYTUnderPrice from BHYTParameters where RowID=1 )
	declare @TableReportID table(ReportID varchar(25))
	if LEN(@MA_LK)>0
		insert into @TableReportID(ReportID)(select * from dbo.fnSplitString(@MA_LK,','))
	if (select count(ReportID) sl from @TableReportID) <=0
	begin
		if @isFor_QT_BHYT = 0
		begin
			---- t?o table tính ngày ði?u tr?
			insert into @Table_NgayDT(ReportID,MA_LOAI_KCB,SoNgay_DT)
			select ReportID,MA_LOAI_KCB,max(SoNgay_DT) as SoNgay_DT
			from (
				SELECT distinct r.ReportID,r.MA_LOAI_KCB, 
				CASE WHEN r.MA_LOAI_KCB = '02' or r.MA_LOAI_KCB = '08' THEN
						COUNT(DISTINCT 
							CASE 
								WHEN LEFT(r1.ServiceCode,2) = 'DV'
									 --AND s.ServiceGroupCode <> 'KCB'
								THEN CONVERT(date, r1.NGAY_KQ)
							END
                )
				WHEN (r.MA_LOAI_KCB = '05' or r.MA_LOAI_KCB = '07') and LEFT(r1.ServiceCode,2) = 'TH' THEN max (CONVERT(int,r1.DateOfIssues))
				when r.MA_LOAI_KCB = '01' or r.MA_LOAI_KCB = '09' then 0
				else DATEDIFF (day, r.DateInto, r.DateOut)+1
				END AS SoNgay_DT
				FROM ReportBHYT r 
				JOIN ReportBHYTDetail r1 ON r.ReportID = r1.ReportID
				left join Service s on r1.ServiceCode=s.ServiceCode
				WHERE CONVERT(date, r.DateOut ,102) between  @frDate and @toDate
				and r.Cancel = 0 and r.SendFile = @SendFile
				GROUP BY r.ReportID, r.MA_LOAI_KCB,r.DateInto,r.DateOut,r1.ServiceCode
			) ng
			group by ReportID,MA_LOAI_KCB
			---- t?o table tính ngày ði?u tr?

			select  r.MA_LK, ROW_NUMBER() OVER(ORDER BY r.MA_LK DESC) as STT 
			, p.PatientCode as MA_BN, p.PatientName as HO_TEN,p.CMND as SO_CCCD
			,(case when p.PatientBirthday_TheBHYT is null or len(p.PatientBirthday_TheBHYT) < 1 then concat(SUBSTRING(p.PatientBirthday,7,4),SUBSTRING(p.PatientBirthday,4,2),'0000') when len(p.PatientBirthday_TheBHYT)=4 then concat(p.PatientBirthday_TheBHYT,'00000000') else concat(SUBSTRING(p.PatientBirthday_TheBHYT,7,4),SUBSTRING(p.PatientBirthday_TheBHYT,4,2),SUBSTRING(p.PatientBirthday_TheBHYT,1,2),'0000') end) as NGAY_SINH 
			,(case when p.PatientGender = '1' then '1' when p.PatientGender = '0' then '2' else '3' end) as GIOI_TINH
			,'' as NHOM_MAU,qt.MaNuoc_BHYT as MA_QUOCTICH,dt.EThnic_Code as MA_DANTOC
			--,(case when @isXML_4750 =1 then nn.CareerCode_BHYT else SUBSTRING(nn.CareerCode_BHYT,1,2) end) as MA_NGHE_NGHIEP
			,SUBSTRING(nn.CareerCode_BHYT,1,2) as MA_NGHE_NGHIEP
			,[dbo].func_PatientOfAddressFull(p.PatientAddress,px.WardName,'',tt.ProvincialName) as DIA_CHI,tt.ProvincialIDBHYT as MATINH_CU_TRU
			--,qh.DistrictCode_BHYT as MAHUYEN_CU_TRU
			,NULL as MAHUYEN_CU_TRU, px.WardCode_BHYT as MAXA_CU_TRU,p.PatientMobile as DIEN_THOAI
			, r.Serial as MA_THE_BHYT,REPLACE(REPLACE( r.KCBBDCode,'-' ,''),' ','') as MA_DKBD,REPLACE( CONVERT(varchar, r.StartDate, 102),'.','')   as GT_THE_TU,  REPLACE( CONVERT(varchar, r.EndDate, 102),'.','') as GT_THE_DEN
			,'' as NGAY_MIEN_CCT
			--,(case when len(r.NgayMienCungCT)=10 and r.NgayMienCungCT is not null then CONVERT(varchar, convert(date,r.NgayMienCungCT,103), 112) else '' end) as NGAY_MIEN_CCT
			,r.LY_DO_VV,'' as LY_DO_VNT,'' as MA_LY_DO_VNT
			,r.DiagnosisCustom as CHAN_DOAN_VAO
			--,[dbo].func_DiagnosisEnclosedMore_Name(r.ICD10Name_Custom,r.ICD10_KT) as CHAN_DOAN_RV
			,(case when r.ICD10Name_KT<>'' then CONCAT(r.ICD10Name_Custom,';',replace(r.ICD10Name_KT,'^',';')) else r.ICD10Name_Custom end) as CHAN_DOAN_RV
			,r.ICD10_Custom as MA_BENH_CHINH,r.ICD10_KT as MA_BENH_KT,r.MA_BENH_YHCT,'' as MA_PTTT_QT
			,r.MA_DOITUONG_KCB,'' as MA_NOI_DI, r.MA_NOI_DEN
			, r.MATNTT as MA_TAI_NAN, CONVERT(varchar, r.DateInto, 112)+left(REPLACE(CONVERT(varchar, r.DateInto, 108),':',''),4) as NGAY_VAO,'' as NGAY_VAO_NOI_TRU
			,CONVERT(varchar, r.DateOut, 112)+left(REPLACE(CONVERT(varchar, r.DateOut, 108),':',''),4) as NGAY_RA
			,r.GIAY_CHUYEN_TUYEN
			--, (case when r.MA_LOAI_KCB='01' or r.MA_LOAI_KCB='07' or r.MA_LOAI_KCB='09' then 0 when r.MA_LOAI_KCB='02' or r.MA_LOAI_KCB='03' or r.MA_LOAI_KCB='04' or r.MA_LOAI_KCB='06' then DATEDIFF (day, r.DateInto, r.DateOut)+1 else 1 end ) as SO_NGAY_DTRI
			,ndt.SoNgay_DT as SO_NGAY_DTRI
			,r.Treatments as PP_DIEU_TRI,r.IDTreatmentResults as KET_QUA_DTRI, r.MATTRV as MA_LOAI_RV,r.Advices as GHI_CHU, CONVERT(varchar, r.PostingDate, 112)+left(REPLACE(CONVERT(varchar, r.PostingDate, 108),':',''),4) as NGAY_TTOAN
			,( case when (select convert(decimal(18,2),round(sum(rbh.Amount),@Round)) as Amount from ReportBHYTDetail rbh, Items sv, ItemCategory itc, ItemGroup itg, ServiceGroup_BHYT srbh where rbh.ReportID = r.ReportID and sv.ItemCode=rbh.ServiceCode and
			sv.ItemCategoryCode = itc.ItemCategoryCode and itc.GroupCode=itg.GroupCode and srbh.GroupID=itg.GroupID_BHYT and  srbh.Abbreviations = 'THUOCBH' and rbh.ObjectCode = 1
			) is null then 0 else  (select convert(decimal(18,2),round(sum(rbh.Amount),@Round)) as Amount from ReportBHYTDetail rbh, Items sv, ItemCategory itc, ItemGroup itg,ServiceGroup_BHYT srbh where rbh.ReportID = r.ReportID and sv.ItemCode=rbh.ServiceCode and
			sv.ItemCategoryCode = itc.ItemCategoryCode and itc.GroupCode=itg.GroupCode and srbh.GroupID=itg.GroupID_BHYT and  srbh.Abbreviations = 'THUOCBH' and rbh.ObjectCode = 1
			)   end) as T_THUOC,
			( case when (select convert(decimal(18,2),round(sum(rbh.Amount),@Round)) as Amount from ReportBHYTDetail rbh, Items sv, ItemCategory itc, ItemGroup itg, ServiceGroup_BHYT srbh where rbh.ReportID = r.ReportID and sv.ItemCode=rbh.ServiceCode and
			sv.ItemCategoryCode = itc.ItemCategoryCode and itc.GroupCode=itg.GroupCode and srbh.GroupID=itg.GroupID_BHYT and  srbh.Abbreviations = 'VTYTBH' and rbh.ObjectCode = 1
			) is null then 0 else  (select  convert(decimal(18,2),round(sum(rbh.Amount),@Round)) as Amount from ReportBHYTDetail rbh, Items sv, ItemCategory itc, ItemGroup itg,ServiceGroup_BHYT srbh where rbh.ReportID = r.ReportID and sv.ItemCode=rbh.ServiceCode and
			sv.ItemCategoryCode = itc.ItemCategoryCode and itc.GroupCode=itg.GroupCode and srbh.GroupID=itg.GroupID_BHYT and  srbh.Abbreviations = 'VTYTBH' and rbh.ObjectCode = 1
			)   end)as T_VTYT
			,convert(decimal(18,2),round(r.TotalAmount,@Round)) as T_TONGCHI_BV,convert(decimal(18,2),round(r.TotalAmount - r.T_BNTT,@Round)) as T_TONGCHI_BH
			--,round(r.TongBH,@Round)) as T_TONGCHI_BH
			, r.T_BNTT,convert(decimal(18,2),round(r.BNTraBH+r.TotalSYTPay,@Round)) as T_BNCCT
			, convert(decimal(18,2),round(r.BHYTPay,@Round)) as T_BHTT,0 as T_NGUONKHAC, r.T_NGOAIDS as T_BHTT_GDV
			, r.NAM_QT, r.THANG_QT , r.MA_LOAI_KCB,r.MA_KP_XML as MA_KHOA
			--,[dbo].func_Department_CKBHYT(RIGHT(r.DepartmentCode,6),',') as MA_KHOA
			, @KCBBDCode as MA_CSKCB, r.MAKV as MA_KHUVUC, r.Weight as CAN_NANG,'' as CAN_NANG_CON,(case when len(r.Ngay_BD_Du5Nam)=10 and r.Ngay_BD_Du5Nam is not null then CONVERT(varchar, convert(date,r.Ngay_BD_Du5Nam,103), 112) else '' end) as NAM_NAM_LIEN_TUC,'' as NGAY_TAI_KHAM
			,r.PatientCode as MA_HSBA,@MA_TTDV as MA_TTDV,'' as DU_PHONG
			from ReportBHYT r 
			--inner join PatientReceive pr on r.PatientReceiveID = pr.PatientReceiveID
			inner join Patients p on r.PatientCode=p.PatientCode 
			inner join BHYT bh on r.PatientReceiveID=bh.PatientReceiveID left join KCBBD kcb on r.KCBBDCode=(kcb.ProvincialIDBHYT+'-'+kcb.KCBBDCode)
			left join Catalog_Provincial tt on r.ProvincialCode=tt.ProvincialCode 
			--left join Catalog_District qh on r.DistrictCode=qh.DistrictCode 
			left join Catalog_Ward px on r.WardCode=px.WardCode 
			left join Catalog_Nationality qt on r.NationalityID = qt.NationalityID left join Catalog_EThnic dt on r.EThnicID = dt.EThnicID left join Career nn on r.CareerCode=nn.CareerCode
			inner join @Table_NgayDT ndt on r.ReportID = ndt.ReportID
			 where r.ObjectCode=1 and CONVERT(date, r.DateOut ,102) between  @frDate and @toDate
			 and r.Cancel = 0 and r.SendFile = @SendFile
		end
		else
		begin
			
			---- t?o table tính ngày ði?u tr?
			insert into @Table_NgayDT(ReportID,MA_LOAI_KCB,SoNgay_DT)
			select ReportID,MA_LOAI_KCB,max(SoNgay_DT) as SoNgay_DT
			from (
				SELECT distinct r.ReportID,r.MA_LOAI_KCB, 
				CASE WHEN r.MA_LOAI_KCB = '02' or r.MA_LOAI_KCB = '08' THEN
						COUNT(DISTINCT 
							CASE 
								WHEN LEFT(r1.ServiceCode,2) = 'DV'
									 --AND s.ServiceGroupCode <> 'KCB'
								THEN CONVERT(date, r1.NGAY_KQ)
							END
                )
				WHEN (r.MA_LOAI_KCB = '05' or r.MA_LOAI_KCB = '07') and LEFT(r1.ServiceCode,2) = 'TH' THEN max (CONVERT(int,r1.DateOfIssues))
				when r.MA_LOAI_KCB = '01' or r.MA_LOAI_KCB = '09' then 0
				else DATEDIFF (day, r.DateInto, r.DateOut)+1
				END AS SoNgay_DT
				FROM ReportBHYT r 
				JOIN ReportBHYTDetail r1 ON r.ReportID = r1.ReportID
				left join Service s on r1.ServiceCode=s.ServiceCode
				WHERE r.THANG_QT = @THANG_QT and r.NAM_QT = @NAM_QT 
				and r.Cancel = 0 and r.SendFile = @SendFile
				GROUP BY r.ReportID, r.MA_LOAI_KCB,r.DateInto,r.DateOut,r1.ServiceCode
			) ng
			group by ReportID,MA_LOAI_KCB
			---- t?o table tính ngày ði?u tr?


			select  r.MA_LK, ROW_NUMBER() OVER(ORDER BY r.MA_LK DESC) as STT 
			, p.PatientCode as MA_BN, p.PatientName as HO_TEN,p.CMND as SO_CCCD
			,(case when p.PatientBirthday_TheBHYT is null or len(p.PatientBirthday_TheBHYT) < 1 then concat(SUBSTRING(p.PatientBirthday,7,4),SUBSTRING(p.PatientBirthday,4,2),'0000') when len(p.PatientBirthday_TheBHYT)=4 then concat(p.PatientBirthday_TheBHYT,'00000000') else concat(SUBSTRING(p.PatientBirthday_TheBHYT,7,4),SUBSTRING(p.PatientBirthday_TheBHYT,4,2),SUBSTRING(p.PatientBirthday_TheBHYT,1,2),'0000') end) as NGAY_SINH
			,(case when p.PatientGender = '1' then '1' when p.PatientGender = '0' then '2' else '3' end) as GIOI_TINH
			,'' as NHOM_MAU,qt.MaNuoc_BHYT as MA_QUOCTICH,dt.EThnic_Code as MA_DANTOC
			--,(case when @isXML_4750 =1 then nn.CareerCode_BHYT else SUBSTRING(nn.CareerCode_BHYT,1,2) end) as MA_NGHE_NGHIEP
			,SUBSTRING(nn.CareerCode_BHYT,1,2) as MA_NGHE_NGHIEP
			,[dbo].func_PatientOfAddressFull(p.PatientAddress,px.WardName,'',tt.ProvincialName) as DIA_CHI,tt.ProvincialIDBHYT as MATINH_CU_TRU
			--,qh.DistrictCode_BHYT as MAHUYEN_CU_TRU
			,NULL as MAHUYEN_CU_TRU,px.WardCode_BHYT as MAXA_CU_TRU,p.PatientMobile as DIEN_THOAI
			, r.Serial as MA_THE_BHYT,REPLACE(REPLACE( r.KCBBDCode,'-' ,''),' ','') as MA_DKBD,REPLACE( CONVERT(varchar, r.StartDate, 102),'.','')   as GT_THE_TU,  REPLACE( CONVERT(varchar, r.EndDate, 102),'.','') as GT_THE_DEN
			,'' as NGAY_MIEN_CCT
			--,(case when len(r.NgayMienCungCT)=10 and r.NgayMienCungCT is not null then CONVERT(varchar, convert(date,r.NgayMienCungCT,103), 112) else '' end) as NGAY_MIEN_CCT
			,r.LY_DO_VV,'' as LY_DO_VNT,'' as MA_LY_DO_VNT
			,r.DiagnosisCustom as CHAN_DOAN_VAO
			--,[dbo].func_DiagnosisEnclosedMore_Name(r.ICD10Name_Custom,r.ICD10_KT) as CHAN_DOAN_RV
			,(case when r.ICD10Name_KT<>'' then CONCAT(r.ICD10Name_Custom,';',replace(r.ICD10Name_KT,'^',';')) else r.ICD10Name_Custom end) as CHAN_DOAN_RV
			,r.ICD10_Custom as MA_BENH_CHINH,r.ICD10_KT as MA_BENH_KT,r.MA_BENH_YHCT,'' as MA_PTTT_QT
			,r.MA_DOITUONG_KCB,'' as MA_NOI_DI, r.MA_NOI_DEN
			--,(case when bh.TraiTuyen=1 and bh.DungTuyen_RowID<>-1 and REPLACE(REPLACE( r.KCBBDCode,'-' ,''),' ','')<>@KCBBDCode then REPLACE(r.KCBBDCode,'-','') else '' end) as MA_NOI_DEN
			, r.MATNTT as MA_TAI_NAN, CONVERT(varchar, r.DateInto, 112)+left(REPLACE(CONVERT(varchar, r.DateInto, 108),':',''),4) as NGAY_VAO,'' as NGAY_VAO_NOI_TRU
			,CONVERT(varchar, r.DateOut, 112)+left(REPLACE(CONVERT(varchar, r.DateOut, 108),':',''),4) as NGAY_RA
			,r.GIAY_CHUYEN_TUYEN
			--, (case when r.MA_LOAI_KCB='01' or r.MA_LOAI_KCB='07' or r.MA_LOAI_KCB='09' then 0 when r.MA_LOAI_KCB='02' or r.MA_LOAI_KCB='03' or r.MA_LOAI_KCB='04' or r.MA_LOAI_KCB='06' then DATEDIFF (day, r.DateInto, r.DateOut)+1 else 1 end ) as SO_NGAY_DTRI
			,ndt.SoNgay_DT as SO_NGAY_DTRI
			,r.Treatments as PP_DIEU_TRI,r.IDTreatmentResults as KET_QUA_DTRI, r.MATTRV as MA_LOAI_RV,r.Advices as GHI_CHU, CONVERT(varchar, r.PostingDate, 112)+left(REPLACE(CONVERT(varchar, r.PostingDate, 108),':',''),4) as NGAY_TTOAN
			,( case when (select convert(decimal(18,2),round(sum(rbh.Amount),@Round)) as Amount from ReportBHYTDetail rbh, Items sv, ItemCategory itc, ItemGroup itg, ServiceGroup_BHYT srbh where rbh.ReportID = r.ReportID and sv.ItemCode=rbh.ServiceCode and
			sv.ItemCategoryCode = itc.ItemCategoryCode and itc.GroupCode=itg.GroupCode and srbh.GroupID=itg.GroupID_BHYT and  srbh.Abbreviations = 'THUOCBH' and rbh.ObjectCode = 1
			) is null then 0 else  (select convert(decimal(18,2),round(sum(rbh.Amount),@Round)) as Amount from ReportBHYTDetail rbh, Items sv, ItemCategory itc, ItemGroup itg,ServiceGroup_BHYT srbh where rbh.ReportID = r.ReportID and sv.ItemCode=rbh.ServiceCode and
			sv.ItemCategoryCode = itc.ItemCategoryCode and itc.GroupCode=itg.GroupCode and srbh.GroupID=itg.GroupID_BHYT and  srbh.Abbreviations = 'THUOCBH' and rbh.ObjectCode = 1
			)   end) as T_THUOC,
			( case when (select convert(decimal(18,2),round(sum(rbh.Amount),@Round)) as Amount from ReportBHYTDetail rbh, Items sv, ItemCategory itc, ItemGroup itg, ServiceGroup_BHYT srbh where rbh.ReportID = r.ReportID and sv.ItemCode=rbh.ServiceCode and
			sv.ItemCategoryCode = itc.ItemCategoryCode and itc.GroupCode=itg.GroupCode and srbh.GroupID=itg.GroupID_BHYT and  srbh.Abbreviations = 'VTYTBH' and rbh.ObjectCode = 1
			) is null then 0 else  (select  convert(decimal(18,2),round(sum(rbh.Amount),@Round)) as Amount from ReportBHYTDetail rbh, Items sv, ItemCategory itc, ItemGroup itg,ServiceGroup_BHYT srbh where rbh.ReportID = r.ReportID and sv.ItemCode=rbh.ServiceCode and
			sv.ItemCategoryCode = itc.ItemCategoryCode and itc.GroupCode=itg.GroupCode and srbh.GroupID=itg.GroupID_BHYT and  srbh.Abbreviations = 'VTYTBH' and rbh.ObjectCode = 1
			)   end)as T_VTYT
			,convert(decimal(18,2),round(r.TotalAmount,@Round)) as T_TONGCHI_BV,convert(decimal(18,2),round(r.TotalAmount - r.T_BNTT,@Round)) as T_TONGCHI_BH
			, r.T_BNTT,convert(decimal(18,2),round(r.BNTraBH+r.TotalSYTPay,@Round)) as T_BNCCT
			, convert(decimal(18,2),round(r.BHYTPay,@Round)) as T_BHTT,0 as T_NGUONKHAC, r.T_NGOAIDS as T_BHTT_GDV
			, r.NAM_QT, r.THANG_QT , r.MA_LOAI_KCB
			--,[dbo].func_Department_CKBHYT(RIGHT(r.DepartmentCode,6),',') as MA_KHOA
			,r.MA_KP_XML as MA_KHOA
			, @KCBBDCode as MA_CSKCB, r.MAKV as MA_KHUVUC, r.Weight as CAN_NANG,'' as CAN_NANG_CON,(case when len(r.Ngay_BD_Du5Nam)=10 and r.Ngay_BD_Du5Nam is not null then CONVERT(varchar, convert(date,r.Ngay_BD_Du5Nam,103), 112) else '' end) as NAM_NAM_LIEN_TUC,'' as NGAY_TAI_KHAM
			,r.PatientCode as MA_HSBA,@MA_TTDV as MA_TTDV,'' as DU_PHONG
			from ReportBHYT r 
			--inner join PatientReceive pr on r.PatientReceiveID = pr.PatientReceiveID
			inner join Patients p on r.PatientCode=p.PatientCode 
			inner join BHYT bh on r.PatientReceiveID=bh.PatientReceiveID left join KCBBD kcb on r.KCBBDCode=(kcb.ProvincialIDBHYT+'-'+kcb.KCBBDCode)
			left join Catalog_Provincial tt on r.ProvincialCode=tt.ProvincialCode 
			--left join Catalog_District qh on r.DistrictCode=qh.DistrictCode 
			left join Catalog_Ward px on r.WardCode=px.WardCode 
			left join Catalog_Nationality qt on r.NationalityID = qt.NationalityID left join Catalog_EThnic dt on r.EThnicID = dt.EThnicID left join Career nn on r.CareerCode=nn.CareerCode
			inner join @Table_NgayDT ndt on r.ReportID = ndt.ReportID
			where r.ObjectCode=1 and r.THANG_QT = @THANG_QT and r.NAM_QT = @NAM_QT 
			and r.Cancel = 0 and r.SendFile=@SendFile
		end
	end
	else
	begin
		---- t?o table tính ngày ði?u tr?
		insert into @Table_NgayDT(ReportID,MA_LOAI_KCB,SoNgay_DT)
		select ReportID,MA_LOAI_KCB,max(SoNgay_DT) as SoNgay_DT
		from (
			SELECT distinct r.ReportID,r.MA_LOAI_KCB, 
			CASE WHEN r.MA_LOAI_KCB = '02' or r.MA_LOAI_KCB = '08' THEN
					COUNT(DISTINCT 
							CASE 
								WHEN LEFT(r1.ServiceCode,2) = 'DV'
									 --AND s.ServiceGroupCode <> 'KCB'
								THEN CONVERT(date, r1.NGAY_KQ)
							END
                )
			WHEN (r.MA_LOAI_KCB = '05' or r.MA_LOAI_KCB = '07') and LEFT(r1.ServiceCode,2) = 'TH' THEN max (CONVERT(int,r1.DateOfIssues))
			when r.MA_LOAI_KCB = '01' or r.MA_LOAI_KCB = '09' then 0
			else DATEDIFF (day, r.DateInto, r.DateOut)+1
			END AS SoNgay_DT
			FROM ReportBHYT r 
			JOIN ReportBHYTDetail r1 ON r.ReportID = r1.ReportID
			left join Service s on r1.ServiceCode=s.ServiceCode
			WHERE r.MA_LK in(select ReportID from @TableReportID)
			and r.Cancel = 0 and r.SendFile = @SendFile
			GROUP BY r.ReportID, r.MA_LOAI_KCB,r.DateInto,r.DateOut,r1.ServiceCode
		) ng
		group by ReportID,MA_LOAI_KCB
		---- t?o table tính ngày ði?u tr?

		select  r.MA_LK, ROW_NUMBER() OVER(ORDER BY r.MA_LK DESC) as STT 
		, p.PatientCode as MA_BN, p.PatientName as HO_TEN,p.CMND as SO_CCCD
		,(case when p.PatientBirthday_TheBHYT is null or len(p.PatientBirthday_TheBHYT) < 1 then concat(SUBSTRING(p.PatientBirthday,7,4),SUBSTRING(p.PatientBirthday,4,2),'0000') when len(p.PatientBirthday_TheBHYT)=4 then concat(p.PatientBirthday_TheBHYT,'00000000') else concat(SUBSTRING(p.PatientBirthday_TheBHYT,7,4),SUBSTRING(p.PatientBirthday_TheBHYT,4,2),SUBSTRING(p.PatientBirthday_TheBHYT,1,2),'0000') end) as NGAY_SINH
		,(case when p.PatientGender = '1' then '1' when p.PatientGender = '0' then '2' else '3' end) as GIOI_TINH
		,'' as NHOM_MAU,qt.MaNuoc_BHYT as MA_QUOCTICH,dt.EThnic_Code as MA_DANTOC
		--,(case when @isXML_4750 =1 then nn.CareerCode_BHYT else SUBSTRING(nn.CareerCode_BHYT,1,2) end) as MA_NGHE_NGHIEP
		,SUBSTRING(nn.CareerCode_BHYT,1,2) as MA_NGHE_NGHIEP
		,[dbo].func_PatientOfAddressFull(p.PatientAddress,px.WardName,'',tt.ProvincialName) as DIA_CHI,tt.ProvincialIDBHYT as MATINH_CU_TRU
		--,qh.DistrictCode_BHYT as MAHUYEN_CU_TRU
		,NULL as MAHUYEN_CU_TRU,px.WardCode_BHYT as MAXA_CU_TRU,p.PatientMobile as DIEN_THOAI
		, r.Serial as MA_THE_BHYT,REPLACE(REPLACE( r.KCBBDCode,'-' ,''),' ','') as MA_DKBD,REPLACE( CONVERT(varchar, r.StartDate, 102),'.','')   as GT_THE_TU,  REPLACE( CONVERT(varchar, r.EndDate, 102),'.','') as GT_THE_DEN
		,'' as NGAY_MIEN_CCT
		--,(case when len(r.NgayMienCungCT)=10 and r.NgayMienCungCT is not null then CONVERT(varchar, convert(date,r.NgayMienCungCT,103), 112) else '' end) as NGAY_MIEN_CCT
		,r.LY_DO_VV,'' as LY_DO_VNT,'' as MA_LY_DO_VNT
		,r.DiagnosisCustom as CHAN_DOAN_VAO
		--,[dbo].func_DiagnosisEnclosedMore_Name(r.ICD10Name_Custom,r.ICD10_KT) as CHAN_DOAN_RV
		,(case when r.ICD10Name_KT<>'' then CONCAT(r.ICD10Name_Custom,';',replace(r.ICD10Name_KT,'^',';')) else r.ICD10Name_Custom end) as CHAN_DOAN_RV
		,r.ICD10_Custom as MA_BENH_CHINH,r.ICD10_KT as MA_BENH_KT,r.MA_BENH_YHCT,'' as MA_PTTT_QT
		,r.MA_DOITUONG_KCB,'' as MA_NOI_DI, r.MA_NOI_DEN
		--,(case when bh.TraiTuyen=1 and bh.DungTuyen_RowID<>-1 and REPLACE(REPLACE( r.KCBBDCode,'-' ,''),' ','')<>@KCBBDCode then REPLACE(r.KCBBDCode,'-','') else '' end) as MA_NOI_DEN
		, r.MATNTT as MA_TAI_NAN, CONVERT(varchar, r.DateInto, 112)+left(REPLACE(CONVERT(varchar, r.DateInto, 108),':',''),4) as NGAY_VAO,'' as NGAY_VAO_NOI_TRU
		,CONVERT(varchar, r.DateOut, 112)+left(REPLACE(CONVERT(varchar, r.DateOut, 108),':',''),4) as NGAY_RA
		,r.GIAY_CHUYEN_TUYEN
		--, (case when r.MA_LOAI_KCB='01' or r.MA_LOAI_KCB='07' or r.MA_LOAI_KCB='09' then 0 when r.MA_LOAI_KCB='02' or r.MA_LOAI_KCB='03' or r.MA_LOAI_KCB='04' or r.MA_LOAI_KCB='06' then DATEDIFF (day, r.DateInto, r.DateOut)+1 else 1 end ) as SO_NGAY_DTRI
		,ndt.SoNgay_DT as SO_NGAY_DTRI
		,r.Treatments as PP_DIEU_TRI,r.IDTreatmentResults as KET_QUA_DTRI, r.MATTRV as MA_LOAI_RV,r.Advices as GHI_CHU, CONVERT(varchar, r.PostingDate, 112)+left(REPLACE(CONVERT(varchar, r.PostingDate, 108),':',''),4) as NGAY_TTOAN
		,( case when (select convert(decimal(18,2),round(sum(rbh.Amount),@Round)) as Amount from ReportBHYTDetail rbh, Items sv, ItemCategory itc, ItemGroup itg, ServiceGroup_BHYT srbh where rbh.ReportID = r.ReportID and sv.ItemCode=rbh.ServiceCode and
		sv.ItemCategoryCode = itc.ItemCategoryCode and itc.GroupCode=itg.GroupCode and srbh.GroupID=itg.GroupID_BHYT and  srbh.Abbreviations = 'THUOCBH' and rbh.ObjectCode = 1
		) is null then 0 else  (select convert(decimal(18,2),round(sum(rbh.Amount),@Round)) as Amount from ReportBHYTDetail rbh, Items sv, ItemCategory itc, ItemGroup itg,ServiceGroup_BHYT srbh where rbh.ReportID = r.ReportID and sv.ItemCode=rbh.ServiceCode and
		sv.ItemCategoryCode = itc.ItemCategoryCode and itc.GroupCode=itg.GroupCode and srbh.GroupID=itg.GroupID_BHYT and  srbh.Abbreviations = 'THUOCBH' and rbh.ObjectCode = 1
		)   end) as T_THUOC,
		( case when (select convert(decimal(18,2),round(sum(rbh.Amount),@Round)) as Amount from ReportBHYTDetail rbh, Items sv, ItemCategory itc, ItemGroup itg, ServiceGroup_BHYT srbh where rbh.ReportID = r.ReportID and sv.ItemCode=rbh.ServiceCode and
		sv.ItemCategoryCode = itc.ItemCategoryCode and itc.GroupCode=itg.GroupCode and srbh.GroupID=itg.GroupID_BHYT and  srbh.Abbreviations = 'VTYTBH' and rbh.ObjectCode = 1
		) is null then 0 else  (select  convert(decimal(18,2),round(sum(rbh.Amount),@Round)) as Amount from ReportBHYTDetail rbh, Items sv, ItemCategory itc, ItemGroup itg,ServiceGroup_BHYT srbh where rbh.ReportID = r.ReportID and sv.ItemCode=rbh.ServiceCode and
		sv.ItemCategoryCode = itc.ItemCategoryCode and itc.GroupCode=itg.GroupCode and srbh.GroupID=itg.GroupID_BHYT and  srbh.Abbreviations = 'VTYTBH' and rbh.ObjectCode = 1
		)   end)as T_VTYT
		,convert(decimal(18,2),round(r.TotalAmount,@Round)) as T_TONGCHI_BV,convert(decimal(18,2),round(r.TotalAmount - r.T_BNTT,@Round)) as T_TONGCHI_BH
		, r.T_BNTT,convert(decimal(18,2),round(r.BNTraBH+r.TotalSYTPay,@Round)) as T_BNCCT
		, convert(decimal(18,2),round(r.BHYTPay,@Round)) as T_BHTT,0 as T_NGUONKHAC, r.T_NGOAIDS as T_BHTT_GDV
		, r.NAM_QT, r.THANG_QT , r.MA_LOAI_KCB
		--,[dbo].func_Department_CKBHYT(RIGHT(r.DepartmentCode,6),',') as MA_KHOA
		,r.MA_KP_XML as MA_KHOA
		, @KCBBDCode as MA_CSKCB, r.MAKV as MA_KHUVUC, r.Weight as CAN_NANG,'' as CAN_NANG_CON,(case when len(r.Ngay_BD_Du5Nam)=10 and r.Ngay_BD_Du5Nam is not null then CONVERT(varchar, convert(date,r.Ngay_BD_Du5Nam,103), 112) else '' end) as NAM_NAM_LIEN_TUC,'' as NGAY_TAI_KHAM
		,r.PatientCode as MA_HSBA,@MA_TTDV as MA_TTDV,'' as DU_PHONG
		from ReportBHYT r 
		--inner join PatientReceive pr on r.PatientReceiveID = pr.PatientReceiveID
		inner join Patients p on r.PatientCode=p.PatientCode 
		inner join BHYT bh on r.PatientReceiveID=bh.PatientReceiveID left join KCBBD kcb on r.KCBBDCode=(kcb.ProvincialIDBHYT+'-'+kcb.KCBBDCode)
		left join Catalog_Provincial tt on r.ProvincialCode=tt.ProvincialCode 
		--left join Catalog_District qh on r.DistrictCode=qh.DistrictCode 
		left join Catalog_Ward px on r.WardCode=px.WardCode 
		left join Catalog_Nationality qt on r.NationalityID = qt.NationalityID left join Catalog_EThnic dt on r.EThnicID = dt.EThnicID left join Career nn on r.CareerCode=nn.CareerCode
		inner join @Table_NgayDT ndt on r.ReportID = ndt.ReportID
		where r.ObjectCode=1 and r.MA_LK in(select ReportID from @TableReportID) and r.Cancel = 0 
		and r.SendFile=@SendFile
		
	end
end

GO


