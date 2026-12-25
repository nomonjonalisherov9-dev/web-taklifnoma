import { supabase, isSupabaseConfigured } from './supabase';
import {
  defaultSiteData,
  defaultMediaItems,
  defaultWishes,
  defaultRsvps,
} from '../data/defaultData';

const STORAGE_KEYS = {
  site: 'visol_demo_site_v1',
  media: 'visol_demo_media_v1',
  wishes: 'visol_demo_wishes_v1',
  rsvps: 'visol_demo_rsvps_v1',
  pin: 'visol_demo_pin_v1',
};

function deepMergeSite(remote) {
  if (!remote || typeof remote !== 'object' || Object.keys(remote).length === 0) {
    return structuredClone(defaultSiteData);
  }
  return {
    ...defaultSiteData,
    ...remote,
    couple: {
      ...defaultSiteData.couple,
      ...(remote.couple || {}),
      city: {
        ...defaultSiteData.couple.city,
        ...(remote.couple?.city || {}),
      },
    },
    invitation: {
      ...defaultSiteData.invitation,
      ...(remote.invitation || {}),
      heading: { ...defaultSiteData.invitation.heading, ...(remote.invitation?.heading || {}) },
      body: { ...defaultSiteData.invitation.body, ...(remote.invitation?.body || {}) },
      families: { ...defaultSiteData.invitation.families, ...(remote.invitation?.families || {}) },
      quote: { ...defaultSiteData.invitation.quote, ...(remote.invitation?.quote || {}) },
    },
    stories: Array.isArray(remote.stories) && remote.stories.length > 0 ? remote.stories : defaultSiteData.stories,
    schedule: Array.isArray(remote.schedule) && remote.schedule.length > 0 ? remote.schedule : defaultSiteData.schedule,
    venue: {
      ...defaultSiteData.venue,
      ...(remote.venue || {}),
      address: { ...defaultSiteData.venue.address, ...(remote.venue?.address || {}) },
    },
    settings: {
      ...defaultSiteData.settings,
      ...(remote.settings || {}),
    },
  };
}

function readLocal(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return structuredClone(fallback);
    return JSON.parse(raw);
  } catch {
    return structuredClone(fallback);
  }
}

function writeLocal(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    if (err?.name === 'QuotaExceededError') {
      throw new Error('QUOTA_EXCEEDED');
    }
    throw err;
  }
}

function makeUuid() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export const db = {
  mode: isSupabaseConfigured ? 'supabase' : 'demo',

  async getSiteSettings() {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from('site_settings')
        .select('data')
        .eq('id', 1)
        .maybeSingle();
      if (error) throw error;
      return deepMergeSite(data?.data);
    }
    return deepMergeSite(readLocal(STORAGE_KEYS.site, defaultSiteData));
  },

  async getPublicMedia() {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from('media_items')
        .select('*')
        .eq('is_approved', true)
        .order('section', { ascending: true })
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: true });
      if (error) throw error;
      if (!data || data.length === 0) {
        return structuredClone(defaultMediaItems);
      }
      return data;
    }
    const items = readLocal(STORAGE_KEYS.media, defaultMediaItems);
    return items
      .filter((item) => item.is_approved !== false)
      .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
  },

  async getPublicWishes() {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from('wishes')
        .select('*')
        .eq('is_approved', true)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data || [];
    }
    const items = readLocal(STORAGE_KEYS.wishes, defaultWishes);
    return items
      .filter((w) => w.is_approved !== false)
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  },

  async submitWish({ authorName, message }, wishModeration = false) {
    const cleanAuthor = authorName.trim();
    const cleanMessage = message.trim();
    if (isSupabaseConfigured) {
      const { error } = await supabase
        .from('wishes')
        .insert({ author_name: cleanAuthor, message: cleanMessage });
      if (error) throw error;
      return { moderated: Boolean(wishModeration) };
    }
    const items = readLocal(STORAGE_KEYS.wishes, defaultWishes);
    const newWish = {
      id: makeUuid(),
      author_name: cleanAuthor,
      message: cleanMessage,
      is_approved: !wishModeration,
      created_at: new Date().toISOString(),
    };
    items.unshift(newWish);
    writeLocal(STORAGE_KEYS.wishes, items);
    return { moderated: Boolean(wishModeration), item: newWish };
  },

  async submitRsvp({ guestName, status, guestsCount, note }) {
    const payload = {
      guest_name: guestName.trim(),
      status,
      guests_count: status === 'yes' ? Math.min(10, Math.max(1, Number(guestsCount) || 1)) : 1,
      note: (note || '').trim(),
    };
    if (isSupabaseConfigured) {
      const { error } = await supabase.from('rsvps').insert(payload);
      if (error) throw error;
      return payload;
    }
    const items = readLocal(STORAGE_KEYS.rsvps, defaultRsvps);
    const created = {
      id: makeUuid(),
      ...payload,
      created_at: new Date().toISOString(),
    };
    items.unshift(created);
    writeLocal(STORAGE_KEYS.rsvps, items);
    return created;
  },

  async uploadImageFile(blob, folder = 'gallery') {
    if (isSupabaseConfigured) {
      const fileName = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
      const { error: uploadError } = await supabase.storage
        .from('wedding-media')
        .upload(fileName, blob, {
          contentType: 'image/jpeg',
          cacheControl: '3600',
          upsert: false,
        });
      if (uploadError) throw uploadError;
      const { data } = supabase.storage.from('wedding-media').getPublicUrl(fileName);
      return {
        imageUrl: data.publicUrl,
        storagePath: fileName,
      };
    }

    const dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error('FILE_READ_ERROR'));
      reader.readAsDataURL(blob);
    });
    return {
      imageUrl: dataUrl,
      storagePath: null,
    };
  },

  async addGuestGalleryPhoto({ blob, caption, authorName }) {
    const { imageUrl, storagePath } = await this.uploadImageFile(blob, 'guest');
    if (isSupabaseConfigured) {
      const { error } = await supabase.from('media_items').insert({
        section: 'gallery',
        image_url: imageUrl,
        storage_path: storagePath,
        caption: (caption || '').trim(),
        author_name: (authorName || '').trim(),
        sort_order: 999,
        is_approved: true,
      });
      if (error) throw error;
      return { image_url: imageUrl };
    }
    const items = readLocal(STORAGE_KEYS.media, defaultMediaItems);
    const created = {
      id: makeUuid(),
      section: 'gallery',
      image_url: imageUrl,
      storage_path: storagePath,
      caption: (caption || '').trim(),
      author_name: (authorName || '').trim(),
      sort_order: items.filter((m) => m.section === 'gallery').length + 1,
      is_approved: true,
      created_at: new Date().toISOString(),
    };
    items.push(created);
    writeLocal(STORAGE_KEYS.media, items);
    return created;
  },

  // --- ADMIN RPC LAYER ---
  async verifyPin(pin) {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase.rpc('check_admin_pin', { p_pin: String(pin || '') });
      if (error) throw error;
      return Boolean(data);
    }
    const storedPin = localStorage.getItem(STORAGE_KEYS.pin) || '2027';
    return String(pin || '').trim() === storedPin;
  },

  async adminUpdateSettings(pin, siteData) {
    if (isSupabaseConfigured) {
      const { error } = await supabase.rpc('admin_update_settings', {
        p_pin: pin,
        p_data: siteData,
      });
      if (error) throw error;
      return;
    }
    if (!(await this.verifyPin(pin))) throw new Error('INVALID_PIN');
    writeLocal(STORAGE_KEYS.site, siteData);
  },

  async adminGetRsvps(pin) {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase.rpc('admin_get_rsvps', { p_pin: pin });
      if (error) throw error;
      return data || [];
    }
    if (!(await this.verifyPin(pin))) throw new Error('INVALID_PIN');
    return readLocal(STORAGE_KEYS.rsvps, defaultRsvps);
  },

  async adminDeleteRsvp(pin, id) {
    if (isSupabaseConfigured) {
      const { error } = await supabase.rpc('admin_delete_rsvp', { p_pin: pin, p_id: id });
      if (error) throw error;
      return;
    }
    if (!(await this.verifyPin(pin))) throw new Error('INVALID_PIN');
    const items = readLocal(STORAGE_KEYS.rsvps, defaultRsvps).filter((r) => r.id !== id);
    writeLocal(STORAGE_KEYS.rsvps, items);
  },

  async adminGetAllWishes(pin) {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase.rpc('admin_get_all_wishes', { p_pin: pin });
      if (error) throw error;
      return data || [];
    }
    if (!(await this.verifyPin(pin))) throw new Error('INVALID_PIN');
    return readLocal(STORAGE_KEYS.wishes, defaultWishes);
  },

  async adminToggleWish(pin, id, approved) {
    if (isSupabaseConfigured) {
      const { error } = await supabase.rpc('admin_toggle_wish', {
        p_pin: pin,
        p_id: id,
        p_approved: approved,
      });
      if (error) throw error;
      return;
    }
    if (!(await this.verifyPin(pin))) throw new Error('INVALID_PIN');
    const items = readLocal(STORAGE_KEYS.wishes, defaultWishes).map((w) =>
      w.id === id ? { ...w, is_approved: approved } : w
    );
    writeLocal(STORAGE_KEYS.wishes, items);
  },

  async adminDeleteWish(pin, id) {
    if (isSupabaseConfigured) {
      const { error } = await supabase.rpc('admin_delete_wish', { p_pin: pin, p_id: id });
      if (error) throw error;
      return;
    }
    if (!(await this.verifyPin(pin))) throw new Error('INVALID_PIN');
    const items = readLocal(STORAGE_KEYS.wishes, defaultWishes).filter((w) => w.id !== id);
    writeLocal(STORAGE_KEYS.wishes, items);
  },

  async adminGetAllMedia(pin) {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase.rpc('admin_get_all_media', { p_pin: pin });
      if (error) throw error;
      return data || [];
    }
    if (!(await this.verifyPin(pin))) throw new Error('INVALID_PIN');
    return readLocal(STORAGE_KEYS.media, defaultMediaItems);
  },

  async adminUpsertMedia(pin, item) {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase.rpc('admin_upsert_media', {
        p_pin: pin,
        p_id: item.id || null,
        p_section: item.section,
        p_image_url: item.image_url,
        p_storage_path: item.storage_path || null,
        p_caption: item.caption || '',
        p_author_name: item.author_name || '',
        p_sort_order: Number(item.sort_order ?? 0),
        p_is_approved: item.is_approved !== false,
      });
      if (error) throw error;
      return data;
    }
    if (!(await this.verifyPin(pin))) throw new Error('INVALID_PIN');
    const items = readLocal(STORAGE_KEYS.media, defaultMediaItems);
    const idx = item.id ? items.findIndex((m) => m.id === item.id) : -1;
    const saved = {
      id: item.id || makeUuid(),
      section: item.section,
      image_url: item.image_url,
      storage_path: item.storage_path || null,
      caption: item.caption || '',
      author_name: item.author_name || '',
      sort_order: Number(item.sort_order ?? 0),
      is_approved: item.is_approved !== false,
      created_at: item.created_at || new Date().toISOString(),
    };
    if (idx >= 0) items[idx] = saved;
    else items.push(saved);
    writeLocal(STORAGE_KEYS.media, items);
    return saved;
  },

  async adminDeleteMedia(pin, id) {
    if (isSupabaseConfigured) {
      const { error } = await supabase.rpc('admin_delete_media', { p_pin: pin, p_id: id });
      if (error) throw error;
      return;
    }
    if (!(await this.verifyPin(pin))) throw new Error('INVALID_PIN');
    const items = readLocal(STORAGE_KEYS.media, defaultMediaItems).filter((m) => m.id !== id);
    writeLocal(STORAGE_KEYS.media, items);
  },

  async adminChangePin(oldPin, newPin) {
    if (isSupabaseConfigured) {
      const { error } = await supabase.rpc('admin_change_pin', {
        p_old: oldPin,
        p_new: newPin,
      });
      if (error) throw error;
      return;
    }
    if (!(await this.verifyPin(oldPin))) throw new Error('INVALID_PIN');
    if (String(newPin || '').trim().length < 4) throw new Error('PIN_TOO_SHORT');
    localStorage.setItem(STORAGE_KEYS.pin, String(newPin).trim());
  },

  subscribeRealtime({ onWishesChange, onMediaChange }) {
    if (!isSupabaseConfigured) return () => {};
    const channel = supabase
      .channel('visol-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'wishes' },
        () => onWishesChange?.()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'media_items' },
        () => onMediaChange?.()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  },
};
