create extension if not exists pgcrypto;

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null,
  price numeric(10, 2) not null default 0,
  sizes text[] not null default '{}',
  image_url text,
  badge text,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.hero_settings (
  id text primary key default 'main',
  eyebrow text not null default 'Colecao cheia de cor',
  title text not null default 'Vestindo crianca como crianca',
  description text not null default 'Pecas infantis femininas leves, alegres e prontas para transformar a escolha do look em um momento simples e encantador.',
  button_label text not null default 'Ver catalogo',
  tag text not null default 'Look do dia',
  image_url text,
  featured_product_id uuid references public.products(id) on delete set null,
  updated_at timestamptz not null default now()
);

create table if not exists public.site_settings (
  id text primary key default 'main',
  logo_url text not null default '/assets/logo-horizontal.png',
  footer_logo_url text not null default '/assets/logo-monocromatica.png',
  instagram_url text,
  facebook_url text,
  tiktok_url text,
  whatsapp_url text,
  footer_text text not null default 'Catalogo delicado para escolher, montar o pedido e chamar no WhatsApp.',
  updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at
before update on public.products
for each row execute function public.set_updated_at();

drop trigger if exists hero_settings_set_updated_at on public.hero_settings;
create trigger hero_settings_set_updated_at
before update on public.hero_settings
for each row execute function public.set_updated_at();

drop trigger if exists site_settings_set_updated_at on public.site_settings;
create trigger site_settings_set_updated_at
before update on public.site_settings
for each row execute function public.set_updated_at();

alter table public.products enable row level security;
alter table public.hero_settings enable row level security;
alter table public.site_settings enable row level security;

drop policy if exists "Public can read active products" on public.products;
create policy "Public can read active products"
on public.products for select
using (is_active = true);

drop policy if exists "Admins can read all products" on public.products;
create policy "Admins can read all products"
on public.products for select
to authenticated
using (true);

drop policy if exists "Admins can insert products" on public.products;
create policy "Admins can insert products"
on public.products for insert
to authenticated
with check (true);

drop policy if exists "Admins can update products" on public.products;
create policy "Admins can update products"
on public.products for update
to authenticated
using (true)
with check (true);

drop policy if exists "Admins can delete products" on public.products;
create policy "Admins can delete products"
on public.products for delete
to authenticated
using (true);

drop policy if exists "Public can read hero settings" on public.hero_settings;
create policy "Public can read hero settings"
on public.hero_settings for select
using (true);

drop policy if exists "Admins can insert hero settings" on public.hero_settings;
create policy "Admins can insert hero settings"
on public.hero_settings for insert
to authenticated
with check (id = 'main');

drop policy if exists "Admins can update hero settings" on public.hero_settings;
create policy "Admins can update hero settings"
on public.hero_settings for update
to authenticated
using (id = 'main')
with check (id = 'main');

drop policy if exists "Public can read site settings" on public.site_settings;
create policy "Public can read site settings"
on public.site_settings for select
using (true);

drop policy if exists "Admins can insert site settings" on public.site_settings;
create policy "Admins can insert site settings"
on public.site_settings for insert
to authenticated
with check (id = 'main');

drop policy if exists "Admins can update site settings" on public.site_settings;
create policy "Admins can update site settings"
on public.site_settings for update
to authenticated
using (id = 'main')
with check (id = 'main');

insert into public.hero_settings (id)
values ('main')
on conflict (id) do nothing;

insert into public.site_settings (id)
values ('main')
on conflict (id) do nothing;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'catalog-images',
  'catalog-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update
set public = true,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can read catalog images" on storage.objects;
create policy "Public can read catalog images"
on storage.objects for select
using (bucket_id = 'catalog-images');

drop policy if exists "Admins can upload catalog images" on storage.objects;
create policy "Admins can upload catalog images"
on storage.objects for insert
to authenticated
with check (bucket_id = 'catalog-images');

drop policy if exists "Admins can update catalog images" on storage.objects;
create policy "Admins can update catalog images"
on storage.objects for update
to authenticated
using (bucket_id = 'catalog-images')
with check (bucket_id = 'catalog-images');

drop policy if exists "Admins can delete catalog images" on storage.objects;
create policy "Admins can delete catalog images"
on storage.objects for delete
to authenticated
using (bucket_id = 'catalog-images');

insert into public.products (name, category, price, sizes, image_url, badge, sort_order)
values
  (
    'Vestido Jardim de Fita',
    'Vestidos',
    129.90,
    array['2', '4', '6', '8'],
    'https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=900&q=80',
    'Mais amado',
    10
  ),
  (
    'Conjunto Arco-Iris',
    'Conjuntos',
    114.90,
    array['1', '2', '4', '6'],
    'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=900&q=80',
    'Pronta entrega',
    20
  )
on conflict do nothing;
