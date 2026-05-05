# FindIt – Retail In-Store Item Finder

A premium mobile-first web app that helps customers find items in physical stores by scanning a QR code. Built with Next.js, TypeScript, Tailwind CSS, and Supabase.

---

## ✨ Features

### Customer Experience
- **Scan & search in under 5 seconds** – no login, no app install
- **Fuzzy search** with typo tolerance (Fuse.js)
- **Aisle result card** with number, title, and location hint
- **Related items** nearby in-store
- **"Ask a staff member"** fallback for unmatched searches
- Mobile-first, one-handed UI with bold typography

### Admin Dashboard
- Create and manage stores
- Manage aisles and item mappings
- Bulk CSV upload of mappings
- Analytics: top searches, failed searches, scan sources
- Suggested missing items (from failed search logs)
- QR URL generator per source (entrance, trolley, aisle-end, basket)

---

## 🚀 Quick Start

### 1. Clone and install

```bash
git clone https://github.com/your-org/findit
cd findit
npm install
```

### 2. Set up Supabase

1. Create a project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run the contents of `schema.sql`
   - This creates all tables and inserts the Demo Supermarket seed data
3. Copy your project URL and anon key from **Project Settings → API**

### 3. Environment variables

Create a `.env.local` file in the root:

```env
# Supabase – public (safe to expose in browser)
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here

# Supabase – server-side only (never expose to browser)
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here

# Base URL for QR code generation (set to your Vercel URL after deploy)
NEXT_PUBLIC_BASE_URL=http://localhost:3000
```

### 4. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) – you'll be redirected to the Demo Supermarket search page.

**Admin dashboard:** [http://localhost:3000/admin](http://localhost:3000/admin)

---

## 🌐 Deployment (Vercel)

1. Push to GitHub
2. Import project in [Vercel](https://vercel.com)
3. Add environment variables in Vercel dashboard (same as `.env.local`)
4. Set `NEXT_PUBLIC_BASE_URL` to your Vercel deployment URL
5. Deploy!

---

## 📱 QR Code URLs

Use any QR generator (e.g. [qr-code-generator.com](https://qr-code-generator.com)) with these URL formats:

| Location | URL |
|---|---|
| Entrance | `https://your-app.vercel.app/s/demo-supermarket?source=entrance` |
| Trolley | `https://your-app.vercel.app/s/demo-supermarket?source=trolley` |
| Aisle-end | `https://your-app.vercel.app/s/demo-supermarket?source=aisle-end` |
| Basket | `https://your-app.vercel.app/s/demo-supermarket?source=basket` |

The `source` parameter is logged against each search for analytics.

---

## 📁 Project Structure

```
findit/
├── app/
│   ├── layout.tsx               # Root layout (fonts, metadata)
│   ├── page.tsx                 # Root → redirects to demo store
│   ├── globals.css              # Design tokens + animations
│   ├── s/
│   │   └── [storeSlug]/
│   │       ├── page.tsx         # Customer search page (server)
│   │       └── StoreSearchClient.tsx  # Customer UI (client)
│   ├── admin/
│   │   ├── layout.tsx           # Admin sidebar layout
│   │   ├── page.tsx             # Admin dashboard
│   │   └── stores/
│   │       ├── page.tsx         # Stores list
│   │       ├── CreateStoreForm.tsx
│   │       └── [storeId]/
│   │           ├── page.tsx     # Store detail + QR URLs
│   │           ├── mappings/
│   │           │   ├── page.tsx
│   │           │   └── MappingsClient.tsx  # Add/edit/CSV upload
│   │           └── analytics/
│   │               └── page.tsx # Analytics charts
│   └── api/
│       ├── search/route.ts      # Search endpoint (edge)
│       ├── stores/route.ts      # Stores CRUD
│       └── analytics/route.ts  # Analytics endpoint
├── lib/
│   ├── supabase.ts              # Supabase client
│   ├── database.types.ts        # TypeScript types
│   └── search.ts                # Fuzzy search logic (Fuse.js)
├── schema.sql                   # Full DB schema + seed data
├── example-upload.csv           # CSV upload example
└── README.md
```

---

## 📋 CSV Upload Format

Columns (comma-separated):

```
item_name, synonyms, category, aisle_number, hint, related_items
```

- **synonyms**: pipe-separated `|` e.g. `spaghetti|penne|fusilli`
- **related_items**: pipe-separated `|` e.g. `olive oil|parmesan`
- **aisle_number**: must match an existing aisle number for this store

Example: see `example-upload.csv`

---

## 🔍 Search Logic

1. Query is normalised (lowercased, trimmed)
2. Exact match checked first against `item_name` and `synonyms`
3. Fuzzy match via Fuse.js against combined `item_name + synonyms + category`
4. Fuzzy threshold: 0.45 (tunable in `lib/search.ts`)
5. Every search is logged to `searches` table (non-blocking)
6. Failed searches surface in admin analytics as "suggested missing items"

---

## 🗄️ Database Schema

| Table | Purpose |
|---|---|
| `stores` | Retail locations |
| `aisles` | Aisles per store with number and title |
| `item_mappings` | Items → aisles with synonyms, hints, related items |
| `searches` | Search log for analytics |

Row Level Security is enabled. Customers can read stores/aisles/mappings and insert searches. Admin writes use the service role key (bypasses RLS).

---

## 🎨 Brand Customisation

Each store can have a `brand_colour` (hex). The customer-facing page applies this as the accent colour automatically. Set it in the admin store editor.

---

## 📈 Roadmap (post-MVP)

- [ ] Supabase Auth for admin login
- [ ] In-app QR code rendering
- [ ] Store-level product image uploads
- [ ] Webhook alerts for high-frequency failed searches
- [ ] Multi-language support
- [ ] Progressive Web App (PWA) manifest
- [ ] Department-level groupings
