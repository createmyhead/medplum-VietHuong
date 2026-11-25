-- >>> [dbo].[pro_Ins_ThuChi] (SQL_STORED_PROCEDURE)
create procedure [dbo].[pro_Ins_ThuChi]
(
	@codes varchar(max),
	@fullname nvarchar(max),
	@name nvarchar(max),
	@danhmucid int
)
as
begin
	if exists(select codes from ThuChiChiTiet where codes=@codes)
	begin
		update ThuChiChiTiet set fullname=@fullname, name=@name, danhmucid=@danhmucid where codes=@codes
	end
	else
	begin
		insert into ThuChiChiTiet (codes,fullname,name,danhmucid) values(@codes,@fullname,@name,@danhmucid)
	end
end




GO


