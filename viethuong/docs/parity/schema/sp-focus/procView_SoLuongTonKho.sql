-- >>> [dbo].[procView_SoLuongTonKho] (SQL_STORED_PROCEDURE)
Create proc procView_SoLuongTonKho
(
	@RepositoryCode varchar(15),
	@ItemCode varchar(50) =''
)
as
begin
	declare @FromDate datetime =getdate()
	if exists(select RowID from SystemParameter where RowID=208 and [Values]=1)
		set @FromDate =(select convert(date,DateReport,103) DateForm from RepositoryCatalog where RepositoryCode=@RepositoryCode)

	declare @table as table(RowID decimal(18,0),ItemCode varchar(15), DateEnd date,AmountImport decimal(18,2),AmountExport decimal(18,2),Quantity_CL decimal(18,2),Shipment nvarchar(100),WarehousingCode varchar(25)
	,IDWarehousingDetail varchar(50),UnitPrice decimal(18,4),SalesPrice decimal(18,4),RepositoryCode varchar(15),BHYTPrice decimal(18,4),DateBegin varchar(10))
	---------- Lay du lieu
	insert into @table(RowID,ItemCode,DateEnd,AmountImport,AmountExport,Quantity_CL,Shipment,WarehousingCode,IDWarehousingDetail,UnitPrice,SalesPrice,RepositoryCode,BHYTPrice,DateBegin)
	select a.RowID,a.ItemCode,a.DateEnd,sum(a.AmountImport) as AmountImport,sum(a.AmountExport) as AmountExport, sum(a.Quantity_CL) as Quantity_CL,Shipment,
	a.WarehousingCode,a.IDWarehousingDetail,a.UnitPrice,a.SalesPrice,RepositoryCode,a.BHYTPrice,a.DateBegin
	from InventoryGumshoe a 
	where a.RepositoryCode = @RepositoryCode and a.ItemCode =( case when @ItemCode<>'' then @ItemCode else a.ItemCode end)
	and CONVERT(Date,a.DateImport,103) between CONVERT(date,@FromDate,103) and CONVERT(date,GETDATE(),103)
	group by a.RowID,a.ItemCode,a.DateEnd,Shipment,a.WarehousingCode,a.IDWarehousingDetail,a.UnitPrice,a.SalesPrice,a.RepositoryCode,a.BHYTPrice,a.DateBegin
	--------- Tra ket qua
	select a.RowID,a.ItemCode,b.ItemName,a.DateEnd,(sum(a.AmountImport)-sum(a.AmountExport) + Quantity_CL) as TotalQuantityEnd,Shipment,
		i.ItemCategoryName,ig.GroupName, '' as Quantity_TT, 0 as Quantity_CL, a.WarehousingCode,a.IDWarehousingDetail,a.UnitPrice,a.SalesPrice,un.UnitOfMeasureName,b.Active,a.BHYTPrice
		, 0 as Chon,a.DateBegin
	from @table a 
	inner join Items b on a.ItemCode = b.ItemCode 
	inner join ItemCategory i on i.ItemCategoryCode = b.ItemCategoryCode
	inner join ItemGroup ig on ig.GroupCode = i.GroupCode
	inner join UnitOfMeasure un on b.UnitOfMeasureCode = un.UnitOfMeasureCode
	where a.RepositoryCode = @RepositoryCode and b.Status = 0
	group by a.RowID,a.ItemCode,b.ItemName,a.DateEnd,Shipment, i.ItemCategoryName,ig.GroupName, a.WarehousingCode,a.IDWarehousingDetail,a.UnitPrice,a.SalesPrice,un.UnitOfMeasureName,b.Active,Quantity_CL,a.BHYTPrice,a.DateBegin
	having sum(a.AmountImport)-sum(a.AmountExport) + Quantity_CL > 0
	order by b.ItemName 
end

GO


