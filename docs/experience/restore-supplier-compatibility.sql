-- Restore the schema expected by the admin still deployed before migration 062.
-- Refuse any rollback if a supplier has entered actual calendar preferences.
-- Reapply migration 062 only AFTER deploying the compatible application code.
begin;
do $$
begin
  if exists (
    select 1 from public.experience_suppliers
    where booking_mode <> 'request' or booking_calendar_url <> ''
  ) then
    raise exception 'Calendar preferences contain data; rollback refused';
  end if;
end;
$$;
alter table public.experience_suppliers
  drop column booking_mode,
  drop column booking_calendar_url;
commit;
select count(*) as calendar_columns
from information_schema.columns
where table_schema = 'public'
  and table_name = 'experience_suppliers'
  and column_name in ('booking_mode', 'booking_calendar_url');
