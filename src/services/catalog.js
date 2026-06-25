import {
  defaultHero,
  defaultSiteSettings,
  products as fallbackProducts,
} from '../data/products.js';
import { isSupabaseConfigured, supabase } from './supabase.js';

const productColumns =
  'id,name,category,price,sizes,image_url,badge,is_active,sort_order,created_at';

function toProduct(row) {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    price: Number(row.price || 0),
    sizes: Array.isArray(row.sizes) ? row.sizes : [],
    image: row.image_url || '',
    imageUrl: row.image_url || '',
    badge: row.badge || '',
    isActive: row.is_active !== false,
    sortOrder: row.sort_order || 0,
    createdAt: row.created_at,
  };
}

function toProductRow(product) {
  return {
    name: product.name?.trim(),
    category: product.category?.trim(),
    price: Number(product.price || 0),
    sizes: product.sizes,
    image_url: product.imageUrl || product.image || '',
    badge: product.badge?.trim() || null,
    is_active: product.isActive,
    sort_order: Number(product.sortOrder || 0),
  };
}

function toHero(row) {
  if (!row) return defaultHero;

  return {
    eyebrow: row.eyebrow || defaultHero.eyebrow,
    title: row.title || defaultHero.title,
    description: row.description || defaultHero.description,
    buttonLabel: row.button_label || defaultHero.buttonLabel,
    tag: row.tag || defaultHero.tag,
    imageUrl: row.image_url || '',
    featuredProductId: row.featured_product_id || '',
  };
}

function toHeroRow(hero) {
  return {
    id: 'main',
    eyebrow: hero.eyebrow?.trim() || defaultHero.eyebrow,
    title: hero.title?.trim() || defaultHero.title,
    description: hero.description?.trim() || defaultHero.description,
    button_label: hero.buttonLabel?.trim() || defaultHero.buttonLabel,
    tag: hero.tag?.trim() || defaultHero.tag,
    image_url: hero.imageUrl || null,
    featured_product_id: hero.featuredProductId || null,
  };
}

function toSiteSettings(row) {
  if (!row) return defaultSiteSettings;

  return {
    logoUrl: row.logo_url || defaultSiteSettings.logoUrl,
    footerLogoUrl: row.footer_logo_url || defaultSiteSettings.footerLogoUrl,
    instagramUrl: row.instagram_url || '',
    facebookUrl: row.facebook_url || '',
    tiktokUrl: row.tiktok_url || '',
    whatsappUrl: row.whatsapp_url || defaultSiteSettings.whatsappUrl,
    footerText: row.footer_text || defaultSiteSettings.footerText,
  };
}

function toSiteSettingsRow(settings) {
  return {
    id: 'main',
    logo_url: settings.logoUrl || defaultSiteSettings.logoUrl,
    footer_logo_url: settings.footerLogoUrl || defaultSiteSettings.footerLogoUrl,
    instagram_url: settings.instagramUrl || null,
    facebook_url: settings.facebookUrl || null,
    tiktok_url: settings.tiktokUrl || null,
    whatsapp_url: settings.whatsappUrl || null,
    footer_text: settings.footerText || defaultSiteSettings.footerText,
  };
}

export function getFallbackCatalog() {
  return {
    products: fallbackProducts,
    hero: defaultHero,
    siteSettings: defaultSiteSettings,
  };
}

async function fetchSiteSettings() {
  if (!isSupabaseConfigured) return defaultSiteSettings;

  const { data, error } = await supabase
    .from('site_settings')
    .select('*')
    .eq('id', 'main')
    .maybeSingle();

  if (error) return defaultSiteSettings;
  return toSiteSettings(data);
}

export async function fetchPublicCatalog() {
  if (!isSupabaseConfigured) return getFallbackCatalog();

  const [productsResult, heroResult, siteSettings] = await Promise.all([
    supabase
      .from('products')
      .select(productColumns)
      .eq('is_active', true)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false }),
    supabase.from('hero_settings').select('*').eq('id', 'main').maybeSingle(),
    fetchSiteSettings(),
  ]);

  if (productsResult.error) throw productsResult.error;
  if (heroResult.error) throw heroResult.error;

  return {
    products: productsResult.data.map(toProduct),
    hero: toHero(heroResult.data),
    siteSettings,
  };
}

export async function fetchAdminData() {
  if (!isSupabaseConfigured) return getFallbackCatalog();

  const [productsResult, heroResult, siteSettings] = await Promise.all([
    supabase
      .from('products')
      .select(productColumns)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false }),
    supabase.from('hero_settings').select('*').eq('id', 'main').maybeSingle(),
    fetchSiteSettings(),
  ]);

  if (productsResult.error) throw productsResult.error;
  if (heroResult.error) throw heroResult.error;

  return {
    products: productsResult.data.map(toProduct),
    hero: toHero(heroResult.data),
    siteSettings,
  };
}

export async function saveProduct(product) {
  if (!isSupabaseConfigured) {
    throw new Error('Configure o Supabase para salvar produtos.');
  }

  const payload = toProductRow(product);
  const query = product.id
    ? supabase.from('products').update(payload).eq('id', product.id).select(productColumns).single()
    : supabase.from('products').insert(payload).select(productColumns).single();

  const { data, error } = await query;
  if (error) throw error;
  return toProduct(data);
}

export async function removeProduct(productId) {
  if (!isSupabaseConfigured) {
    throw new Error('Configure o Supabase para remover produtos.');
  }

  const { error } = await supabase.from('products').delete().eq('id', productId);
  if (error) throw error;
}

export async function saveHeroSettings(hero) {
  if (!isSupabaseConfigured) {
    throw new Error('Configure o Supabase para salvar o Look do Dia.');
  }

  const { data, error } = await supabase
    .from('hero_settings')
    .upsert(toHeroRow(hero), { onConflict: 'id' })
    .select('*')
    .single();

  if (error) throw error;
  return toHero(data);
}

export async function saveSiteSettings(settings) {
  if (!isSupabaseConfigured) {
    throw new Error('Configure o Supabase para salvar as configuracoes.');
  }

  const { data, error } = await supabase
    .from('site_settings')
    .upsert(toSiteSettingsRow(settings), { onConflict: 'id' })
    .select('*')
    .single();

  if (error) throw error;
  return toSiteSettings(data);
}

export async function uploadCatalogImage(file, folder = 'products') {
  if (!isSupabaseConfigured) {
    throw new Error('Configure o Supabase para enviar imagens.');
  }

  const extension = file.name.split('.').pop();
  const fileName = `${folder}/${crypto.randomUUID()}.${extension}`;
  const { error } = await supabase.storage.from('catalog-images').upload(fileName, file, {
    cacheControl: '3600',
    upsert: false,
  });

  if (error) throw error;

  const { data } = supabase.storage.from('catalog-images').getPublicUrl(fileName);
  return data.publicUrl;
}
