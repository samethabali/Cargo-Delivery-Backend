# 🚚 Cargo Delivery & Route Optimization System

![Node.js](https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)
![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white)
![PostGIS](https://img.shields.io/badge/PostGIS-002F4B?style=for-the-badge&logo=postgresql&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-DC382D?style=for-the-badge&logo=redis&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![Socket.io](https://img.shields.io/badge/Socket.io-black?style=for-the-badge&logo=socket.io&logoColor=white)

**Kargo Dağıtım ve Rota Optimizasyon Sistemi**, lojistik süreçlerini dijitalleştiren, kuryelerin canlı GPS konumlarını harita üzerinde gerçek zamanlı takip eden ve Google OR-Tools entegrasyonu ile araç rotalarını (VRP - Vehicle Routing Problem) optimize eden çok servisli (microservice-ready) uçtan uca bir kargo yönetim platformudur.

---

## 🎯 Projenin Hedefleri ve Özellikleri

Bu projenin temel amacı, geleneksel kargo ve lojistik sistemlerindeki gecikme, yüksek operasyonel maliyet ve rota belirsizliği sorunlarını modern web ve mikroservis teknolojileri ile çözmektir.

### 🌟 Öne Çıkan Özellikler:
* **📍 Gerçek Zamanlı Kurye & Kargo Takibi:** `Socket.io` ve `Redis` Pub/Sub altyapısı sayesinde kurye konumları ve kargo durum değişiklikleri müşterilere ve yönetim paneline anlık olarak aktarılır.
* **🗺️ Akıllı Rota Optimizasyonu (VRP):** `Python` ve `Google OR-Tools` kütüphanesi kullanılarak en uygun kurye dağıtım rotaları hesaplanır, yakıt ve zaman tasarrufu sağlanır.
* **⚡ Yüksek Performans & Önbellekleme:** `Redis` önbellekleme mekanizması ile veritabanı yükü düşürülür ve sık erişilen verilerin yanıt süreleri optimize edilir.
* **🌍 Coğrafi Veri İşleme (GIS):** `PostgreSQL` + `PostGIS` entegrasyonu sayesinde adres ve kurye koordinatları `GEOGRAPHY(POINT, 4326)` veri tipinde tutulur ve mekânsal (spatial) sorgular desteklenir.
* **🔐 Rol Tabanlı Yetkilendirme (RBAC):** JWT (JSON Web Token) ve `bcryptjs` ile Admin, Kurye ve Müşteri rolleri ayrıştırılmış, güvenli oturum yönetimi sunulmuştur.
* **🖥️ Modern Web Admin Paneli:** `React`, `Vite` ve `Socket.io-client` kullanılarak geliştirilen yönetim ekranı ile canlı kargo haritası, adres/kurye yönetimi ve rota atama işlemleri kolayca yapılır.

---

## 🏗️ Genel Sistem Mimarisi

Sistem, sorumlulukların ayrılması ilkelerine (Separation of Concerns) ve mikroservis mimarisine uygun olarak 4 temel katmandan oluşur:

```mermaid
graph TD
    subgraph Client Layer
        WebAdmin["💻 Web Admin Dashboard\n(React + Vite)"]
        MobileApp["📱 Client / Courier App\n(REST API & WebSocket)"]
    end

    subgraph Application & Gateway Layer
        Backend["🚀 Node.js Express Server\n(REST API & Socket.io)"]
    end

    subgraph Intelligence Service Layer
        Optimizer["🐍 Route Optimizer Service\n(Python FastAPI + Google OR-Tools)"]
    end

    subgraph Data & Persistence Layer
        DB[("🐘 PostgreSQL + PostGIS\n(İlişkisel & Spatial Veri)")]
        Redis[("⚡ Redis Cache & Pub/Sub\n(In-Memory Veri Deposu)")]
    end

    WebAdmin <-->|HTTP REST & WebSockets| Backend
    MobileApp <-->|HTTP REST & WebSockets| Backend
    
    Backend <-->|HTTP Post /solve-vrp| Optimizer
    Backend <-->|SQL Queries| DB
    Backend <-->|Cache & Live Events| Redis
```

### 🧩 Servislerin Rolleri:

1. **Backend Service (`/backend`):** Node.js & Express.js tabanlı ana API gateway ve iş mantığı sunucusudur. Kullanıcı kimlik doğrulama, kargo/adres/rota işlemleri ve Socket.io ile canlı konum yayınlarını yönetir.
2. **Route Optimizer Service (`/route-optimizer`):** Python & FastAPI ile geliştirilen özel matematiksel optimizasyon servisidir. Node.js backend'den aldığı uzaklık/süre matrisini Google OR-Tools ile işleyerek kuryeler için en kısa ve verimli rotayı çözer (`VRP`).
3. **Web Admin Dashboard (`/web-admin`):** React & Vite ile inşa edilen panellerdir. Operatörlerin kargoları, kuryeleri ve canlı haritayı izlemesini sağlar.
4. **Veritabanı & Cache (`/database` & `docker-compose.yml`):** Docker üzerinde PostGIS uzantılı PostgreSQL (spatial sorgular için) ve Redis (hızlı veri ve socket pub/sub için) çalışır.

---

## 🛠️ Teknoloji Yığını (Tech Stack)

| Bileşen | Teknolojiler |
| :--- | :--- |
| **Backend API** | Node.js, Express.js, Socket.io, JWT, Helmet, Express Validator |
| **Optimizasyon Servisi** | Python 3.9+, FastAPI, Google OR-Tools, Uvicorn, Pydantic |
| **Web Admin Panel** | React 19, Vite, React Router DOM, Socket.io Client, Axios |
| **Veritabanı** | PostgreSQL 15, PostGIS 3.3 (Geospatial Data) |
| **Caching & Pub/Sub** | Redis 7 (Alpine) |
| **Konteynerizasyon** | Docker, Docker Compose |

---

## 📁 Proje Dizin Yapısı

```
Cargo-Delivery-Backend/
├── backend/                  # Node.js Express.js REST API & WebSocket Sunucusu
│   ├── src/
│   │   ├── config/           # PostgreSQL ve Redis Bağlantı Ayarları
│   │   ├── controllers/      # İstek İşleyicileri (Auth, Cargo, Courier, Route vs.)
│   │   ├── middleware/       # JWT Auth, Validation ve Güvenlik Filtreleri
│   │   ├── routes/           # API Endpoint Rotaları
│   │   ├── services/         # İş Mantığı Servisleri
│   │   ├── app.js            # Ana Uygulama Başlatıcı
│   │   └── socket.js         # Socket.io Konfigürasyonu
│   └── package.json
├── route-optimizer/          # Python FastAPI Rota Optimizasyon Servisi
│   └── main.py               # Google OR-Tools VRP Çözücü API
├── web-admin/                # React Vite Dashboard Uygulaması
│   ├── src/                  # React Bileşenleri ve Sayfaları
│   └── package.json
├── database/                 # Veritabanı Şemaları ve Scriptleri
│   └── schema.sql            # PostgreSQL + PostGIS SQL Tablo Tanımları
├── docker-compose.yml        # PostgreSQL, PostGIS ve Redis Konteyner Yapılandırması
└── README.md                 # Sistem Dokümantasyonu
```

---

## ⚙️ Kurulum ve Çalıştırma Rehberi

Sistemi lokal ortamınızda adım adım ayağa kaldırmak için aşağıdaki adımları sırasıyla uygulayınız.

### 📋 Ön Gereksinimler

Bilgisayarınızda aşağıdaki araçların kurulu olduğundan emin olunuz:
* **Node.js** (v18.x veya üzeri) & **npm**
* **Python** (v3.9 veya üzeri) & **pip**
* **Docker** & **Docker Compose**
* **Git**

---

### Adım 1: Projeyi Klonlayın

```bash
git clone https://github.com/samethabali/Cargo-Delivery-Backend.git
cd Cargo-Delivery-Backend
```

---

### Adım 2: Docker Servislerini (PostgreSQL & Redis) Başlatın

Ana dizindeyken PostGIS destekli PostgreSQL veritabanını ve Redis önbellek sunucusunu Docker ile başlatın:

```bash
docker-compose up -d
```

*(Opsiyonel)* Veritabanı yönetimi için `pgAdmin` servisine `http://localhost:5050` adresinden erişebilirsiniz.
* **E-posta:** `admin@cargo.com`
* **Şifre:** `admin123`

---

### Adım 3: Veritabanı Şemasını (Schema) Oluşturun

Veritabanı konteyneri çalıştıktan sonra tablosal ve coğrafi şemaları yüklemek için `database/schema.sql` dosyasını çalıştırın:

**Docker üzerinden çalıştırma:**
```bash
docker exec -i cargo_postgres psql -U postgres -d cargo_delivery < database/schema.sql
```

---

### Adım 4: Python Rota Optimizasyon Servisini Çalıştırın

1. `route-optimizer` dizinine geçin:
   ```bash
   cd route-optimizer
   ```
2. Gerekli Python paketlerini yükleyin:
   ```bash
   pip install fastapi uvicorn ortools pydantic
   ```
3. Optimizasyon servisini başlatın:
   ```bash
   python main.py
   ```
   *Servis `http://localhost:8000` portunda çalışacaktır. Swagger dokümantasyonu için `http://localhost:8000/docs` adresini ziyaret edebilirsiniz.*

---

### Adım 5: Node.js Backend API Servisini Çalıştırın

1. Ana dizine dönüp `backend` klasörüne geçin:
   ```bash
   cd ../backend
   ```
2. Bağımlılıkları yükleyin:
   ```bash
   npm install
   ```
3. Ortam değişkenlerini yapılandırmak için `.env` dosyasını kontrol edin / oluşturun:
   ```env
   PORT=3000
   NODE_ENV=development
   DB_HOST=localhost
   DB_PORT=5432
   DB_USER=postgres
   DB_PASS=postgres123
   DB_NAME=cargo_delivery
   REDIS_URL=redis://localhost:6379
   JWT_SECRET=super_secret_jwt_key_123!
   OPTIMIZER_SERVICE_URL=http://localhost:8000
   ```
4. Backend API'yi geliştirme modunda başlatın:
   ```bash
   npm run dev
   ```
   *Backend servisi `http://localhost:3000` portunda yayına girecektir.*

---

### Adım 6: React Web Admin Panelini Çalıştırın

1. Ana dizine dönüp `web-admin` klasörüne geçin:
   ```bash
   cd ../web-admin
   ```
2. Bağımlılıkları yükleyin:
   ```bash
   npm install
   ```
3. Admin panel sunucusunu başlatın:
   ```bash
   npm run dev
   ```
   *Yönetim paneli varsayılan olarak `http://localhost:5173` adresinde açılacaktır.*

---

## 🔌 Temel API Endpoint'leri

| Metot | Endpoint | Açıklama | Yetki |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Yeni kullanıcı/kurye kaydı | Public |
| `POST` | `/api/auth/login` | Oturum açma ve JWT token alma | Public |
| `GET` | `/api/parcels` | Tüm kargoları listeleme | Auth |
| `POST` | `/api/parcels` | Yeni kargo gönderisi oluşturma | User/Admin |
| `GET` | `/api/parcels/:trackingCode` | Kargo durum takibi (Redis Cached) | Public/Auth |
| `POST` | `/api/routes/optimize` | Kuryeler için otomatik VRP rota optimizasyonu | Admin |
| `GET` | `/api/couriers` | Aktif kuryelerin listesi ve konumları | Admin |

---

## 📡 WebSocket Olayları (Socket.io)

| Olay Adı (Event) | Yön | Açıklama |
| :--- | :--- | :--- |
| `track_parcel` | Client -> Server | İlgili kargonun canlı takip odasına katılma (`parcel_TRACKING_CODE`) |
| `courier_location` | Courier -> Server | Kuryenin güncel GPS koordinatlarını sunucuya iletmesi |
| `location_update` | Server -> Client | Canlı kurye konumunun haritaya/istemciye yayınlanması |

---

## 📄 Lisans & Geliştirici

Bu proje **Computer Engineering Student @ Marmara University** - **Samet Can Habalı** tarafından geliştirilmiştir.

* **GitHub:** [@samethabali](https://github.com/samethabali)
