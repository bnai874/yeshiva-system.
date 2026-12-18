-- מאפשר לכל מי שיש לו את המפתח הציבורי לקרוא את רשימת החדרים בלבד.
-- לא ניתנות הרשאות כתיבה, ולא נחשפים פרטי תלמידים.
create policy "Public can read room occupancy"
on public.rooms
for select
to anon, authenticated
using (true);
