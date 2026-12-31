# VIPVideoZoneBD — Vercel-এ ডিপ্লয় (বাংলা, শুধু মোবাইল)

আপনার সাইট ইতিমধ্যেই Vercel-এ কানেক্ট করা আছে এবং লাইভ:

> **https://vip-video-zone-bd.vercel.app**

Vercel GitHub রিপো (`shopcartbd/VIPVideoZoneBD`) থেকে **main** ব্রাঞ্চ পড়ে, তাই **main-এ নতুন কমিট হলেই সাইট নিজে নিজে আপডেট হয়ে যায়** — কোনো ZIP আপলোড লাগে না।

---

## ১. এখন কী কী সেট করা বাকি

| কাজ | কোথায় | অবস্থা |
|---|---|---|
| রিপো → Vercel কানেকশন | Vercel ড্যাশবোর্ড | ✅ হয়ে গেছে |
| গভীর লিংক (`/movie/<slug>/`) | `vercel.json` (রিপোতে আছে) | ✅ ঠিক করা হয়েছে |
| Supabase প্রজেক্ট + টেবিল + অ্যাডমিন | Supabase (গাইড: `SUPABASE_SETUP_BN.md`) | ⬜ বাকি |
| Vercel-এ ৩টি Environment Variable | Vercel → Settings | ⬜ বাকি |
| Redeploy | Vercel → Deployments | ⬜ বাকি |
| নিজের ডোমেইন (ঐচ্ছিক) | Vercel → Domains | ⬜ ঐচ্ছিক |

---

## ২. Vercel-এ Environment Variable বসানো

1. `vercel.com` → আপনার প্রজেক্ট **vip-video-zone-bd** খুলুন।
2. উপরের মেনু → **Settings** → বাঁ দিকের মেনু → **Environment Variables**।
3. নিচের ৩টি যোগ করুন (প্রতিটিতে **Key** ও **Value** দিয়ে **Save**):

| Key | Value |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://xxxxx.supabase.co` (Supabase → Project Settings → API) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase-এর **anon public** key |
| `NEXT_PUBLIC_SITE_URL` | `https://vip-video-zone-bd.vercel.app` |

> 🔒 `service_role` key **কখনো** এখানে বসাবেন না — এটা পাবলিক সাইট, ওই key থাকলে পুরো ডাটাবেস বিপদে পড়বে।

---

## ৩. Redeploy (অবশ্যই লাগবে)

Environment Variable শুধু নতুন বিল্ডে কাজ করে, তাই:

1. **Deployments** ট্যাবে যান।
2. সবচেয়ে উপরের ডিপ্লয়মেন্টের পাশে **⋯** → **Redeploy** → আবার **Redeploy** চাপুন।
3. ১–২ মিনিট অপেক্ষা করুন।

এখন হোমপেজে আপনার আসল কনটেন্ট দেখাবে। ডাটাবেস খালি থাকলে “No titles published yet” লেখা একটি পরিষ্কার খালি অবস্থা দেখাবে (আগের নমুনা/ডেমো মুভিগুলো পুরোপুরি সরিয়ে দেওয়া হয়েছে)।

> ভবিষ্যতে: Vercel-এ Environment Variable বদলালে প্রতিবার **Redeploy** করতে হবে।

---

## ৪. Supabase-এ যা করতে হবে (সংক্ষেপে)

বিস্তারিত: `SUPABASE_SETUP_BN.md`

1. **New project** → নাম `vipvideozonebd` → region **Singapore**
2. **Project Settings → API** → **Project URL** ও **anon public** key কপি
3. **SQL Editor** → `supabase/migrations/20260101000000_initial_schema.sql` পুরোটা পেস্ট → **Run** (৮টি টেবিল হবে)
4. আবার **SQL Editor** → `supabase/seed.sql` → **Run** (ক্যাটাগরি + ডাউনলোড সেটিংস)
5. **Authentication → Users → Add user** (Auto Confirm ✅) → ইউজারের **UUID** কপি
6. **SQL Editor**:
   ```sql
   insert into public.profiles (id, email, full_name, role)
   values ('UUID', 'admin@example.com', 'Site Admin', 'admin')
   on conflict (id) do update set role = 'admin';
   ```
7. **Authentication → URL Configuration** → **Site URL** = `https://vip-video-zone-bd.vercel.app` (Redirect URLs-এও একই) → **Save**

> এই ধাপ ৭ না করলে অ্যাডমিন লগইন কাজ করবে না।

---

## ৫. অ্যাডমিন হিসেবে কনটেন্ট যোগ করা

1. `https://vip-video-zone-bd.vercel.app/admin/login/` খুলুন
2. Supabase-এ বানানো ইমেইল/পাসওয়ার্ড দিন
3. **Movies / Series** → নতুন কনটেন্ট (শুধু বাইরের ভিডিও/ডাউনলোড URL — ফাইল আপলোড নয়)
4. **Advertisements** → Adsterra কোড + placement বাছুন
   (`home_top`, `home_mid`, `movie_page`, `series_page`, `player_page`, `download_interstitial`, `footer`) → **Enable**
5. **Download Settings** → ডাউনলোড বিজ্ঞাপন চালু + কাউন্টডাউন সেকেন্ড (ডিফল্ট ১০)

কনটেন্ট বদলালে **কোনো নতুন ডিপ্লয় লাগবে না** — সাইট সাথে সাথেই Supabase থেকে ডাটা নেবে।

---

## ৬. নিজের ডোমেইন যোগ করা (ঐচ্ছিক)

1. Vercel → প্রজেক্ট → **Settings → Domains** → **Add** → `vipvideozonebd.com` লিখুন।
2. Vercel যে DNS রেকর্ড (A / CNAME) দেখাবে, সেটি আপনার ডোমেইন প্রোভাইডারে যোগ করুন।
3. তারপর **Supabase → Authentication → URL Configuration**-এ **Site URL** ও **Redirect URLs**-এ নতুন ডোমেইনটি যোগ করুন।
4. নতুন ডোমেইনে অ্যাডমিন লগইন করে যাচাই করুন।

---

## ৭. সমস্যা ও সমাধান

| সমস্যা | কারণ / সমাধান |
|---|---|
| হোমপেজে নমুনা ক্যাটালগ | Vercel-এ Environment Variable বসানো হয়নি, বা বসিয়ে **Redeploy** করা হয়নি |
| `/movie/<slug>/` এ 404 | রিপোতে `vercel.json` নেই — সেটি থাকলে ঠিক হয়ে যায় (এই রিপোতে যোগ করা আছে) |
| অ্যাডমিন লগইন হচ্ছেনা | Supabase → Authentication → URL Configuration-এ Site URL ঠিক করুন; `profiles.role = 'admin'` যাচাই করুন |
| লগইন হয়ে গেলেও পেজ খালি | `profiles` টেবিলে আপনার ইউজারের রো আছে কিনা দেখুন (ধাপ ৪.৬) |
| কিছুই সেভ হচ্ছে না | ৯৯% ক্ষেত্রে `role = 'admin'` নেই — RLS ব্লক করছে (এটাই ঠিক আচরণ) |
| বিজ্ঞাপন দেখা যাচ্ছে না | Advertisements-এ ad code + **Enable**; ওই স্লটে সক্রিয় বিজ্ঞাপন না থাকলে কিছু দেখাবে না |
| ডাউনলোডে কাউন্টডাউন নেই | Download Settings-এ বিজ্ঞাপন চালু **এবং** `download_interstitial` স্লটে সক্রিয় বিজ্ঞাপন থাকতে হবে; না থাকলে ডাউনলোড সাথে সাথে খোলে (ইচ্ছাকৃত) |
| সাইট আপডেট হচ্ছে না | Vercel → Deployments-এ দেখুন নতুন বিল্ড হয়েছে কিনা (main ব্রাঞ্চে কমিট হলেই হবে) |
| বিল্ড ফেইল | Vercel → Deployments → বিল্ড লগ → এরর লাইনটি পাঠান |

---

## ৮. কেন `vercel.json`-এ `frame null` / `outputDirectory` দরকার

সাইটটি **static export** (`next build` → `out/` ফোল্ডার)। Vercel ডিফল্টভাবে এটাকে “Next.js প্রজেক্ট” ধরে নিজের রাউটিং চালায়, ফলে `vercel.json`-এর `rewrites` কাজ করে না — তখন `/movie/<slug>/` এর মতো গভীর লিংক ৪০৪ দেখায়।

তাই `vercel.json`-এ লেখা আছে:

```json
{
  "framework": null,
  "buildCommand": "npm run build",
  "outputDirectory": "out",
  "trailingSlash": true,
  "rewrites": [
    { "source": "/movie/(.*)", "destination": "/movie/index.html" },
    { "source": "/series/(.*)", "destination": "/series/index.html" },
    { "source": "/download/movie/(.*)", "destination": "/download/movie/index.html" },
    { "source": "/download/episode/(.*)", "destination": "/download/episode/index.html" }
  ]
}
```

> ⚠️ `source`-এ **regex** (`/movie/(.*)`) ব্যবহার করতে হবে — `:path*` / `:path+` সিনট্যাক্স Vercel-এ ম্যাচ করে না (পরীক্ষা করে দেখা হয়েছে)।

এর মানে Vercel এটাকে সাধারণ **স্ট্যাটিক সাইট** হিসেবে ধরে, `out/` ফোল্ডার সার্ভ করে, এবং rewrite নিয়মগুলো ঠিকভাবে চালায়। **এই ফাইলটা মুছবেন না** — মুছলে আবার গভীর লিংক ৪০৪ দেবে।

## ৯. টেকনিক্যাল সারসংক্ষেপ

| বিষয় | মান |
|---|---|
| হোস্ট | Vercel (GitHub `main` → auto deploy) |
| প্রোডাকশন লিংক | https://vip-video-zone-bd.vercel.app |
| Next.js | `output: "export"` (স্ট্যাটিক), `trailingSlash: true` |
| রাউটিং ফিক্স | `vercel.json` → `framework: null` + `outputDirectory: "out"` + regex `rewrites` (`/movie/(.*)` → `/movie/index.html` ইত্যাদি) |
| ডাটা | ব্রাউজারে Supabase (anon key), RLS দিয়ে সুরক্ষা |
| এনভায়রনমেন্ট | Vercel → Settings → Environment Variables (বিল্ডের সময় ফাইলে বসে) |
| অল্টারনেটিভ হোস্ট | Cloudflare Pages (ZIP) — `DEPLOY_CLOUDFLARE_BN.md` |

---

## ১০. Environment variables — এখন আর ড্যাশবোর্ডে হাতে বসাতে হবে না

প্রজেক্টে **`.env.production`** ফাইলটি রিপোতে কমিট করা আছে এবং Vercel-এ `npm run build` চলার সময় Next.js নিজেই এটি লোড করে। তাই:

| জিনিস | মান |
|---|---|
| Supabase Project URL | `https://wdrctxscbyxzjpmywhkx.supabase.co` |
| Anon (publishable) key | `.env.production` ফাইলে আছে (পাবলিক কী — ব্রাউজারে যাওয়াই স্বাভাবিক) |
| Site URL | `https://vip-video-zone-bd.vercel.app` |

এর মানে: **main-এ push হলেই** ভ্যারিয়েবল সহ বিল্ড হয়ে সাইট Supabase-এ যুক্ত হয় — Vercel → Settings → Environment Variables-এ কিছু করতে হবে না।

> ⚠️ `.env.production`-এ কখনো `service_role` / `sb_secret_...` কী দেবেন না। ওটা সিক্রেট; সাইট সেটা ব্যবহারও করে না।
>
> Supabase প্রজেক্ট বদলালে শুধু এই এক ফাইলের দুটি লাইন বদলে push দিলেই হবে।

---

## ১১. সিকিউরিটি হেডার (স্বয়ংক্রিয়)

`vercel.json`-এ নিচের হেডারগুলো সেট করা আছে — ডিপ্লয় করলেই সব পেজে যায়, কিছু করতে হবে না:

| হেডার | কাজ |
|---|---|
| `X-Content-Type-Options: nosniff` | ব্রাউজার ফাইল টাইপ ভুল ধরার চেষ্টা বন্ধ |
| `X-Frame-Options: SAMEORIGIN` | **ক্লিকজ্যাকিং** রোধ — অন্য সাইট আপনার পেজ iframe-এ ঢোকাতে পারবে না |
| `Referrer-Policy: strict-origin-when-cross-origin` | বাইরের সাইটে পুরো URL লিক হয় না |
| `Permissions-Policy` | ক্যামেরা/মাইক্রোফোন/লোকেশন বন্ধ |
| `X-Robots-Tag: noindex` + `Cache-Control: no-store` (শুধু `/admin/`) | অ্যাডমিন প্যানেল Google-এ যাবে না, ক্যাশেও থাকবে না |

**যাচাই:** ব্রাউজারে সাইট খুলে F12 → **Network** → প্রথম রিকোয়েস্টে ক্লিক → **Response Headers** — উপরের হেডারগুলো দেখা যাবে।

> কঠোর CSP (`Content-Security-Policy`) ইচ্ছাকৃতভাবে দেওয়া হয়নি: Adsterra-র কোড `srcdoc` iframe-এ চলে, আর `srcdoc` প্যারেন্টের CSP ইনহেরিট করে — তাই কড়া `script-src` দিলে **বিজ্ঞাপন বন্ধ হয়ে যাবে**। বিজ্ঞাপন সেট করার পর আলাদা করে CSP (প্রথমে Report-Only) টেস্ট করা উচিত।
