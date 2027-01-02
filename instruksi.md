# Panduan & Roadmap Pengerjaan: Multi-Tenant SaaS CRM & Sales Pipeline

Proyek **Multi-Tenant SaaS CRM & Sales Pipeline** (`saas-crm`) dirancang dengan arsitektur modular standar industri untuk menunjukkan pemahaman **isolasi data antar-tenant**, **pemodelan database relasional**, **Role-Based Access Control (RBAC)**, **analitik**, dan **simulasi webhook pembayaran**.

---

## 🛠️ Tech Stack
- **Frontend:** React + TypeScript + Vite + Tailwind CSS + Recharts
- **Backend:** NestJS (Modular Architecture) + TypeScript
- **Database & ORM:** PostgreSQL / SQLite (dev) + Prisma ORM
- **Cache:** In-memory / Redis-compatible Caching Layer
- **Auth & Billing:** JWT Authentication + RBAC Guards + Payment Webhook Simulation

---

## 📂 Struktur Direktori Target
```text
saas-crm/
├── instruksi.md         # Dokumen roadmap, milestone, dan issues
├── README.md            # Dokumentasi arsitektur & cara menjalankan proyek
├── backend/             # NestJS + Prisma REST API
└── frontend/            # React + TypeScript + Recharts SaaS UI
```

---

## 📋 Skema Milestone & Issues

### Milestone 1: Foundation, Multi-Tenant Schema & Auth
- [x] **Issue #1 — Project & Monorepo Setup**
  Inisialisasi `saas-crm/backend` (NestJS + TypeScript + Prisma) dan `saas-crm/frontend` (React + TypeScript + Vite + Tailwind CSS + Recharts).
- [x] **Issue #2 — Multi-Tenant Database Modeling**
  Perancangan skema `Tenant`, `User`, `Membership` (RBAC 4 Role: `OWNER`, `ADMIN`, `SALES_REP`, `VIEWER`), `PipelineStage`, `Lead`, `Deal`, `ActivityLog`, dan `Subscription` dengan isolasi `tenantId` ketat.
- [x] **Issue #3 — JWT Auth, Tenant Context & RBAC Guards**
  Implementasi registrasi/login JWT, middleware/guard ekstraksi `x-tenant-id`, serta `@Roles()` guard untuk perizinan berbasis peran.

### Milestone 2: Core CRM, Leads & Sales Pipeline
- [x] **Issue #4 — Tenant & Team Management API**
  Endpoint manajemen profil perusahaan (tenant), undang anggota tim, dan ubah role.
- [x] **Issue #5 — Leads Management API**
  CRUD Leads dengan pencarian, filter status, dan isolasi data antar-tenant.
- [ ] **Issue #6 — Sales Pipeline & Deals Kanban API**
  Endpoint pengelolaan tahapan pipeline (*Qualification*, *Proposal*, *Negotiation*, *Closed Won/Lost*) dan perpindahan kartu deal.

### Milestone 3: Analytics, Caching & Billing Webhook
- [ ] **Issue #7 — Analytics Dashboard & Caching**
  Endpoint agregasi metrik (total pipeline value, win rate, grafik bulanan) dengan caching layer.
- [ ] **Issue #8 — SaaS Billing & Payment Webhook Simulation**
  Simulasi paket langganan (*Free*, *Pro*, *Enterprise*) dan endpoint webhook pembayaran dengan verifikasi signature.

### Milestone 4: Frontend SaaS UI & Integrasi Portofolio
- [ ] **Issue #9 — Auth, Tenant Switcher & RBAC Layout**
  Halaman Login/Register, pemilih workspace/perusahaan, dan navigasi sesuai role.
- [ ] **Issue #10 — Kanban Pipeline Board & Leads UI**
  Papan Kanban interaktif untuk memindahkan *deal* antar-tahap + tabel manajemen *leads*.
- [ ] **Issue #11 — Analytics Dashboard (Recharts) & Billing UI**
  Grafik analitik interaktif dengan Recharts serta halaman simulasi upgrade paket & webhook.
- [ ] **Issue #12 — Dokumentasi & Integrasi Portofolio**
  `README.md` arsitektur + penambahan proyek ke website portofolio.

---

## ⚙️ Aturan Pengerjaan
1. Pengerjaan dilakukan **berurutan per Issue** mulai dari **Milestone 1 — Issue #1** hingga **Milestone 4 — Issue #12**.
2. Setiap Issue yang selesai ditandai `[x]` pada file `instruksi.md` ini.
3. Setiap perubahan harus teruji (*build/run* tanpa error) sebelum lanjut ke Issue berikutnya.
