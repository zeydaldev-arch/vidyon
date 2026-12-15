# VİDYON

**Yeni Nesil Video Platformu**  
ZEYDRION FORGE ENTERTAINMENT bünyesinde geliştirilen video paylaşım platformu projesi.

> Build the Future. Forge the Impossible.

## Proje hakkında

VİDYON; içerik üreticilerinin video paylaşabildiği, izleyicilerin içerikleri keşfedebildiği ve toplulukların etkileşim kurabildiği modern bir video platformu olarak geliştirilmektedir.

## Hedeflenen özellikler

- Video keşfetme, arama ve kategori filtreleme
- Video izleme ve oynatma deneyimi
- Kullanıcı hesapları ve kanal profilleri
- Beğeni, yorum ve abonelik sistemi
- Video yükleme ve içerik yönetimi
- İzleme geçmişi ve kişiselleştirilmiş öneriler
- Duyarlı web arayüzü
- Android ve iOS uygulamaları
- Erişilebilirlik, güvenlik ve gizlilik odaklı tasarım

## Teknoloji yaklaşımı

İlk web arayüzü HTML, CSS ve JavaScript ile hazırlanacaktır. Üretim ortamı için API, veritabanı, kimlik doğrulama, dosya depolama ve video dönüştürme/akış altyapısı ayrıca geliştirilecektir.

Önerilen bileşenler:
- Web: HTML, CSS, JavaScript
- API: Python / FastAPI
- Veritabanı: PostgreSQL
- Video işleme: FFmpeg
- Video akışı: HLS
- Mobil: Flutter

Bu teknoloji listesi hedef mimariyi ifade eder; henüz kurulmuş veya canlıya alınmış servisleri göstermez.

## Depo yapısı

```text
vidyon/
├── index.html
├── style.css
├── script.js
├── README.md
├── .gitignore
└── assets/
    ├── logo.svg
    └── favicon.svg
```

## Geliştirme

Projeyi yerel bilgisayarında çalıştırmak için depoyu klonla ve `index.html` dosyasını tarayıcıda aç. Daha kapsamlı geliştirme aşamasında yerel bir geliştirme sunucusu kullanılması önerilir.

## Backend kurulumu

Gerçek API ve veritabanı altyapısının başlangıç sürümü `backend/` klasöründedir.

- FastAPI REST API
- PostgreSQL + SQLAlchemy
- Argon2 parola hashleme ve JWT oturumları
- Video yükleme ve FFmpeg ile HLS dönüştürme
- Beğeni ve yorum API'leri

Başlatma adımları için [backend/README.md](backend/README.md) dosyasına bak. Yerel geliştirme için Docker Desktop ve Docker Compose gerekir. API çalıştığında dokümantasyon `http://localhost:8000/docs` adresinde açılır.

**Not:** Backend kaynak kodu depoya eklenmiştir; henüz internette barındırılan bir sunucuya dağıtılmamıştır. Mevcut statik web arayüzü de API'ye henüz bağlanmış değildir.

## Geliştirme aşaması

VİDYON aktif geliştirme aşamasındadır. Bu depo başlangıç dosyalarını ve proje dokümantasyonunu içerir. Gerçek kullanıcı hesapları, video yükleme, kalıcı veri saklama ve canlı video akışı backend tamamlanmadan kullanılabilir değildir.

## Marka

**VİDYON**  
ZEYDRION FORGE ENTERTAINMENT  
*Build the Future. Forge the Impossible.*
