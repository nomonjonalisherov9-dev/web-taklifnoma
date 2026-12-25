# Visol — Supabase ulash qo‘llanmasi

Loyiha `.env` kalitlari kiritilmagan holatda ham avtomatik **lokal demo rejimda** to‘liq ishlaydi. Real baza, Storage va Realtime funksiyalarini yoqish uchun quyidagi 3 qadamni bajaring:

## 1-qadam: Supabase loyiha yaratish
1. [supabase.com](https://supabase.com) saytida yangi loyiha yarating.
2. Chap menyudan **SQL Editor** bo‘limini oching.
3. Loyihadagi `supabase/schema.sql` fayli ichidagi barcha SQL kodni nusxalab, **Run** tugmasini bosing.

## 2-qadam: Muhit o‘zgaruvchilarini (.env) sozlash
1. **Project Settings → API** bo‘limidan `Project URL` va `anon public` kalitini oling.
2. Loyiha ildizida `.env` fayl yarating (`.env.example` asosida):

```env
VITE_SUPABASE_URL=https://sizning-loyiha.supabase.co
VITE_SUPABASE_ANON_KEY=sizning-anon-kalitingiz
```

3. Vercel’ga joylashtirganda shu ikkala o‘zgaruvchini **Project Settings → Environment Variables** bo‘limiga ham qo‘shing.

## 3-qadam: Admin panelga kirish va tekshirish
1. Saytni ishga tushiring (`npm run dev`).
2. Eng pastki footer satridagi **Admin** havolasi orqali kiring (standart PIN: `2027`).
3. Admin panel yuqorisida **«Supabase ulandi — jonli baza»** belgisi ko‘rinsa, barcha jadvallar, Storage (`wedding-media`) va Realtime muvaffaqiyatli ulangan bo‘ladi. Xavfsizlik uchun **Linklar va Sozlamalar** bo‘limidan PIN kodni o‘zgartirib oling.
