<div align="center">

<img src="frontend/public/logo.png" alt="AnCar" width="120" />

# AnCar

**Araç Servis ve Bakım Takip Sistemi · Vehicle Service & Maintenance Tracking System**

<p>
  <img src="https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black" />
  <img src="https://img.shields.io/badge/Vite-5-646CFF?style=for-the-badge&logo=vite&logoColor=white" />
  <img src="https://img.shields.io/badge/Tailwind-3-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" />
  <img src="https://img.shields.io/badge/Express-4-000000?style=for-the-badge&logo=express&logoColor=white" />
  <img src="https://img.shields.io/badge/Prisma-5-2D3748?style=for-the-badge&logo=prisma&logoColor=white" />
  <img src="https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite&logoColor=white" />
  <img src="https://img.shields.io/badge/Three.js-000000?style=for-the-badge&logo=threedotjs&logoColor=white" />
</p>

<p>
  <img src="https://img.shields.io/badge/durum%20%2F%20status-final-f5b324?style=flat-square" />
  <img src="https://img.shields.io/badge/Ankara%20%C3%9Cniversitesi-D%C3%B6nem%20Bitirme%20Projesi-14287f?style=flat-square" />
</p>

### 🌐 [Türkçe](#-türkçe) · [English](#-english)

</div>

---

## 🇹🇷 Türkçe

> Servise giren bir aracın kayıttan teslime kadar tüm yolculuğunu tek bir sistemden, şeffaf şekilde takip etmek.

### ✨ Özellikler

| | Özellik | Açıklama |
|---|---|---|
| 🔐 | **Akıllı tek giriş** | Tek giriş ekranı; sistem müdür, usta ve müşteriyi kendisi ayırt eder |
| 📱 | **Usta için 2 adımlı doğrulama** | Telefon + TC ile giriş, ardından SMS kodu *(SMS şu an simülasyon)* |
| 🚗 | **Araç kaydı** | Plaka, marka, model, km, müşteri şikâyeti ve 4 yönden fotoğraf |
| 📦 | **Depo ve raf yönetimi** | Parçalar araç tipine göre otomatik olarak doğru rafa yerleşir |
| 👥 | **Personel yönetimi** | Usta ekleme, düzenleme; işten çıkan personel silinmez, pasife alınır |
| 📊 | **Rapor çarkı** | En çok kullanılan parçalar, usta performansı, marka dağılımı, gelir özeti |
| 🛡️ | **Rol bazlı yetki** | JWT ile oturum, her istekte rol kontrolü |
| 🎮 | **3D arayüz** | Three.js ile interaktif araç ve garaj sahneleri |

### 👤 Roller

| Rol | Giriş | Yetkiler |
|---|---|---|
| **Müdür** | Okul numarası + şifre | Araç kaydı, personel, depo, raporlar |
| **Usta** | Telefon + TC → SMS kodu | Atanan araçlar ve durum güncelleme |
| **Müşteri** | TC + araç plakası | Kendi aracının durumunu görme |

### 🔄 Servis Süreci

```
Kayıt ─▶ Sırada ─▶ İşlemde ─▶ Teslime Hazır ─▶ Teslim Edildi
                     │  ▲
                     ▼  │
                Parça Bekliyor
```

### 🛠️ Teknolojiler

- **Frontend:** React 18, Vite, Tailwind CSS, React Router, Framer Motion, Three.js (React Three Fiber)
- **Backend:** Node.js, Express, Prisma ORM, SQLite
- **Güvenlik:** JWT, bcrypt, Multer (dosya yükleme)

### 🚀 Kurulum

**Gereksinimler:** Node.js 18+

```bash
# 1. Backend
cd backend
npm install
cp .env.example .env        # .env içindeki değerleri doldur
npx prisma generate
npx prisma db push          # veritabanı tablolarını oluşturur / günceller
npm run prisma:seed         # müdür hesabını oluşturur
npm run dev                 # http://localhost:5000

# 2. Frontend (yeni terminal)
cd frontend
npm install
npm run dev                 # http://localhost:5173
```

### 🌍 Yayına Alma (Railway)

Uygulama tek bir sunucu olarak yayınlanır: backend hem API'yi hem derlenmiş frontend'i hem de yüklenen fotoğrafları sunar.

1. GitHub reposunu Railway'de yeni proje olarak bağla (kök klasör; `package.json` içindeki `build` ve `start` komutları otomatik çalışır).
2. Servise bir **Volume** ekle, bağlama yolu: `/data`
3. Servisin **Variables** bölümüne ekle:

| Değişken | Değer |
|---|---|
| `DATABASE_URL` | `file:/data/ancar.db` |
| `UPLOAD_DIR` | `/data/uploads` |
| `JWT_SECRET` | 64 karakterlik rastgele bir anahtar |
| `MANAGER_STUDENT_ID` / `MANAGER_PASSWORD` / `MANAGER_FULLNAME` | Müdür hesabı |

4. **Settings → Networking → Generate Domain** ile site adresini al.

Veritabanı ve fotoğraflar `/data` diskinde tutulduğu için yeniden başlatmada silinmez.

### ⚙️ Ortam Değişkenleri (`backend/.env`)

| Değişken | Açıklama |
|---|---|
| `PORT` | Backend portu (varsayılan `5000`) |
| `DATABASE_URL` | SQLite dosya yolu, örn. `file:./ancar.db` |
| `JWT_SECRET` | Token imzalama anahtarı, uzun ve rastgele olmalı |
| `MANAGER_STUDENT_ID` | Seed ile oluşturulacak müdürün okul numarası |
| `MANAGER_PASSWORD` | Müdür şifresi |
| `MANAGER_FULLNAME` | Müdürün adı soyadı |

> ⚠️ `.env` dosyası gizli bilgiler içerir, repoya eklenmez.

### 📁 Proje Yapısı

```
AnCar/
├── backend/
│   ├── prisma/          # Veritabanı şeması ve seed
│   ├── src/
│   │   ├── config/      # Prisma bağlantısı
│   │   ├── controllers/ # İş mantığı (araç, stok, personel, rapor, giriş)
│   │   ├── middleware/  # JWT, rol kontrolü, dosya yükleme
│   │   ├── routes/      # API uç noktaları
│   │   └── services/    # SMS, OCR
│   └── uploads/         # Yüklenen araç ve parça fotoğrafları
└── frontend/
    ├── public/          # 3D modeller ve görseller
    └── src/
        ├── api/         # Axios istemcisi
        ├── components/  # Müdür, usta, müşteri ve ortak bileşenler
        ├── context/     # Oturum yönetimi
        └── pages/       # Sayfalar
```

### 🗺️ Yol Haritası

- [x] Tek noktadan akıllı giriş ve usta için SMS doğrulama
- [x] Araç kaydı ve fotoğraf yükleme
- [x] Depo, raf ve parça yönetimi
- [x] Personel yönetimi
- [x] Rapor çarkı ve rol bazlı yetkilendirme
- [x] Usta paneli: atanan araçlar ve durum güncelleme
- [x] Kullanılan parçanın stoktan düşmesi, işçilik ve toplam ücret hesabı
- [x] Ustalar arası araç transferi
- [x] Müşterinin aracını canlı takip etmesi
- [ ] Backend'in internette yayınlanması

### 🤖 Yapay Zekâ Beyanı

Bu projede hata ayıklama, kod düzenleme, güvenlik iyileştirmeleri, dokümantasyon ve sunum hazırlığında yapay zekâ (Claude) desteği alınmıştır. Ayrıntılar proje raporunun ilgili bölümünde yer almaktadır.

### 👨‍💻 Geliştirici

**Muhammed Talha Karadaş** · Ankara Üniversitesi · Dönem Bitirme Projesi

<div align="right"><a href="#ancar">⬆ Başa dön</a></div>

---

## 🇬🇧 English

> Track a vehicle's entire journey through the service, from check-in to delivery, transparently and from a single system.

### ✨ Features

| | Feature | Description |
|---|---|---|
| 🔐 | **Smart single login** | One login screen; the system tells managers, technicians and customers apart |
| 📱 | **2-step verification for technicians** | Phone + national ID, then an SMS code *(SMS is currently simulated)* |
| 🚗 | **Vehicle check-in** | Plate, brand, model, mileage, customer complaint and photos from 4 sides |
| 📦 | **Warehouse & shelf management** | Parts are automatically placed on the right shelf by vehicle type |
| 👥 | **Staff management** | Add and edit technicians; dismissed staff are deactivated, not deleted |
| 📊 | **Report wheel** | Most used parts, technician performance, brand distribution, revenue summary |
| 🛡️ | **Role-based access** | JWT sessions with a role check on every request |
| 🎮 | **3D interface** | Interactive car and garage scenes built with Three.js |

### 👤 Roles

| Role | Login | Permissions |
|---|---|---|
| **Manager** | Student ID + password | Vehicle check-in, staff, warehouse, reports |
| **Technician** | Phone + national ID → SMS code | Assigned vehicles and status updates |
| **Customer** | National ID + licence plate | View own vehicle's status |

### 🔄 Service Flow

```
Check-in ─▶ Queued ─▶ In Progress ─▶ Ready for Delivery ─▶ Delivered
                         │  ▲
                         ▼  │
                    Waiting for Parts
```

### 🛠️ Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS, React Router, Framer Motion, Three.js (React Three Fiber)
- **Backend:** Node.js, Express, Prisma ORM, SQLite
- **Security:** JWT, bcrypt, Multer (file uploads)

### 🚀 Getting Started

**Requirements:** Node.js 18+

```bash
# 1. Backend
cd backend
npm install
cp .env.example .env        # fill in the values in .env
npx prisma generate
npx prisma db push          # creates the database tables
npm run prisma:seed         # creates the manager account
npm run dev                 # http://localhost:5000

# 2. Frontend (new terminal)
cd frontend
npm install
npm run dev                 # http://localhost:5173
```

### ⚙️ Environment Variables (`backend/.env`)

| Variable | Description |
|---|---|
| `PORT` | Backend port (default `5000`) |
| `DATABASE_URL` | SQLite file path, e.g. `file:./ancar.db` |
| `JWT_SECRET` | Token signing key, should be long and random |
| `MANAGER_STUDENT_ID` | Student ID of the manager created by the seed |
| `MANAGER_PASSWORD` | Manager password |
| `MANAGER_FULLNAME` | Manager's full name |

> ⚠️ The `.env` file contains secrets and is not committed to the repository.

### 🗺️ Roadmap

- [x] Smart single login and SMS verification for technicians
- [x] Vehicle check-in with photo upload
- [x] Warehouse, shelf and parts management
- [x] Staff management
- [x] Report wheel and role-based authorization
- [x] Technician panel: assigned vehicles and status updates
- [x] Deducting used parts from stock, labour and total price calculation
- [x] Vehicle transfers between technicians
- [x] Live vehicle tracking for customers
- [ ] Deploying the backend online

### 🤖 AI Disclosure

AI assistance (Claude) was used in this project for debugging, code refactoring, security improvements, documentation and presentation preparation. Details are provided in the relevant section of the project report.

### 👨‍💻 Developer

**Muhammed Talha Karadaş** · Ankara University · Senior Term Project

<div align="right"><a href="#ancar">⬆ Back to top</a></div>