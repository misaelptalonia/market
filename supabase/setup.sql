create table if not exists public.literary_works (
    id uuid primary key default gen_random_uuid(),
    title text not null,
    genre text not null check (genre in ('Poesía', 'Relatos Cortos', 'Fantasía Oscura', 'Sátira')),
    content text not null,
    created_at timestamptz not null default now()
);

create table if not exists public.gallery_images (
    id uuid primary key default gen_random_uuid(),
    title text not null,
    url text not null,
    storage_path text,
    description text not null,
    created_at timestamptz not null default now()
);

alter table public.literary_works enable row level security;
alter table public.gallery_images enable row level security;

grant usage on schema public to anon, authenticated;
grant select on public.literary_works, public.gallery_images to anon, authenticated;
grant insert, delete on public.literary_works, public.gallery_images to authenticated;

drop policy if exists "Anyone can read literary works" on public.literary_works;
create policy "Anyone can read literary works"
    on public.literary_works for select to anon, authenticated
    using (true);

drop policy if exists "Admins can insert literary works" on public.literary_works;
create policy "Admins can insert literary works"
    on public.literary_works for insert to authenticated
    with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admins can delete literary works" on public.literary_works;
create policy "Admins can delete literary works"
    on public.literary_works for delete to authenticated
    using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Anyone can read gallery images" on public.gallery_images;
create policy "Anyone can read gallery images"
    on public.gallery_images for select to anon, authenticated
    using (true);

drop policy if exists "Admins can insert gallery images" on public.gallery_images;
create policy "Admins can insert gallery images"
    on public.gallery_images for insert to authenticated
    with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admins can delete gallery images" on public.gallery_images;
create policy "Admins can delete gallery images"
    on public.gallery_images for delete to authenticated
    using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
    'galeria',
    'galeria',
    true,
    10485760,
    array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Anyone can read gallery files" on storage.objects;
create policy "Anyone can read gallery files"
    on storage.objects for select to anon, authenticated
    using (bucket_id = 'galeria');

drop policy if exists "Admins can upload gallery files" on storage.objects;
create policy "Admins can upload gallery files"
    on storage.objects for insert to authenticated
    with check (
        bucket_id = 'galeria'
        and (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
    );

drop policy if exists "Admins can delete gallery files" on storage.objects;
create policy "Admins can delete gallery files"
    on storage.objects for delete to authenticated
    using (
        bucket_id = 'galeria'
        and (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
    );

insert into public.literary_works (title, genre, content)
select seed.title, seed.genre, seed.content
from (values
    ('Alquimia del Silencio', 'Poesía', E'En el matraz de la noche destilamos horas,\nbuscando oro en la herrumbre de la memoria.\nNo hay piedra filosofal que cure el olvido,\nsolo versos grabados en plomo encendido.'),
    ('Burocracia en el Inframundo', 'Sátira', 'Caronte exigió tres formularios sellados por triplicado antes de permitir el abordaje en la laguna Estigia. Sin copia de su acta de defunción notariada, el tormento eterno deberá esperar hasta el próximo lunes hábil, sentenció el barquero.'),
    ('Catedral de Hueso y Azufre', 'Fantasía Oscura', 'Bajo las agujas de obsidiana de la vieja ciudadela, los escribas ciegos copiaban nombres que nadie debía pronunciar en voz alta. Cada letra escrita consumía un año de luz en el exterior.'),
    ('El Relojero de Praga', 'Relatos Cortos', 'Don Anselmo no reparaba manecillas; ajustaba los minutos que a sus clientes les faltaban para reconciliarse con su pasado. Cobraba únicamente con recuerdos que nadie más quisiera conservar.'),
    ('Balada del Cuervo Metálico', 'Poesía', E'Alas de cobre baten sobre el tejado gris,\nanunciando el invierno de un antiguo país.\nCanta el ave mecánica su eterna canción,\nde engranajes oxidados y frío corazón.'),
    ('Manual para Influencers del Apocalipsis', 'Sátira', 'Paso uno: asegúrate de que el meteorito tenga buena iluminación natural antes de transmitir en vivo. Usa el hashtag #FinDelMundoAesthetic para duplicar tu alcance orgánico.')
) as seed(title, genre, content)
where not exists (
    select 1 from public.literary_works existing where existing.title = seed.title
);

insert into public.gallery_images (title, url, description)
select seed.title, seed.url, seed.description
from (values
    ('Archivo Arcano', 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=900&q=80', 'Códices antiguos preservados en la cámara subterránea.'),
    ('El Crisol Nocturno', 'https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=900&q=80', 'Estudio sobre la transmutación de la tinta y el papel.'),
    ('Vigilia en la Torre', 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=900&q=80', 'Horizonte invernal desde el observatorio del Alquimista.')
) as seed(title, url, description)
where not exists (
    select 1 from public.gallery_images existing where existing.title = seed.title
);
