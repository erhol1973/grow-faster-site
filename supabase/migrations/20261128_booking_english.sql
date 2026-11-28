alter table private.booking_appointments
  drop constraint booking_appointments_lang_check,
  add constraint booking_appointments_lang_check check (lang in ('nl', 'fr', 'en'));
