-- Supplier booking preference. Calendar preference is NOT checkout activation.
-- Direct checkout requires a separately implemented and tested reservation adapter.
begin;
alter table public.experience_suppliers
  add column if not exists booking_mode text not null default 'request'
    check (booking_mode in ('request', 'calendar')),
  add column if not exists booking_calendar_url text not null default ''
    check (char_length(booking_calendar_url) <= 500
      and (booking_calendar_url = '' or booking_calendar_url like 'https://%'));
comment on column public.experience_suppliers.booking_mode is
  'Preferred flow only. calendar does not enable payment or assert availability.';
-- Existing service-only RLS and grants remain unchanged; no public supplier data.
commit;
