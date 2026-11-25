-- >>> [dbo].[pro_Ins_RateBHYT] (SQL_STORED_PROCEDURE)
create procedure pro_Ins_RateBHYT
(
	@RateCard varchar(50),
	@RateTrue int,
	@RateFalse int,
	@Content nvarchar(250),
	@Object_Group varchar(5),
	@Note nvarchar(250),
	@SYT_TT int
)
as
begin
	if exists(select RateCard from RateBHYT where RateCard=@RateCard)
		update RateBHYT set RateTrue=@RateTrue,RateFalse=@RateFalse,Content=@Content,Object_Group=@Object_Group,Note=@Note,SYT_TT=@SYT_TT  where RateCard=@RateCard
	else
		insert into RateBHYT(RateCard,RateTrue,RateFalse,Content,Object_Group,Note,SYT_TT) values(@RateCard,@RateTrue,@RateFalse,@Content,@Object_Group,@Note,@SYT_TT)
end

GO


