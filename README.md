# Mikro Forge — MVP

Mikro Forge, mini uygulamalar, widget'lar ve izinli script örnekleri üretmek için hazırlanmış React + Vite tabanlı bir başlangıç projesidir. Bu depo, verilen Mikro Forge şartnamesinin **yerel çalışan MVP/prototip kapsamını** uygular; tam platform veya üretim ortamı olarak değerlendirilmemelidir.

## Tasarım

- Apple tarzı sade arayüz: sistem yazı tipi, tek vurgu rengi, ince çizgiler, yarı saydam çubuklar
- Tüm ikonlar ve çizimler SVG'dir (`src/ui/icons.jsx`); emoji veya metin glifi kullanılmaz
- Açık / koyu / sistem teması; seçilen tema proje önizlemesine de otomatik yansır
- Masaüstü: üç sütunlu editör (dosyalar · kod · önizleme). Tablet: Kod/Önizleme sekmeleri. Mobil: alt sekme çubuğu ve alt sayfa (sheet) pencereleri
- Dokunmatik cihazlarda 44 px hedefler, iOS güvenli alan desteği, `prefers-reduced-motion` desteği
- Ana ekrana eklenebilir (PWA manifest + uygulama ikonları)

## Özellikler

- Proje ana ekranı; Mini App, Script, Widget ve Interactive türleri
- Hazır şablonlar: boş mini-app, hesap makinesi, zamanlayıcı, not defteri, quiz, widget ve parametre kartı
- Çok dosyalı proje yapısı; HTML, CSS, JavaScript ve temel JSON dosyaları
- Kod editörü: sözdizimi renklendirme (HTML/CSS/JS/JSON), satır numaraları, Tab/Shift+Tab girinti, akıllı Enter girintisi, geri al/yinele, dosya ekleme ve silme, otomatik kayıt
- Visual Builder: başlık, metin, buton ve kart blokları; ekleme, sıralama, düzenleme, silme
- Gerçek HTML/CSS/JS önizlemesi; `sandbox="allow-scripts"` kullanılan ayrı iframe
- Runtime CSP: harici ağ erişimi varsayılan kapalı; ana uygulamanın DOM'una ve origin'ine doğrudan erişim yok
- Forge API örneği: `forge.ui.showToast`, izin kontrollü `forge.storage.get/set`, `forge.log`
- Proje bazlı izin ekranı; Forge Storage izni verilmeden API çağrısı reddedilir
- Console, runtime durum göstergesi, durdur/yeniden çalıştır
- Yerel kayıt, proje ayarları, sürüm snapshot/restore, favori, kopyalama ve silme
- `.mforge.json` biçiminde proje import/export; dosya yolu, manifest, izin ve boyut doğrulaması
- Açık/koyu/sistem teması, ayarlar penceresi (editör yazı boyutu, depolama kullanımı, kısayollar) ve responsive arayüz
- Klavye kısayolları: Ctrl/Cmd+K yeni proje, `/` arama, Ctrl/Cmd+Enter çalıştır, Ctrl/Cmd+S kaydet
- Node.js testleri ile temel manifest/import/runtime testleri

## Gereksinimler

- Node.js 18 veya üzeri
- npm

## Yerel çalıştırma

```bash
npm install
npm run dev
```

Vite terminalde yerel geliştirme adresini gösterir. Üretim derlemesi:

```bash
npm run build
npm run preview
```

Testleri çalıştırmak için:

```bash
npm test
```

## GitHub Pages ile web sitesi olarak yayınlama (terminal gerekmez)

Bu proje React + Vite kullanır. `src/main.jsx` dosyasını GitHub Pages üzerinde doğrudan açmak doğru değildir; tarayıcı JSX kaynak dosyasını derleyemez. `.github/workflows/main.yml` dosyası GitHub Actions üzerinde projeyi otomatik derler ve `dist/` klasörünü Pages'e gönderir.

1. Bu klasörün **içindeki tüm dosyaları** GitHub deposunun ana dizinine yükle. `package.json`, `index.html`, `src/` ve `.github/` doğrudan depo ana dizininde bulunmalı; `mikro-forge/mikro-forge/` şeklinde çift klasör oluşmamalı.
2. GitHub deposunda **Settings → Pages** bölümünü aç.
3. **Build and deployment → Source** alanında **GitHub Actions** seç.
4. Deponun varsayılan dalına (GitHub'da `Default` olarak işaretlenen dal) bir commit gönder.
5. **Actions** sekmesinde **Deploy Mikro Forge to GitHub Pages** iş akışının tamamlanmasını bekle. Yeşil tik aldıktan sonra Pages adresi aynı Settings → Pages bölümünde görünür.

Her yeni commit sonrasında site otomatik güncellenir. `vite.config.js` içindeki `base: './'` ayarı, sitenin depo alt adresinde (`kullanici.github.io/depo/`) da doğru dosyaları yüklemesini sağlar. Kaynak `index.html` veya `src/main.jsx` dosyalarını doğrudan Pages klasörü olarak seçme; yayımlanan içerik Actions tarafından oluşturulan `dist/` çıktısıdır.

### Yayınlama hata verirse

- **Settings → Pages → Source** değerinin `GitHub Actions` olduğuna bak.
- Depo **Actions** ayarlarında iş akışlarının devre dışı olmadığını kontrol et.
- Actions içindeki başarısız çalışmayı aç; hata `npm install`, test veya build adımındaysa logda ilgili adım görünür.
- Depo ana dizininde `package.json` ve `.github/workflows/main.yml` bulunmalı.

## Proje yapısı

```text
mikro-forge/
├── index.html
├── package.json
├── README.md
├── src/
│   ├── main.jsx
│   ├── styles.css
│   ├── core/
│   │   └── project.js
│   └── ui/
│       ├── App.jsx          # ekranlar ve uygulama durumu
│       ├── components.jsx   # modal, kart, kod editörü vb.
│       ├── icons.jsx        # SVG ikon seti, marka ve çizimler
│       └── highlight.js     # sözdizimi renklendirici
├── public/                  # favicon, PWA manifest, uygulama ikonları
└── tests/
    └── project.test.js
```

## Runtime güvenlik yaklaşımı

Kullanıcı projesinin HTML/CSS/JS içeriği, ana Forge uygulamasından ayrı bir sandbox iframe içinde çalıştırılır. Iframe `allow-scripts` dışında yetki almaz; `allow-same-origin`, popup, top-navigation veya form izinleri verilmez. Runtime CSP harici script, stil ve ağ bağlantılarını kapatır. Parent mesajları iframe `contentWindow` kaynağına ve proje ID'sine göre doğrular. API köprüsü yalnızca tanımlı metotları kabul eder; Forge Storage isteği için proje izni gerekir ve proje başına 50 KB saklama kotası uygulanır.

Bu tasarım **tam güvenlik denetimi yerine geçmez**. Gerçek ürün yayınından önce ayrı origin üzerinde sandbox, CSP, browser uyumluluğu, mesaj şemaları, kaynak/CPU limitleri, API proxy, depolama izolasyonu ve saldırı testleri uzman incelemesinden geçirilmelidir.

## Bilinen MVP sınırları

- Veriler varsayılan olarak yalnızca tarayıcının `localStorage` alanında saklanır; hesap, backend, bulut eşitleme ve iş birliği yoktur.
- Kod editörü tam teşekküllü Monaco/CodeMirror değildir; autocomplete, lint ve bul/değiştir bulunmaz. Renklendirme hafif bir ayrıştırıcıyla yapılır (90 KB üzeri dosyalarda kapalıdır).
- Visual Builder sınırlı bir blok listesi sunar; genel amaçlı sürükle-bırak canvas değildir.
- Scriptler yalnızca kendi Forge önizleme sandbox'larında çalışır. Rastgele web sitelerine erişim ve tarayıcı eklentisi desteği yoktur.
- Ağ izni listede görünür ancak runtime CSP nedeniyle MVP'de ağ istekleri kapalıdır.
- Paylaşım bağlantısı, public marketplace, backend publish, gelişmiş rollback/diff ve mikro servis entegrasyonları uygulanmamıştır.
- Erişilebilirlik, performans, mobil cihaz ve güvenlik kontrolleri için kapsamlı manuel QA henüz yapılmamıştır.

## Forge API örneği

```js
// Manifest'te "forge-storage" izni açık olmalıdır.
await forge.storage.set('theme', { mode: 'dark' });
const theme = await forge.storage.get('theme');
forge.ui.showToast('Merhaba Forge');
forge.log('Runtime mesajı');
```

## Lisans

Başlangıç deposu olarak paylaşılmıştır. Yayınlamadan önce kendi ürün lisansını ve üçüncü taraf bağımlılık koşullarını belirle.
