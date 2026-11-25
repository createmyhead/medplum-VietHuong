-- >>> [dbo].[p_130_checkin] (SQL_STORED_PROCEDURE)

CREATE procedure [dbo].[p_130_checkin]
(
	@fromDate date,
	@toDate date,
	@isSend bit = 0
)
as
begin
	--,FORMAT(CAST(pr.CreateDate), N'yyyyMMddHHmm') as NGAY_VAO
	declare @KCBBDCode varchar(15) =  (select top(1) REPLACE(REPLACE( KCBBDCode,'-' ,''),' ','')  from ClinicInformation)
	select  pr.MA_LK, ROW_NUMBER() OVER(ORDER BY pr.MA_LK DESC) as STT 
	, p.PatientCode as MA_BN, p.PatientName as HO_TEN,p.CMND as SO_CCCD, concat(SUBSTRING(PatientBirthday,7,4),SUBSTRING(PatientBirthday,4,2),SUBSTRING(PatientBirthday,1,2),'0000')  as NGAY_SINH ,(case when p.PatientGender = '1' then '1' when p.PatientGender = '0' then '2' else '3' end) GIOI_TINH
	, bh.Serial as MA_THE_BHYT
	,REPLACE(REPLACE( bh.KCBBDCodeFull,'-' ,''),' ','') as MA_DKBD,REPLACE( CONVERT(varchar, bh.StartDate, 102),'.','')   as GT_THE_TU,  REPLACE( CONVERT(varchar, bh.EndDate, 102),'.','') as GT_THE_DEN
	,pr.MA_DOITUONG_KCB,FORMAT(pr.CreateDate, 'yyyyMMddHHmm') as NGAY_VAO
	,'' as NGAY_VAO_NOI_TRU,'' as LY_DO_VNT,'' as MA_LY_DO_VNT
	,pr.MA_LOAI_KCB, @KCBBDCode as MA_CSKCB,s.MaDK_BHYT as MA_DICH_VU,s.ServiceName_BHYT as TEN_DICH_VU,'' as MA_THUOC,'' as TEN_THUOC,'' as MA_VAT_TU,'' as TEN_VAT_TU
	--,FORMAT(sg.WorkDateDone, 'yyyyMMddHHmm') as NGAY_YL
	,FORMAT(isnull(sg.WorkDateDone_BD,sg.WorkDateDone), 'yyyyMMddHHmm') as NGAY_YL
	,'' as DU_PHONG
	from PatientReceive pr inner join Patients p on pr.PatientCode=p.PatientCode inner join BHYT bh on pr.PatientReceiveID=bh.PatientReceiveID
	left join KCBBD kcb on bh.KCBBDCode=(kcb.ProvincialIDBHYT+'-'+kcb.KCBBDCode)
	inner join MedicalRecord m on pr.PatientReceiveID = m.PatientReceiveID inner join SuggestedServiceReceipt sg on m.ReceiptID=sg.ReceiptID
	inner join Service s on sg.ServiceCode = s.ServiceCode
	where convert(date,pr.CreateDate, 102) between @fromDate and @toDate and sg.RateBHYT = 100 and pr.isSendGD_CheckIn=@isSend
	--where pr.PatientReceiveID=@PatientReceiveID and m.MedicalRecordCode=@MedicalRecordCode
end

GO


