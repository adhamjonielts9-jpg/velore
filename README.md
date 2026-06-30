# 🏢 CRM Pro — Professional CRM Tizimi

Production-ready CRM tizimi. Kichik va o'rta bizneslar uchun.

---

## 🚀 Tezkor Ishga Tushirish

### Talablar
- Node.js 20+
- PostgreSQL 14+
- Docker (ixtiyoriy)

---

### 1. Backend

```bash
cd crm-backend

# .env faylini sozlash
cp .env.example .env
# .env faylini tahrirlang

# Paketlarni o'rnatish
npm install

# Prisma generate
npm run db:generate

# Migratsiyalar
npm run db:migrate

# Seed (Super Admin + Modullar)
npm run db:seed

# Ishga tushirish
npm run dev
```

Backend: http://localhost:5000

---

### 2. Frontend

```bash
cd crm-frontend

npm install
npm run dev
```

Frontend: http://localhost:5173

---

### 3. Docker bilan

```bash
cd crm-backend
docker-compose up -d
npm run db:migrate:prod
npm run db:seed
```

---

## 🔐 Kirish

```
URL:      http://localhost:5173/login
Username: admin
Password: Admin@123456
```

---

## 📁 Loyiha Strukturasi

```
Velora/
├── crm-backend/          # Express.js + TypeScript + Prisma
│   ├── src/
│   │   ├── config/       # Env, Logger
│   │   ├── common/       # Errors, Middlewares, Utils
│   │   ├── database/     # Prisma client
│   │   └── modules/      # Auth, Users, Roles, Customers, Deals, Tasks, Meetings, Reports...
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seeds/
│   └── docs/
│
└── crm-frontend/         # React + TypeScript + Vite + Tailwind
    └── src/
        ├── api/          # Axios + API calls
        ├── components/   # UI + Layout
        ├── features/     # Auth, Dashboard, Customers, Deals, Tasks, Meetings, Reports, Admin
        ├── hooks/        # Custom hooks
        ├── lib/          # Utils
        ├── stores/       # Zustand stores
        └── types/        # TypeScript types
```

---

## 🛠 Tech Stack

| Layer     | Texnologiya                              |
|-----------|------------------------------------------|
| Frontend  | React, TypeScript, Vite, Tailwind CSS    |
| UI        | Radix UI, Shadcn, Lucide Icons, Recharts |
| State     | TanStack Query, Zustand                  |
| Backend   | Node.js, Express.js, TypeScript          |
| Database  | PostgreSQL, Prisma ORM                   |
| Auth      | JWT, Refresh Token, bcrypt               |
| Deploy    | Docker, GitHub Actions                   |

---

## ✅ Xususiyatlar

- 🔐 Login/Password autentifikatsiya (JWT + Refresh Token)
- 👥 Dynamic Permission System (DB da)
- 📊 Dashboard (grafiklar)
- 👤 Mijozlar (CRUD + Timeline + Import/Export)
- 💼 Sales Pipeline (Kanban + Drag & Drop)
- ✅ Task Management
- 📅 Uchrashuvlar (Calendar)
- 📈 Hisobotlar (Bar, Line, Pie)
- 📁 File Management
- 🔍 Activity Log
- 🌙 Dark/Light Mode
- 📱 Responsive Design
