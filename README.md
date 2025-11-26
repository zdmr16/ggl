# Google Arama Sonuclari Analiz Paneli

Google arama sonuclarini analiz eden, icerik kalitesini degerlendiren ve icerik yazimina yardim eden kapsamli bir web uygulamasi.

## Ozellikler

- **Google Arama**: Keyword bazli arama, ulke secimi, sonuc sayisi kontrolu
- **AdWords Kontrolu**: Reklamlari dahil etme/cikarma secenegi
- **Icerik Cikarma**: Title, H1, Meta Description, Ana icerik
- **Icerik Temizleme**: Ayni domain'den %90+ benzer icerikleri filtreleme
- **Kalite Puanlama**: Domain authority ve Google pozisyonu bazli puanlama
- **Icerik Yazim**: Analiz edilen verilerle icerik olusturma destegi

## Teknoloji Stack

- **Backend**: Node.js + Express.js
- **Frontend**: React 18
- **Database**: SQLite3
- **API**: FireCrawl (Google arama + icerik scraping)

## Kurulum

### Gereksinimler

- Node.js 18+
- npm veya yarn
- FireCrawl API Key

### Backend Kurulumu

```bash
cd backend
cp .env.example .env
# .env dosyasina FireCrawl API key'inizi ekleyin
npm install
npm run dev
```

### Frontend Kurulumu

```bash
cd frontend
cp .env.example .env
npm install
npm start
```

## API Endpoints

### Search API
- `POST /api/search` - Yeni arama baslat
- `GET /api/search` - Tum aramalar
- `GET /api/search/:sessionId` - Arama durumu
- `GET /api/search/:sessionId/results` - Arama sonuclari
- `DELETE /api/search/:sessionId` - Aramayi sil

### Crawl API
- `POST /api/crawl/:sessionId` - Icerik cikarma baslat
- `GET /api/crawl/:sessionId/status` - Crawl durumu
- `POST /api/crawl/:sessionId/recrawl/:resultId` - URL yeniden tara

### Content API
- `GET /api/content/:sessionId` - Icerikleri al
- `GET /api/content/:sessionId/compare` - Icerikleri karsilastir
- `POST /api/content/generate` - Icerik onerileri olustur

## Proje Yapisi

```
google-search-analyzer/
├── backend/
│   ├── src/
│   │   ├── controllers/     # API controller'lari
│   │   ├── services/        # Is mantigi servisleri
│   │   ├── models/          # Veritabani modelleri
│   │   ├── routes/          # API route'lari
│   │   ├── utils/           # Yardimci fonksiyonlar
│   │   └── app.js           # Ana uygulama
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/      # React bileşenleri
│   │   ├── pages/           # Sayfa bileşenleri
│   │   ├── hooks/           # Custom React hooks
│   │   ├── services/        # API servisleri
│   │   └── App.js           # Ana uygulama
│   └── package.json
└── README.md
```

## Kullanim

1. Ana sayfada anahtar kelime girin
2. Ulke ve sonuc sayisini secin
3. "Aramaya Basla" butonuna tiklayin
4. Sonuclar geldiginde "Icerikleri Analiz Et" butonuna tiklayin
5. Analiz tamamlandiginda icerik onerilerini inceleyin

## Lisans

MIT
