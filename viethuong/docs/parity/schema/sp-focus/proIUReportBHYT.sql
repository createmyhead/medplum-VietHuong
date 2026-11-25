-- >>> [dbo].[proIUReportBHYT] (SQL_STORED_PROCEDURE)

CREATE procedure [dbo].[proIUReportBHYT]
(
	@ReportID varchar(25),@BHYTPay decimal(18, 4),@PatientPay decimal(18, 4),@Exemptions decimal(18, 4),
	@TotalAmount decimal(18, 4),@EmployeeCode varchar(50),@PatientCode varchar(50),@TotalReal decimal(18, 4),@RateExemptions decimal(18, 4),
	@RateSurcharge decimal(18, 4),@TotalSurcharge decimal(18, 4),@ShiftWork char(2),@DateInto datetime,@DateOut datetime,@DepartmentCode varchar(50),
	@Symptoms nvarchar(max),@Advices nvarchar(200),@Treatments nvarchar(200),@TackleCode int,@ICD10 varchar(20),@ICD10More varchar(100),
	@DiagnosisCustom nvarchar(max),@AppointmentDate varchar(15),@AppointmentContent nvarchar(150),
	@Pulse varchar(5),@Temperature varchar(5),@BloodPressure varchar(5),@BloodPressure1 varchar(5),@Weight varchar (5),@Hight varchar(5),@Breath varchar(5),
	@Serial varchar(20),@StartDate date,@EndDate date,@KCBBDCode varchar(10),@TraiTuyen int,@Serial01 varchar(5),@Serial02 varchar(5),
	@Serial03 varchar(5),@Serial04 varchar(5),@Serial05 varchar(5),@Serial06 varchar(5), @ReferralPaper int, @RateBHYT int, @ObjectCode int,@DateIntoEdit datetime ,
	@MATNTT int , @MATTRV int , @IDTreatmentResults int,@Capcuu int,@TongBH decimal(18, 4),@BNTraBH decimal(18, 4),@ICD10_Custom varchar(20)='',@ICD10Name_Custom nvarchar(500)='',
	@TotalSYTPay decimal(18,4),@RateBHYT_Pay int,@Rate_SYT int,@CashierCode varchar(20)='',@PostingDate datetime=getdate,@PatientReceiveID decimal(25,0),@EmployeeCodeDoctor varchar(15)='',
	@Ngay_BD_Du5Nam varchar(15)='',
	@EThnicID int =-1, @CareerCode varchar(10)='',@NationalityID int=-1,@ProvincialCode varchar(3)='',@DistrictCode varchar(5)='',@WardCode varchar(8)='',@PatientAddress nvarchar(1000) ='',
	@MAKV nvarchar(5)='', @NgayMienCungCT varchar(10)='',@PostingDate_KB datetime = getdate,@Ma_NoiChuyenDi varchar(5)='',@Ma_QuyenLoi nvarchar(25)='',@ICD10_KT nvarchar(100)='',
	@ReferenceCode varchar(25)='',@HS_KB int =2,@ICD10Name_KT nvarchar(max)='', @MA_DOITUONG_KCB varchar (5)='', @MA_LOAI_KCB varchar (2)='', @LY_DO_VV nvarchar (250)='', @EmployeeCodeDoctor_KL varchar(15)=null
	,@EmployeeCode_TTDV varchar(15)=null
	,@RowIDResult varchar(20) output
)
as
begin
	declare @RowIDTemp varchar(20)=''
	set @RowIDTemp=(SELECT CONVERT(char(8),GETDATE(),112) + REPLACE(CONVERT(VARCHAR(15),GETDATE(),114),':',''))
	declare @MA_LK varchar(25)=(select isnull(MA_LK,'') from PatientReceive where PatientReceiveID=@PatientReceiveID)
	if(len(@MA_LK)<1 or @MA_LK is null)
		set @MA_LK = (select REPLACE(ReferenceCode,'DKKB','') from PatientReceive where PatientReceiveID=@PatientReceiveID)
	if(len(@MA_LK)<1 or @MA_LK is null)
		set @MA_LK = @RowIDTemp

	declare @BHYTUnderPrice numeric(18,2)=0
	declare @BHYTOnPrice numeric(18,2)=0
	select @BHYTUnderPrice=BHYTUnderPrice,@BHYTOnPrice=BHYTOnPrice from BHYTParameters where RowID=1
	declare @isThanhToanDot int = 0
	if exists(select sg.PatientCode from ServiceMap_ThanhToanDot sm inner join SuggestedServiceReceipt sg on sm.ServiceCode=sg.ServiceCode where sg.PatientCode=@PatientCode and sg.RefID=@PatientReceiveID and sm.Status_=0)
		set @isThanhToanDot = 1
	declare @MA_BENH_YHCT nvarchar (255)=''
	set @MA_BENH_YHCT = (select dbo.func_GetALL_ICD10_ICD10KT_Medical_YHCT_ForBV01(@PatientReceiveID))
	---- xy ly lay ma chuyen di, và s? gi?y chuy?n tuy?n
	declare @MA_NOI_DEN varchar(5)=''
	declare @GIAY_CHUYEN_TUYEN nvarchar(50)=''
	if exists (select top(1) PatientReceiveID from HospitalTransfer where PatientReceiveID=@PatientReceiveID)
	begin
		select top(1) @MA_NOI_DEN=HospitalTransfer_Code,@GIAY_CHUYEN_TUYEN=(concat(NumberTransfer,'/',YEAR(WorkDate),'/',N'PCCSKBCB')) from HospitalTransfer where PatientReceiveID=@PatientReceiveID
	end

	set @HS_KB = convert(smallint,@MA_LOAI_KCB)
	if(len(ISNULL(@EmployeeCode_TTDV,''))<1)
		set @EmployeeCode_TTDV = (select EmployeeCode_TTDV from ClinicInformation where ClinicCode=1)
	----
	--set @ReportID = (
	--	Select top(1) rp.ReportID from ReportBHYT rp inner join ReportBHYTDetail rp1 on rp.ReportID=rp1.ReportID
	--	where CONVERT(date,rp.DateOut,103)=CONVERT(date,@DateOut,103) and rp.Cancel=0 
	--	and rp.PatientCode=@PatientCode and rp1.PatientReceiveID=convert(varchar(25),@PatientReceiveID)
	--	group by rp.ReportID
	--	)
	if(@Capcuu=1)
	begin
		set @TraiTuyen = 0
		set @ReferralPaper = 0
	end
	
	if exists(select PatientCode from ReportBHYT where ReportID=@ReportID and Cancel=0)
		begin
			update ReportBHYT set BHYTPay=@BHYTPay,PatientPay=@PatientPay,Exemptions=@Exemptions,TotalAmount=@TotalAmount,EmployeeCode=@EmployeeCode,
			TotalReal=@TotalReal,RateExemptions=@RateExemptions,RateSurcharge=@RateSurcharge,TotalSurcharge=@TotalSurcharge,ShiftWork=@ShiftWork,
			DateInto=@DateIntoEdit,DateOut=@DateOut,DepartmentCode=@DepartmentCode,Symptoms=@Symptoms,Advices=@Advices,Treatments=@Treatments,TackleCode=@TackleCode,
			ICD10=@ICD10,ICD10More=@ICD10More,DiagnosisCustom=@DiagnosisCustom,AppointmentDate=@AppointmentDate,AppointmentContent=@AppointmentContent,
			Pulse=@Pulse,Temperature=@Temperature,BloodPressure=@BloodPressure,BloodPressure1=@BloodPressure1,[Weight]=@Weight,Hight=@Hight,Breath=@Breath,
			Serial=@Serial,StartDate=@StartDate,EndDate=@EndDate,KCBBDCode=@KCBBDCode,TraiTuyen=@TraiTuyen,Serial01=@Serial01,Serial02=@Serial02,
			Serial03=@Serial03,Serial04=@Serial04,Serial05=@Serial05,Serial06=@Serial06,ReferralPaper=@ReferralPaper,RateBHYT=@RateBHYT,ObjectCode=@ObjectCode,
			MATNTT=@MATNTT,MATTRV=@MATTRV,IDTreatmentResults=@IDTreatmentResults,Capcuu = @Capcuu,TongBH=@TongBH,BNTraBH=@BNTraBH,ICD10_Custom=@ICD10_Custom,ICD10Name_Custom=@ICD10Name_Custom
			,TotalSYTPay=@TotalSYTPay,RateBHYT_Pay=@RateBHYT_Pay,Rate_SYT=@Rate_SYT,CashierCode=@CashierCode,PostingDate=@PostingDate,IUDate=getdate(),THANG_QT=month(@DateOut),NAM_QT=year(@DateOut),EmployeeCodeDoctor=@EmployeeCodeDoctor
			,BHYTUnderPrice=@BHYTUnderPrice,BHYTOnPrice=@BHYTOnPrice,Ngay_BD_Du5Nam=@Ngay_BD_Du5Nam
			,EThnicID=@EThnicID, CareerCode=@CareerCode,NationalityID=@NationalityID,ProvincialCode=@ProvincialCode,DistrictCode=@DistrictCode,WardCode=@WardCode,PatientAddress=@PatientAddress
			,MAKV=@MAKV,NgayMienCungCT=@NgayMienCungCT,PostingDate_KB=@PostingDate_KB,Ma_NoiChuyenDi=@Ma_NoiChuyenDi,Ma_QuyenLoi=@Ma_QuyenLoi,ICD10_KT=@ICD10_KT
			--,PatientReceiveID=@PatientReceiveID,ReferenceCode=@ReferenceCode
			,HS_KB=@HS_KB,ICD10Name_KT=@ICD10Name_KT
			,MA_DOITUONG_KCB=@MA_DOITUONG_KCB,MA_LOAI_KCB=@MA_LOAI_KCB,LY_DO_VV=@LY_DO_VV,MA_BENH_YHCT=@MA_BENH_YHCT,MA_NOI_DEN=@MA_NOI_DEN,GIAY_CHUYEN_TUYEN=@GIAY_CHUYEN_TUYEN
			,EmployeeCodeDoctor_KL=@EmployeeCodeDoctor_KL
			,EmployeeCode_TTDV=@EmployeeCode_TTDV
			where ReportID=@ReportID and PatientCode=@PatientCode
			set @RowIDResult = @ReportID
		end
	else
	begin
		if exists(select a.PatientCode from ReportBHYT a inner join ReportBHYTDetail b on a.ReportID = b.ReportID 
		where a.PatientCode=@PatientCode and b.PatientReceiveID=@PatientReceiveID and a.Cancel =0 --and a.SendFile<>2
		) and @isThanhToanDot=1
		begin
			update ReportBHYT set Cancel=1 from ReportBHYT a inner join ReportBHYTDetail b on a.ReportID = b.ReportID where a.PatientCode=@PatientCode and b.PatientReceiveID=@PatientReceiveID and a.Cancel =0 --and a.SendFile<>2
			--set @RowIDTemp=(SELECT CONVERT(char(8),GETDATE(),112) + REPLACE(CONVERT(VARCHAR(15),GETDATE(),114),':',''))
			set @RowIDResult = @RowIDTemp

			insert into ReportBHYT(BHYTPay,PatientPay,Exemptions,TotalAmount,EmployeeCode,TotalReal,RateExemptions,RateSurcharge,TotalSurcharge,ShiftWork,DateInto,DateOut,DepartmentCode,
			Symptoms,Advices,Treatments,TackleCode,ICD10,ICD10More,DiagnosisCustom,AppointmentDate,AppointmentContent,Pulse,Temperature,BloodPressure,BloodPressure1,Weight,Hight,Breath,
			Serial,StartDate,EndDate,KCBBDCode,TraiTuyen,Serial01,Serial02,Serial03,Serial04,Serial05,Serial06,ReferralPaper,PatientCode,ReportID,PostingDate,RateBHYT,ObjectCode,MATNTT,MATTRV,IDTreatmentResults,Capcuu,TongBH,BNTraBH,ICD10_Custom,ICD10Name_Custom,TotalSYTPay,RateBHYT_Pay,Rate_SYT,CashierCode,SendFile,THANG_QT,NAM_QT,EmployeeCodeDoctor,BHYTUnderPrice,BHYTOnPrice,Ngay_BD_Du5Nam
			,EThnicID, CareerCode,NationalityID,ProvincialCode,DistrictCode,WardCode,PatientAddress,MAKV,NgayMienCungCT,PostingDate_KB,Ma_NoiChuyenDi,Ma_QuyenLoi,ICD10_KT,PatientReceiveID,ReferenceCode,HS_KB,ICD10Name_KT,MA_LK,MA_DOITUONG_KCB,MA_LOAI_KCB,LY_DO_VV,MA_BENH_YHCT,MA_NOI_DEN,GIAY_CHUYEN_TUYEN,EmployeeCodeDoctor_KL
			)
			values(@BHYTPay,@PatientPay,@Exemptions,@TotalAmount,@EmployeeCode,@TotalReal,@RateExemptions,@RateSurcharge,@TotalSurcharge,@ShiftWork,@DateIntoEdit,@DateOut,@DepartmentCode,
			@Symptoms,@Advices,@Treatments,@TackleCode,@ICD10,@ICD10More,@DiagnosisCustom,@AppointmentDate,@AppointmentContent,@Pulse,@Temperature,@BloodPressure,@BloodPressure1,@Weight,@Hight,@Breath,
			@Serial,@StartDate,@EndDate,@KCBBDCode,@TraiTuyen,@Serial01,@Serial02,@Serial03,@Serial04,@Serial05,@Serial06,@ReferralPaper,@PatientCode,@RowIDTemp,@PostingDate,@RateBHYT,@ObjectCode,@MATNTT,@MATTRV,@IDTreatmentResults,@Capcuu,@TongBH,@BNTraBH,@ICD10_Custom,@ICD10Name_Custom,@TotalSYTPay,@RateBHYT_Pay,@Rate_SYT,@CashierCode,0,month(@DateOut),year(@DateOut),@EmployeeCodeDoctor,@BHYTUnderPrice,@BHYTOnPrice,@Ngay_BD_Du5Nam
			,@EThnicID, @CareerCode,@NationalityID,@ProvincialCode,@DistrictCode,@WardCode,@PatientAddress,@MAKV,@NgayMienCungCT,@PostingDate_KB,@Ma_NoiChuyenDi,@Ma_QuyenLoi,@ICD10_KT,@PatientReceiveID,@ReferenceCode,@HS_KB,@ICD10Name_KT,@MA_LK,@MA_DOITUONG_KCB,@MA_LOAI_KCB,@LY_DO_VV,@MA_BENH_YHCT,@MA_NOI_DEN,@GIAY_CHUYEN_TUYEN,@EmployeeCodeDoctor_KL
			)
		end
		else if not exists(select a.PatientCode from ReportBHYT a inner join ReportBHYTDetail b on a.ReportID = b.ReportID where a.PatientCode=@PatientCode and b.PatientReceiveID=@PatientReceiveID and a.Cancel =0)
		begin
			--update ReportBHYT set Cancel=1 from ReportBHYT a inner join ReportBHYTDetail b on a.ReportID = b.ReportID where a.PatientCode=@PatientCode and b.PatientReceiveID=@PatientReceiveID and a.Cancel =0 and a.SendFile=0
			--set @RowIDTemp =(SELECT CONVERT(char(8),GETDATE(),112)+ CONVERT(varchar(2),(DATEPART(hour,GETDATE()))) + convert(varchar(2),DATEPART(mi,GETDATE())) + CONVERT(varchar(2),DATEPART(ss,GETDATE())) + CONVERT(varchar(4),DATEPART(millisecond,GETDATE())))
			set @RowIDResult = @RowIDTemp

			insert into ReportBHYT(BHYTPay,PatientPay,Exemptions,TotalAmount,EmployeeCode,TotalReal,RateExemptions,RateSurcharge,TotalSurcharge,ShiftWork,DateInto,DateOut,DepartmentCode,
			Symptoms,Advices,Treatments,TackleCode,ICD10,ICD10More,DiagnosisCustom,AppointmentDate,AppointmentContent,Pulse,Temperature,BloodPressure,BloodPressure1,Weight,Hight,Breath,
			Serial,StartDate,EndDate,KCBBDCode,TraiTuyen,Serial01,Serial02,Serial03,Serial04,Serial05,Serial06,ReferralPaper,PatientCode,ReportID,PostingDate,RateBHYT,ObjectCode,MATNTT,MATTRV,IDTreatmentResults,Capcuu,TongBH,BNTraBH,ICD10_Custom,ICD10Name_Custom,TotalSYTPay,RateBHYT_Pay,Rate_SYT,CashierCode,SendFile,THANG_QT,NAM_QT,EmployeeCodeDoctor,BHYTUnderPrice,BHYTOnPrice,Ngay_BD_Du5Nam
			,EThnicID, CareerCode,NationalityID,ProvincialCode,DistrictCode,WardCode,PatientAddress,MAKV,NgayMienCungCT,PostingDate_KB,Ma_NoiChuyenDi,Ma_QuyenLoi,ICD10_KT,PatientReceiveID,ReferenceCode,HS_KB,ICD10Name_KT,MA_LK,MA_DOITUONG_KCB,MA_LOAI_KCB,LY_DO_VV,MA_BENH_YHCT,MA_NOI_DEN,GIAY_CHUYEN_TUYEN,EmployeeCodeDoctor_KL
			)
			values(@BHYTPay,@PatientPay,@Exemptions,@TotalAmount,@EmployeeCode,@TotalReal,@RateExemptions,@RateSurcharge,@TotalSurcharge,@ShiftWork,@DateIntoEdit,@DateOut,@DepartmentCode,
			@Symptoms,@Advices,@Treatments,@TackleCode,@ICD10,@ICD10More,@DiagnosisCustom,@AppointmentDate,@AppointmentContent,@Pulse,@Temperature,@BloodPressure,@BloodPressure1,@Weight,@Hight,@Breath,
			@Serial,@StartDate,@EndDate,@KCBBDCode,@TraiTuyen,@Serial01,@Serial02,@Serial03,@Serial04,@Serial05,@Serial06,@ReferralPaper,@PatientCode,@RowIDTemp,@PostingDate,@RateBHYT,@ObjectCode,@MATNTT,@MATTRV,@IDTreatmentResults,@Capcuu,@TongBH,@BNTraBH,@ICD10_Custom,@ICD10Name_Custom,@TotalSYTPay,@RateBHYT_Pay,@Rate_SYT,@CashierCode,0,month(@DateOut),year(@DateOut),@EmployeeCodeDoctor,@BHYTUnderPrice,@BHYTOnPrice,@Ngay_BD_Du5Nam
			,@EThnicID, @CareerCode,@NationalityID,@ProvincialCode,@DistrictCode,@WardCode,@PatientAddress,@MAKV,@NgayMienCungCT,@PostingDate_KB,@Ma_NoiChuyenDi,@Ma_QuyenLoi,@ICD10_KT,@PatientReceiveID,@ReferenceCode,@HS_KB,@ICD10Name_KT,@MA_LK,@MA_DOITUONG_KCB,@MA_LOAI_KCB,@LY_DO_VV,@MA_BENH_YHCT,@MA_NOI_DEN,@GIAY_CHUYEN_TUYEN,@EmployeeCodeDoctor_KL
			)
		end
		else if not exists( select PatientCode from ReportBHYT where PatientCode=@PatientCode and CONVERT(date,DateOut,103)=CONVERT(date,@DateOut,103) and Cancel =0)
		begin
			--set @RowIDTemp =(SELECT CONVERT(char(8),GETDATE(),112)+ CONVERT(varchar(2),(DATEPART(hour,GETDATE()))) + convert(varchar(2),DATEPART(mi,GETDATE())) + CONVERT(varchar(2),DATEPART(ss,GETDATE())) + CONVERT(varchar(4),DATEPART(millisecond,GETDATE())))
			set @RowIDTemp=(SELECT CONVERT(char(8),GETDATE(),112) + REPLACE(CONVERT(VARCHAR(15),GETDATE(),114),':',''))
			set @RowIDResult = @RowIDTemp

			insert into ReportBHYT(BHYTPay,PatientPay,Exemptions,TotalAmount,EmployeeCode,TotalReal,RateExemptions,RateSurcharge,TotalSurcharge,ShiftWork,DateInto,DateOut,DepartmentCode,
			Symptoms,Advices,Treatments,TackleCode,ICD10,ICD10More,DiagnosisCustom,AppointmentDate,AppointmentContent,Pulse,Temperature,BloodPressure,BloodPressure1,Weight,Hight,Breath,
			Serial,StartDate,EndDate,KCBBDCode,TraiTuyen,Serial01,Serial02,Serial03,Serial04,Serial05,Serial06,ReferralPaper,PatientCode,ReportID,PostingDate,RateBHYT,ObjectCode,MATNTT,MATTRV,IDTreatmentResults,Capcuu,TongBH,BNTraBH,ICD10_Custom,ICD10Name_Custom,TotalSYTPay,RateBHYT_Pay,Rate_SYT,CashierCode,SendFile,THANG_QT,NAM_QT,EmployeeCodeDoctor,BHYTUnderPrice,BHYTOnPrice,Ngay_BD_Du5Nam
			,EThnicID, CareerCode,NationalityID,ProvincialCode,DistrictCode,WardCode,PatientAddress,MAKV,NgayMienCungCT,PostingDate_KB,Ma_NoiChuyenDi,Ma_QuyenLoi,ICD10_KT,PatientReceiveID,ReferenceCode,HS_KB,ICD10Name_KT,MA_LK,MA_DOITUONG_KCB,MA_LOAI_KCB,LY_DO_VV,MA_BENH_YHCT,MA_NOI_DEN,GIAY_CHUYEN_TUYEN,EmployeeCodeDoctor_KL
			)
			values(@BHYTPay,@PatientPay,@Exemptions,@TotalAmount,@EmployeeCode,@TotalReal,@RateExemptions,@RateSurcharge,@TotalSurcharge,@ShiftWork,@DateIntoEdit,@DateOut,@DepartmentCode,
			@Symptoms,@Advices,@Treatments,@TackleCode,@ICD10,@ICD10More,@DiagnosisCustom,@AppointmentDate,@AppointmentContent,@Pulse,@Temperature,@BloodPressure,@BloodPressure1,@Weight,@Hight,@Breath,
			@Serial,@StartDate,@EndDate,@KCBBDCode,@TraiTuyen,@Serial01,@Serial02,@Serial03,@Serial04,@Serial05,@Serial06,@ReferralPaper,@PatientCode,@RowIDTemp,@PostingDate,@RateBHYT,@ObjectCode,@MATNTT,@MATTRV,@IDTreatmentResults,@Capcuu,@TongBH,@BNTraBH,@ICD10_Custom,@ICD10Name_Custom,@TotalSYTPay,@RateBHYT_Pay,@Rate_SYT,@CashierCode,0,month(@DateOut),year(@DateOut),@EmployeeCodeDoctor,@BHYTUnderPrice,@BHYTOnPrice,@Ngay_BD_Du5Nam
			,@EThnicID, @CareerCode,@NationalityID,@ProvincialCode,@DistrictCode,@WardCode,@PatientAddress,@MAKV,@NgayMienCungCT,@PostingDate_KB,@Ma_NoiChuyenDi,@Ma_QuyenLoi,@ICD10_KT,@PatientReceiveID,@ReferenceCode,@HS_KB,@ICD10Name_KT,@MA_LK,@MA_DOITUONG_KCB,@MA_LOAI_KCB,@LY_DO_VV,@MA_BENH_YHCT,@MA_NOI_DEN,@GIAY_CHUYEN_TUYEN,@EmployeeCodeDoctor_KL
			)
		end
		else
			set @RowIDResult='BV01'
		if (@isThanhToanDot=1)
		begin
			update ReportBHYT set Cancel=1,EmployeeCodeCancel=@EmployeeCode 
			from ReportBHYT rpt inner join ReportBHYTDetail rpt1 on rpt.ReportID=rpt1.ReportID
			where rpt.PatientCode=@PatientCode and rpt1.PatientReceiveID=@PatientReceiveID and rpt.ReportID not in(@RowIDResult) and rpt.SendFile<>2 and rpt.Cancel =0
		end
		--update PatientReceive set Reason=@LY_DO_VV where PatientCode=@PatientCode and PatientReceiveID=@PatientReceiveID and Reason<>@LY_DO_VV
		update PatientReceive set MA_DOITUONG_KCB=@MA_DOITUONG_KCB where PatientCode=@PatientCode and PatientReceiveID=@PatientReceiveID and MA_DOITUONG_KCB<>@MA_DOITUONG_KCB
		update PatientReceive set MA_LOAI_KCB=@MA_LOAI_KCB where PatientCode=@PatientCode and PatientReceiveID=@PatientReceiveID and MA_LOAI_KCB<>@MA_LOAI_KCB
		--update PatientReceive set MA_LK=@MA_LK where PatientCode=@PatientCode and PatientReceiveID=@PatientReceiveID and (MA_LK<>@MA_LK or MA_LK is null)

		if(len(@ReportID)<1)
			set @ReportID = @RowIDTemp
		update ReportBHYT set SoNgay_DT= DATEDIFF (day, DateInto, DateOut)+1,EmployeeCode_TTDV=@EmployeeCode_TTDV where ReportID=@ReportID

	end
end

GO


