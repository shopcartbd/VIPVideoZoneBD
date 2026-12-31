# VIPVideoZoneBD — Cloudflare Pages-এ ডিপ্লয় (বাংলা, শুধু মোবাইল)

> ℹ️ **প্রধান হোস্ট এখন Vercel** — সাইট ইতিমধ্যেই https://vip-video-zone-bd.vercel.app এ লাইভ এবং GitHub-এ পুশ হলেই নিজে নিজে আপডেট হয় (গাইড: `DEPLOY_VERCEL_BN.md`)।
> এই গাইডটি রাখা হয়েছে **বিকল্প হিসেবে** — Cloudflare Pages-এ ZIP আপলোড করে একই সাইট চালাতে চাইলে ব্যবহার করুন।

এই গাইডটি পুরোটা মোবাইল ব্রাউজার থেকেই করা যাবে — **কোনো কম্পিউটার, GitHub বা কম্যান্ড লাইন লাগবে না।**
ওয়েবসাইটটি **Static Export** হিসেবে বানানো, তাই Cloudflare Pages-এ শুধু একটি ZIP আপলোড করলেই সাইট চালু হয়ে যাবে।

---

## ১. প্রথমে বুঝে নিন (৩টি বিষয়)

1. **সাইটটি স্ট্যাটিক:** সব পেজ আগেই তৈরি হয়ে যায় (HTML/CSS/JS)। কোনো সার্ভার চলে না।
2. **Supabase ব্রাউজার থেকে চলে:** ভিজিটর-অ্যাডমিন সব ডাটা সরাসরি Supabase থেকে ব্রাউজারে আসে। নিরাপত্তা দেয় **Row Level Security (RLS)** — ডাটাবেসের ভেতরে।
3. **বিল্ডের সময় কী বসে যায়:** `NEXT_PUBLIC_SUPABASE_URL` আর `NEXT_PUBLIC_SUPABASE_ANON_KEY` বিল্ডের সময় ফাইলের ভেতরে লিখে দেওয়া হয়। কী বদলালে **আবার বিল্ড করে নতুন ZIP** আপলোড করতে হবে।

> ⚠️ `service_role` secret কী কখনো ব্যবহার করবেন না — স্ট্যাটিক সাইটে তা সবার জন্য খোলা হয়ে যাবে।

---

## ২. যা যা লাগবে (চেকলিস্ট)

| দরকার | কোথায় |
|---|---|
| Supabase Project URL + **anon** key | Supabase Dashboard → Project Settings → API |
| অ্যাডমিন ইউজার তৈরি (role = admin) | `SUPABASE_SETUP_BN.md` → ধাপ ৪ |
| Supabase Auth → Site URL সেট | `SUPABASE_SETUP_BN.md` → ধাপ ৫.১ |
| Cloudflare অ্যাকাউন্ট (ফ্রি) | [dash.cloudflare.com/sign-up](https://dash.cloudflare.com/sign-up) |
| `vipvideozonebd-cloudflare-pages.zip` ফাইল | এই প্রজেক্টের রুটে বানানো ফাইল (দেখুন ধাপ ৩) |

---

## ৩. ডিপ্লয় করার জন্য ZIP ফাইল তৈরি (ফোন থেকেই)

ZIP-টি রিপোর বাইরে (বিল্ড আর্টিফ্যাক্ট, Git-এ কমিট করা হয় না)। বানাতে হলে:
`npm install && npm run build` তারপর `npm run package:out` → রুটে `vipvideozonebd-cloudflare-pages.zip` তৈরি হবে।

কীভাবে নতুন ZIP বানাবেন (কী বদলালে বা কনটেন্ট/ডিজাইন বদলালে):

- **সহজ উপায় (সুপারিশ):** এই এজেন্টকে বলুন —
  “আমার Supabase URL ও anon key দিয়ে নতুন Cloudflare ZIP বানিয়ে দাও”।
  এজেন্ট বিল্ড করে নতুন ZIP দিয়ে দেবে, আপনি সেটি ফোনে ডাউনলোড করবেন।
- **নিজে করতে চাইলে:** যেকোনো মোবাইল টার্মিনাল/অনলাইন এডিটরে `npm install && npm run build` চালান —
  বিল্ড শেষে `out/` ফোল্ডারের **ভেতরের সব ফাইল** ZIP করুন (`out` ফোল্ডারটি নয়, ভেতরের ফাইলগুলো)।

> 📌 ZIP-এর রুটে `index.html`, `_redirects`, `_next/` ফোল্ডার দেখা যাবে — এটাই সঠিক গঠন।

---

## ৪. Cloudflare Pages-এ আপলোড (Direct Upload)

1. মোবাইল ব্রাউজারে [dash.cloudflare.com](https://dash.cloudflare.com) খুলে লগইন করুন।
2. বাম মেনু থেকে **Workers & Pages** → **Create application** (কিছু অ্যাকাউন্টে **Create** বাটন)।
3. **Pages** ট্যাব → **Upload assets** বাটনে চাপ দিন।
4. **Project name** দিন: `vipvideozonebd`
   (চাইলে অন্য নাম, তবে মনে রাখবেন — সাইটের ঠিকানা হবে `https://<project-name>.pages.dev`)।
5. **Create project** চাপুন।
6. **Upload your assets** স্ক্রিনে **Select from computer** চেপে ফোন থেকে `vipvideozonebd-cloudflare-pages.zip` বেছে নিন।
   (ফোনে ZIP সিলেক্ট না করালে ফোনের ফাইল ম্যানেজার দিয়ে আগে ফাইলটি “Downloads” ফোল্ডারে রাখুন।)
7. **Deploy site** চাপুন। ৩০–৬০ সেকেন্ডে ডিপ্লয় শেষ হবে।
8. সাইটের ঠিকানা পাবেন: **`https://vipvideozonebd.pages.dev`**

> ZIP আপলোড কাজ না করলে: `out` ফোল্ডারের ফাইলগুলো ড্র্যাগ করে দিতে হবে — মোবাইলে এটি কষ্টকর, তাই ZIP-ই সবচেয়ে সহজ।

---

## ৫. ডিপ্লয়ের পরে ৫ মিনিটের চেক

| # | কী দেখবেন | কোথায় |
|---|---|---|
| ১ | হোমপেজ খোলা যাচ্ছে | `https://vipvideozonebd.pages.dev` |
| ২ | মুভি/সিরিজ পেজ খোলা যাচ্ছে | `…/movie/shadows-of-dhaka/` |
| ৩ | ভিডিও প্লেয়ার, Download বাটন | মুভি পেজে |
| ৪ | ডাউনলোড ইন্টারস্টিশিয়াল (১০ সেকেন্ড কাউন্টডাউন) | Download চাপলে `…/download/movie/<slug>/` |
| ৫ | অ্যাডমিন লগইন | `…/admin/login/` |
| ৬ | Dashboard-এ সংখ্যা দেখাচ্ছে | লগইনের পরে `…/admin/` |

যদি হোমপেজে “No titles published yet” দেখায় কিন্তু আপনার ডাটাবেসে পাবলিশ করা কনটেন্ট আছে, তার মানে **Supabase কী বিল্ডে বসেনি** — ধাপ ৩ অনুযায়ী নতুন ZIP বানিয়ে আবার আপলোড করুন।

---

## ৬. অ্যাডমিন হিসেবে ব্যবহার

1. `https://vipvideozonebd.pages.dev/admin/login/` খুলুন।
2. Supabase-এ তৈরি করা অ্যাডমিন ইমেইল ও পাসওয়ার্ড দিন।
3. লগইন হলে ড্যাশবোর্ড: মুভি, সিরিজ/এপিসোড, ক্যাটাগরি, বিজ্ঞাপন, ডাউনলোড সেটিংস।
4. কনটেন্ট যোগ করার পর **সাইটে সাথে সাথে দেখা যাবে** (কোনো নতুন বিল্ড লাগবে না) — কারণ ডাটা ব্রাউজারেই Supabase থেকে আসে।
   নতুন বিল্ড লাগবে শুধু ডিজাইন/কোড বদলালে।

> লগইন না হলে: Supabase → Authentication → Users-এ ইউজারটি Confirmed কিনা দেখুন, এবং `profiles` টেবিলে ওই ইউজারের `role = 'admin'` কিনা দেখুন।

---

## ৭. নতুন সংস্করণ আপলোড (আপডেট)

1. **Workers & Pages** → `vipvideozonebd` প্রজেক্টে যান।
2. **Create deployment** (বা **Deployments** → **Upload**) চাপুন।
3. নতুন ZIP আপলোড করে **Deploy** দিন।
4. পুরনো সংস্করণ কয়েক সেকেন্ডেই বদলে যাবে; চাইলে **Rollback** দিয়ে আগেরটায় ফেরা যাবে।

> টিপস: শুধু কনটেন্ট (মুভি/সিরিজ/বিজ্ঞাপন) বদলাতে নতুন ডিপ্লয় লাগে না — সেটা অ্যাডমিন প্যানেল থেকেই হবে।

---

## ৮. নিজের ডোমেইন যোগ করা (ঐচ্ছিক)

1. প্রজেক্ট → **Custom domains** → **Set up a domain**।
2. `vipvideozonebd.com` লিখুন → Cloudflare যে DNS রেকর্ড দেবে সেটি ডোমেইনের DNS-এ যোগ করুন।
3. তারপর Supabase → Authentication → URL Configuration-এ **Site URL** ও **Redirect URLs**-এ নতুন ডোমেইনটি যোগ করুন।
4. নতুন ডোমেইন দিয়ে অ্যাডমিন লগইন করে দেখুন।

---

## ৯. সমস্যা ও সমাধান

| সমস্যা | কারণ ও সমাধান |
|---|---|
| সাদা 페이지 (white screen) | ZIP-এর ভেতরে `index.html` নেই — ZIP করার সময় `out` ফোল্ডারের **ভেতরের** ফাইলগুলো ZIP করুন |
| হোমপেজে নমুনা কনটেন্ট দেখাচ্ছে | বিল্ডের সময় Supabase কী বসেনি → `.env.local`-এ কী দিয়ে নতুন ZIP বানান |
| মুভি/সিরিজ পেজ ৪০৪ | `_redirects` ফাইলটি ZIP-এর রুটে আছে কিনা দেখুন (এটি ছাড়া `/movie/<slug>` কাজ করবে না) |
| অ্যাডমিন লগইন হচ্ছেনা | Supabase → Authentication → URL Configuration-এ Site URL ঠিক করুন; `profiles.role = 'admin'` যাচাই করুন |
| বিজ্ঞাপন দেখাচ্ছে না | Admin → Advertisements-এ ad code যোগ করে **Enable** করুন (স্লট: `download_interstitial`, `home_top`, ইত্যাদি) |
| ডাউনলোডে কাউন্টডাউন আসছে না | Admin → Download Settings-এ “download ad” চালু করুন **এবং** ওই স্লটে একটি সক্রিয় বিজ্ঞাপন থাকতে হবে; বিজ্ঞাপন না থাকলে ডাউনলোড সাথে সাথে খুলবে (এটি ইচ্ছাকৃত) |
| ভিডিও চলছে না | বাইরের হোস্টিং লিংকটি `https://` কিনা, আর HLS হলে `.m3u8` ঠিক আছে কিনা দেখুন |

---

## ১০. টেকনিক্যাল সারসংক্ষেপ (যিনি কোড দেখবেন)

| বিষয় | বাস্তবায়ন |
|---|---|
| হোস্টিং | Cloudflare Pages (Direct Upload, static assets) |
| Next.js | `output: "export"`, `trailingSlash: true`, `images.unoptimized: true` |
| ডাটা | ব্রাউজারে `@supabase/ssr` browser client (anon key) |
| অ্যাডমিন সুরক্ষা | ক্লায়েন্ট গার্ড (UI) + **Postgres RLS** (আসল নিয়ন্ত্রণ) |
| গভীর লিংক | `public/_redirects` দিয়ে `/movie/*` → `/movie/` (২০০ rewrite), পেজ নিজেই URL থেকে slug পড়ে |
| কনফিগ | `next.config.js`, `wrangler.toml`, `public/_redirects` |
| কমান্ড | `npm run build` → `out/` → ZIP → আপলোড |
| CLI (ঐচ্ছিক) | `npx wrangler pages deploy out --project-name vipvideozonebd` |

> নোট: স্ট্যাটিক হোস্টিংয়ে সার্ভার নেই, তাই “সার্ভার-সাইড গার্ড” বলতে এখানে ডাটাবেসের RLS পলিসি বোঝায় — এগুলোই আসল সুরক্ষা। কেউ UI বাইপাস করলেও ডাটাবেস লিখতে পারবে না।
