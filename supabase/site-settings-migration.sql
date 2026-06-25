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

drop trigger if exists site_settings_set_updated_at on public.site_settings;
create trigger site_settings_set_updated_at
before update on public.site_settings
for each row execute function public.set_updated_at();

alter table public.site_settings enable row level security;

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

insert into public.site_settings (id)
values ('main')
on conflict (id) do nothing;
