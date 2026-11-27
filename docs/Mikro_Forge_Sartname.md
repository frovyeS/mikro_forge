# Mikro Forge --- Ürün ve Teknik Geliştirme Şartnamesi

> **Belge amacı:** Mikro Forge'u geliştirecek ekibe ürün vizyonu,
> kullanıcı deneyimi, editör, kullanıcı script sistemi, mini-app
> üretimi, güvenli çalışma ortamı, API, depolama, test ve yayın
> kriterlerini vermek.
>
> **Ürün vizyonu:** Kullanıcıların Mikro Forge içinde kendi mini
> araçlarını, web arayüzlerini, kişisel özelleştirmelerini, interaktif
> içeriklerini ve izinli scriptlerini oluşturabildiği, düzenlediği, test
> ettiği, kaydettiği ve paylaşabildiği modüler bir üretim ortamı.

------------------------------------------------------------------------

## 1. Forge nedir?

Mikro Forge, kullanıcıların küçük uygulamalar ve interaktif deneyimler
üretmesi için tasarlanmış bir web tabanlı geliştirme ortamıdır. Kod
yazabilen kullanıcılar editörde HTML/CSS/JavaScript veya desteklenen
framework/API'lerle üretim yapabilir; daha az kod bilen kullanıcılar
hazır şablonlar, bileşenler ve basit yapılandırmalarla araç
oluşturabilir.

Forge yalnızca kodu çalıştıran bir sayfa olmamalı. Oluşturma, test etme,
sürümleme, izinleri yönetme, dışa aktarma, paylaşma, yayınlama ve
gerektiğinde geri alma iş akışları olmalı.

### Temel ürün hedefleri

-   Mini araç üretimi.
-   Interaktif web bileşenleri.
-   Kişisel arayüz özelleştirmeleri.
-   Script/extension benzeri işlevler.
-   Mikro ekosistemine entegre mini-app'ler.
-   Basit görsel editör ve kod editörü.
-   Kullanıcı projelerini kaydetme ve yedekleme.
-   Kontrollü paylaşım ve dağıtım.
-   Güvenli, izin bazlı çalışma.
-   Mobilde projeleri görüntüleme, basit düzenleme ve çalıştırma.
-   Masaüstünde tam editör deneyimi.

## 2. Ürün ilkeleri

1.  **Güvenlik ilk tasarım kararıdır:** Kullanıcı kodu güvenilir kabul
    edilmemeli.
2.  **İzinler açık olmalıdır:** Scriptler erişim izinlerini gizlice
    alamamalı.
3.  **Üretim kolay olmalıdır:** Başlangıç şablonları ve örnek projeler
    bulunmalı.
4.  **Kod ve görsel üretim birlikte desteklenmelidir:** Kullanıcı ister
    kodla, ister yapılandırmayla çalışabilmeli.
5.  **Mini-app ve script ayrılmalıdır:** Her iki içerik türü farklı izin
    ve yaşam döngüsü kurallarına sahip olabilir.
6.  **Mikro API kontrollü olmalıdır:** Platform API'si sadece izin
    verilen özellikleri sunmalı.
7.  **Mobil ve PC eşit önemlidir:** Mobilde temel oluşturma ve yönetim
    işlevleri çalışmalı.
8.  **İçerik taşınabilir olmalıdır:** Proje dışa aktarılabilmeli, import
    edilebilmeli ve sürümlenebilmelidir.
9.  **Platformun kendisi kullanıcı kodundan etkilenmemelidir:** Forge
    shell, editör ve hesap sistemleri kullanıcı içeriğinden izole
    olmalı.
10. **Şeffaflık:** Kullanıcı, scriptin ne yaptığını ve hangi izinleri
    istediğini görebilmeli.

------------------------------------------------------------------------

## 3. Kullanıcı içerik türleri

Forge'da oluşturulabilecek içerikler ayrı tipler olarak tanımlanmalı.

### 3.1 Mini araç (Mini App)

Bağımsız küçük web uygulaması: - Hesaplayıcı. - Zamanlayıcı. - Not
aracı. - Görsel yardımcı. - Veri dönüştürücü. - Form. - Küçük oyun veya
interaktif deney. - Kişisel dashboard. - Mikro servislerine bağlanan
kontrollü mini-app.

Mini-app kendi arayüzü, ayarları, yerel verisi ve lifecycle'ı olabilir.
Platform API'lerine erişim, izin ve sandbox üzerinden gerçekleşmelidir.

### 3.2 User script

Tampermonkey benzeri, izinli ve sınırlı script modeli: - Kullanıcının
izin verdiği web sayfasında veya Forge destekli yüzeylerde çalışan
özelleştirme. - Kişisel UI ekleme veya mevcut arayüzün kontrollü
özelleştirilmesi. - Kullanıcı tanımlı tetikleyiciler. - Scriptin çalışma
kapsamı. - Etkinleştir/devre dışı bırak. - Script başına izin listesi. -
Script versiyonu. - Script logları. - Script güncelleme ve geri alma.

**Önemli:** Forge'un ilk sürümünde, keyfi web sitelerine otomatik erişim
ve tüm sayfaların içeriğini değiştirme gibi geniş yetkiler varsayılan
olarak sunulmamalı. Öncelikle Forge içindeki sandbox, belirlenmiş Mikro
sayfaları ve açıkça kullanıcı tarafından izin verilen hedefler
desteklenmeli. Tarayıcı extension mimarisi gerekiyorsa ayrı ürün ve
güvenlik incelemesi yapılmalı.

### 3.3 Widget

Başka bir Forge projesinde veya Mikro uygulamasında kullanılabilecek
küçük bileşen: - Saat. - Bilgi kartı. - Mini grafik. - Sayaç. -
Etkileşimli kontrol. - Durum göstergesi. - Kullanıcı tanımlı widget.

Widget'lar sabit ölçüler, responsive davranış, veri sınırları ve
izinleri olan bir sözleşmeye sahip olmalı.

### 3.4 İnteraktif içerik

-   Anket.
-   Quiz.
-   Etkileşimli hikâye.
-   Eğitim modülü.
-   Demo.
-   Parametre kontrollü görsel.
-   Basit oyun.
-   Grafik ve veri sunumu.

### 3.5 Tema ve UI özelleştirmeleri

Platformun desteklediği alanlarda: - Renk paleti. - Layout. - Widget
düzeni. - Dashboard. - Mikro uygulamalarının belirlenmiş UI yüzeylerinde
kullanıcı tercihi. - Tema presetleri.

Tema/script özelleştirmeleri platformun güvenlik ve erişilebilirlik
kurallarını geçersiz kılamamalı.

------------------------------------------------------------------------

## 4. Forge ana ekranı

Ana ekran kullanıcıya projelerini hızlıca bulma ve yeni proje oluşturma
imkânı sunmalı.

### Ana ekran bölümleri

-   Forge logosu ve başlığı.
-   "Yeni oluştur" aksiyonu.
-   Projelerim.
-   Son düzenlenen.
-   Favoriler.
-   Şablonlar.
-   Scriptler.
-   Mini-app'ler.
-   Widget'lar.
-   Taslaklar.
-   Yayınlananlar.
-   Arama.
-   Kategori filtreleri.
-   Yardım/rehber.
-   İzin ve güvenlik bilgilendirme alanı.

### Proje kartları

Her kart: - Proje adı. - İkon. - Tür. - Kısa açıklama. - Son düzenleme
tarihi. - Sürüm. - Durum (taslak, test, yayınlandı, devre dışı). - Hızlı
aç. - Çalıştır. - Düzenle. - Kopyala. - Sil (confirm). - Favori.

### Empty state

Yeni kullanıcı: - Kısa açıklama. - Örnek proje. - Şablonlardan
başlama. - Yeni proje oluşturma. - Basit bir ilk proje tutorial.

------------------------------------------------------------------------

## 5. Proje oluşturma akışı

Yeni proje başlatırken kullanıcıya sade seçim sunulmalı:

-   **Mini App:** Bağımsız uygulama.
-   **Script:** İzinli özelleştirme.
-   **Widget:** Başka çalışma alanlarında kullanılabilir bileşen.
-   **Interactive:** Demo, eğitim veya interaktif içerik.
-   **Template:** Hazır şablondan proje.

### Proje metadata

-   Proje adı.
-   ID.
-   Tür.
-   Açıklama.
-   İkon.
-   Versiyon.
-   Oluşturan.
-   Oluşturulma tarihi.
-   Güncelleme tarihi.
-   Durum.
-   Runtime sürümü.
-   API sürümü.
-   Permissions.
-   Target/scope (script türünde).
-   Entry point.
-   Şema sürümü.

Metadata doğrulanmalı; kullanıcı tarafından girilen isim, açıklama ve
görsel içerikler güvenli biçimde gösterilmelidir.

------------------------------------------------------------------------

## 6. Editör arayüzü

Forge'un ana çalışma ekranı.

### 6.1 Masaüstü

Önerilen layout: - Üst bar: proje adı, save, run, stop, publish,
undo/redo, version, settings. - Sol sidebar: dosyalar, assets,
components, project outline. - Orta: code editor veya visual builder. -
Sağ: properties, preview, console, permissions. - Alt panel: logs,
errors, test output, console. - Preview: responsive cihaz görünümü.

Panel boyutları ayarlanabilir ve daraltılabilir. Panel düzeni kullanıcı
tercihine göre kaydedilebilir.

### 6.2 Mobil

Mobilde masaüstü editörün sıkıştırılmış kopyası yerine mobil akış: -
Proje listesi. - Basit kod düzenleme (isteğe bağlı; syntax-aware editör
ve cihaz performansına göre). - Preview. - Dosya listesi. - Ayarlar. -
Run/stop. - Log görüntüleme. - Permissions. - Export. - Save.

Mobilde karmaşık çok panel düzeni yerine sekmeler veya sheet'ler
kullanılmalı. Büyük dosyalarda mobil kod editörü performansı test
edilmeli; gerektiğinde mobilde gelişmiş editörün destek kapsamı açıkça
belirtilmeli.

### 6.3 Editör ergonomisi

-   Syntax highlighting.
-   Code folding.
-   Autocomplete.
-   Format.
-   Search in project.
-   Search/replace.
-   Multi-file.
-   Tabs.
-   Dirty state.
-   Autosave.
-   Undo/redo.
-   Line numbers.
-   Error markers.
-   Theme.
-   Keyboard shortcuts.
-   Code snippets.
-   Optional linting.
-   Optional type checking.
-   Accessible editor mode.

Code editor seçimi, lisans ve bundle boyutu değerlendirilerek yapılmalı.

------------------------------------------------------------------------

## 7. Visual Builder

Kod yazmadan veya kodla birlikte arayüz oluşturmak için visual builder.

### Canvas

-   Preview canvas.
-   Selection.
-   Component tree.
-   Drag/drop.
-   Resize.
-   Alignment.
-   Spacing.
-   Responsive layout.
-   Layers.
-   Properties panel.
-   Undo/redo.
-   Zoom.
-   Device preview.

### Component library

Başlangıç bileşenleri: - Container. - Text. - Heading. - Button. -
Icon. - Image. - Input. - Textarea. - Checkbox. - Select. - Slider. -
Toggle. - Card. - Tabs. - Accordion. - Modal. - Table. - List. - Chart
(izinli/uyumlu renderer). - Divider. - Progress. - Badge. - Toolbar. -
Grid. - Stack. - Link.

### Builder behavior

-   Component tree açık ve anlaşılır.
-   Properties paneli seçili öğeye bağlı.
-   Stil ayarları token üzerinden.
-   Responsive overrides.
-   Validasyon.
-   Component limits.
-   Drag/drop için keyboard alternatives.
-   Preview'da gerçek çalışma ve edit mode ayrımı.
-   Kullanıcı tarafından oluşturulan layout güvenli şekilde serialize
    edilmeli.

------------------------------------------------------------------------

## 8. Kod dili ve proje formatı

İlk sürüm için tek, anlaşılır çalışma modeli tercih edilmeli. Çok sayıda
framework ve runtime desteklemek başlangıç kapsamını gereksiz
büyütmemeli.

### Önerilen MVP

-   HTML.
-   CSS.
-   JavaScript/TypeScript (runtime tasarımına göre).
-   JSON config.
-   Asset dosyaları.
-   Forge API.

### Proje dosyaları

Örnek:

``` text
project/
  manifest.json
  src/
    main.ts
    styles.css
    components/
  assets/
  config/
    settings.json
  tests/
  README.md
```

Bu örnek yapı proje türüne göre değişebilir. Runtime tarafından beklenen
entry point ve metadata tanımlanmalı.

### Manifest

Manifest: - ID. - Name. - Description. - Version. - Type. - Entry
point. - Runtime/API version. - Permissions. - Script scope (varsa). -
UI settings. - Assets. - Optional settings schema. - Export metadata.

Manifest server/client validation ile doğrulanmalı. Kullanıcı manifest'i
platform güvenlik kontrollerini bypass edememeli.

------------------------------------------------------------------------

## 9. Runtime ve sandbox güvenliği

Bu bölüm kritik öneme sahip.

### Güvenlik hedefleri

-   Forge shell ile user code arasında izolasyon.
-   Kullanıcı kodunun ana uygulama DOM'una doğrudan erişmemesi.
-   Ana uygulamanın auth token'ları, secrets, private state ve session
    storage'ının user code'a açık olmaması.
-   Runtime API'nin izin listesi.
-   Projelerin birbirinden izolasyonu.
-   Kısıtlı network access.
-   Resource/time limits.
-   Runtime error containment.
-   Kullanıcı tarafından üretilen içerik platform UI'ını bozmamalı.

### Runtime seçeneklerinin değerlendirilmesi

Ekip aşağıdaki yöntemleri güvenlik review ile değerlendirmeli: - İzole
origin'de sandboxed iframe. - CSP. - İzinli mesajlaşma API'si. -
Gerektiğinde Web Worker. - Kısıtlı runtime. - Resource limitleri. - API
proxy.

İzolasyon modeli yalnızca iframe eklemekle tamamlanmış sayılmamalı.
Origin, CSP, sandbox flag'leri, message validation, API permissions,
lifecycle, storage ve browser compatibility incelenmeli.

### Asla varsayılan olarak verilmemesi gereken erişimler

-   Ana uygulamanın DOM'u.
-   Session/auth token'ları.
-   Platform secret'ları.
-   Tüm kullanıcının dosyaları.
-   Keyfi network erişimi.
-   Keyfi origin erişimi.
-   Kullanıcı izni olmadan clipboard.
-   Kullanıcı izni olmadan camera/microphone.
-   Kullanıcı izni olmadan konum.
-   Otomatik dosya indirme.
-   Otomatik dış eylemler.
-   Arka planda kontrolsüz çalışma.

İzin gerektiren özellikler ayrı, açık ve kullanıcı tarafından başlatılan
izin akışlarıyla yönetilmeli.

------------------------------------------------------------------------

## 10. Permission model

Her proje için izinler manifest ve runtime tarafından yönetilmeli.

### İzin kategorileri

-   Local storage.
-   Forge storage.
-   Forge API.
-   User interaction.
-   Clipboard (uygun kullanıcı etkileşimi ile).
-   File import.
-   File export.
-   Network (MVP'de kontrollü ve sınırlı; varsayılan kapalı).
-   Micro/Forevye services (entegrasyon ve auth hazır olduğunda).
-   UI target/scope (script türünde).
-   Notifications (gelecek sürüm, açık izin).

### Permission UX

-   İzin isteği proje kurulurken veya özellik kullanılmadan önce
    gösterilmeli.
-   İzin adı anlaşılır olmalı.
-   İzin nedeni açıklanmalı.
-   Kapsam açıklanmalı.
-   İzin reddedilebilmeli.
-   Kullanıcı izinleri sonradan revize edebilmeli.
-   İzin değişikliği runtime'ı yeniden başlatmalı.
-   İzinlerin etkili olup olmadığı gösterilmeli.
-   Riskli izinler default kapalı olmalı.
-   İzin isteyen script, izin verilmeden çalışmamalı.
-   Permission escalation engellenmeli.

### Script kapsamı

Script target kapsamları başlangıçta Forge içindeki belirli yüzeylerle
sınırlı olabilir: - Forge çalışma alanı. - Kullanıcının seçtiği
desteklenen Mikro uygulama. - Belirli UI slotları. - Kendi mini-app'i.

Her hedef için platform tarafından tanımlanmış bir API ve extension
point olmalı. Rastgele sitelerin DOM'una otomatik erişim ilk sürüm
kapsamı olmamalı.

------------------------------------------------------------------------

## 11. Forge API

Mini-app'ler ve scriptler, platforma doğrudan erişmek yerine kontrollü
Forge API üzerinden işlev kullanmalı.

### API kategorileri

-   UI components.
-   Storage.
-   Events.
-   Settings.
-   Theme.
-   User context (minimal, privacy-preserving).
-   Notifications (ileride).
-   Files (izinli import/export).
-   Supported Mikro integrations.
-   Logging.
-   Lifecycle.

### API kuralları

-   Versioned API.
-   Permission checks.
-   Typed API.
-   Async operations.
-   Error handling.
-   Timeout.
-   Rate limit.
-   Runtime capability checks.
-   API documentation.
-   Compatibility tests.
-   Deprecation policy.

### Örnek API (konsept)

``` ts
// Örnek, gerçek API sözleşmesi değildir.
forge.ui.showToast({ message: "İşlem tamamlandı" });
forge.storage.get("settings");
forge.storage.set("settings", { theme: "dark" });
forge.events.on("workspace:ready", handler);
```

Gerçek API, güvenlik review ve runtime tasarımından sonra tanımlanmalı.
Örnek API doğrudan kullanılabilir bir güvenlik garantisi değildir.

------------------------------------------------------------------------

## 12. Storage ve proje verisi

### Storage türleri

-   Proje dosyaları.
-   Proje settings.
-   Runtime storage.
-   User data.
-   Cache.
-   Assets.
-   Logs.
-   Version history.

### Storage ayrımı

Her proje yalnızca kendisine tahsis edilmiş storage alanını kullanmalı.
Projeler arasında veri erişimi default olarak kapalı olmalı.

### Data rules

-   Quota.
-   Validation.
-   Migration.
-   Import/export.
-   Delete.
-   Backup.
-   Autosave.
-   Conflict handling.
-   Storage errors.
-   User visibility.

Runtime storage key-value veya typed data modeli ile sunulabilir;
platform iç depolama yapısı kullanıcı koduna açılmamalı.

------------------------------------------------------------------------

## 13. Run, preview ve debugging

### Preview

-   Live preview.
-   Preview refresh.
-   Responsive dimensions.
-   Desktop/mobile/tablet presets.
-   Custom viewport.
-   Fullscreen preview.
-   Preview state reset.
-   Preview error overlay (platform shell'den izole).
-   Console.
-   Logs.
-   Runtime status.

### Run controls

-   Run.
-   Stop.
-   Restart.
-   Preview refresh.
-   Clear logs.
-   Runtime reset.

### Debugging

-   Hata mesajları.
-   Dosya/line göstergesi (runtime destekliyorsa).
-   Console.
-   Logs.
-   API call summaries (sensitive values redacted).
-   Performance.
-   Runtime status.
-   Network permissions status.

### Log güvenliği

-   Secret veya token loglanmamalı.
-   Kullanıcı verileri gereksiz loglanmamalı.
-   Log boyutu limitlenmeli.
-   Clear logs.
-   Export logs (uygun redaction ile).
-   Runtime logs ve platform logs ayrı olmalı.

------------------------------------------------------------------------

## 14. Versioning ve update

### Project version

-   SemVer benzeri versioning (uygunsa).
-   Change log.
-   Snapshot.
-   Restore.
-   Diff (kod destekleniyorsa).
-   Rollback.
-   Autosave history.
-   Published version.
-   Draft version.

### Script updates

-   Kullanıcı güncelleme kontrolünü yönetmeli.
-   Güncelleme öncesi izin değişikliği gösterilmeli.
-   Permission değişikliği yeniden onay gerektirmeli.
-   Güncelleme kaynağı ve version doğrulanmalı.
-   Otomatik güncelleme varsayılan olarak kontrollü olmalı.
-   Güncelleme başarısız olursa eski sürüme rollback.

------------------------------------------------------------------------

## 15. Publish, share ve distribution

### Publish seçenekleri

-   Private project.
-   Link ile paylaş.
-   Public catalog (ileride ve moderasyonla).
-   Embed (izinli).
-   Download project.
-   Export bundle.

### Publish UX

-   Proje adı.
-   Açıklama.
-   Preview.
-   Permissions summary.
-   Privacy summary.
-   Version.
-   Public/private.
-   Share link.
-   Disable link.
-   Update published version.
-   Rollback.

### Güvenlik

-   Public project, sensitive data scan ve policy checks (uygun
    kapsamda).
-   Public paylaşım, proje içeriğini açıkça gösteren bir review step.
-   Kullanıcının özel kayıtları/credentials paylaşılmamalı.
-   External assets ve network behavior açıklanmalı.
-   Public script distribution için güvenlik incelemesi, raporlama ve
    abuse handling tasarlanmalı.

Public marketplace MVP'nin zorunlu parçası değil. Önce private projects,
export ve kontrollü share ile başlanmalı.

------------------------------------------------------------------------

## 16. Templates

Başlangıç şablonları: - Minimal mini-app. - Calculator. - Timer. -
Notes. - Dashboard. - Interactive chart. - Quiz. - Form. - Widget. -
Theme. - Forge API demo. - Responsive card layout. - Parameter slider
demo.

Her template: - Çalışır halde. - Kod açıklaması. - Preview. - Güvenli
manifest. - Minimum izin. - Tests (uygun). - README. - Clone/modify.

Template'ler kullanıcıyı tek bir tasarım veya kod yaklaşımına
zorlamamalı.

------------------------------------------------------------------------

## 17. UX ve görsel tasarım

### Tasarım hedefleri

-   Modern.
-   Profesyonel.
-   Araç odaklı.
-   Sade.
-   Kod editörünün yoğunluğunu yönetilebilir kılan.
-   Hızlı.
-   Responsive.
-   Uzun süre kullanımda rahat.
-   Mikro uygulamalarıyla ortak tasarım diline sahip.

### Design system

-   Typography.
-   Colors.
-   Spacing.
-   Surface.
-   Borders.
-   Shadows.
-   Radius.
-   Focus.
-   Motion.
-   Z-index.
-   Responsive breakpoints.

### Tema

-   Light.
-   Dark.
-   System.
-   Editor theme ayrı ayarlanabilmeli.
-   Preview theme.
-   Theme persistence.

### Component list

-   Editor shell.
-   File explorer.
-   Editor tabs.
-   Code editor.
-   Visual canvas.
-   Component tree.
-   Property panel.
-   Preview.
-   Logs.
-   Permission dialog.
-   Publish dialog.
-   Project card.
-   Template card.
-   Device preview.
-   Toolbar.
-   Settings.
-   Error boundary.
-   Empty state.
-   Loading.
-   Confirm.
-   Toast.

### Responsive

-   Desktop: çok panel.
-   Tablet: panellerin tab/overlay olarak kullanılabilmesi.
-   Mobile: proje, edit, preview, logs ve settings ayrı ekran/tab.
-   Panel düzenleri screen width ve kullanım bağlamına göre.
-   Touch targets.
-   Keyboard.
-   Screen reader.
-   Zoom.
-   Reduced motion.

------------------------------------------------------------------------

## 18. Erişilebilirlik

WCAG 2.2 AA hedeflenmeli.

-   Keyboard navigation.
-   Focus.
-   Screen reader.
-   Accessible dialogs.
-   Accessible tree.
-   Keyboard alternatives for drag/drop.
-   Code editor accessibility.
-   High contrast.
-   Text scaling.
-   Reduced motion.
-   Error announcements.
-   Touch target sizes.
-   Accessible preview controls.
-   Visual Builder component descriptions.
-   Accessible permission dialog.

------------------------------------------------------------------------

## 19. Teknik mimari

### Önerilen teknoloji (mevcut stack değerlendirmesine bağlı)

-   React.
-   TypeScript.
-   Vite.
-   Design system.
-   Monaco Editor veya uygun lisans/performans değerlendirmesiyle başka
    bir code editor.
-   Visual builder için özel component model.
-   Sandboxed iframe runtime.
-   Web Workers (gerekli hesaplamalar için).
-   IndexedDB/local persistence.
-   API layer.
-   Schema validation.
-   Unit/integration/E2E tests.

Bu teknoloji önerileri mevcut Mikro/Forevye kod tabanına göre
uyarlanmalı. Baştan rewrite zorunlu değildir.

### Mimari katmanlar

1.  Forge shell.
2.  Project manager.
3.  Editor.
4.  Visual builder.
5.  Runtime host.
6.  Sandbox.
7.  Forge API.
8.  Permission manager.
9.  Storage.
10. Publish/share.
11. Templates.
12. Telemetry/feedback.
13. Security policy.

### Klasör yapısı (örnek)

``` text
src/
  app/
    shell/
    routing/
  forge/
    projects/
    manifest/
    editor/
    visual-builder/
    preview/
    runtime-host/
    permissions/
    api/
    templates/
    publish/
    sharing/
    versioning/
    storage/
  sandbox/
    runtime/
    iframe-host/
    messaging/
    policy/
  design-system/
    components/
    tokens/
  services/
    auth/
    api/
  tests/
    unit/
    integration/
    e2e/
```

------------------------------------------------------------------------

## 20. Backend ve API

Backend gereksinimleri, platformun mevcut servislerine göre
tasarlanmalı.

### Olası servisler

-   Projects.
-   Project files.
-   Versions.
-   Sharing.
-   Publish.
-   Permissions metadata.
-   Templates.
-   User settings.
-   Storage.
-   Feedback.

### API

-   Versioning.
-   Authentication.
-   Authorization.
-   Rate limit.
-   Schema validation.
-   File limits.
-   Audit.
-   CORS.
-   Error contract.
-   Idempotency.
-   Ownership checks.
-   Abuse controls.

### Project file storage

-   File size limits.
-   MIME/type validation.
-   Archive extraction safety.
-   Path traversal prevention.
-   Quota.
-   Ownership.
-   Version.
-   Malware scanning (risk-based, if applicable).
-   Import validation.
-   Export.

------------------------------------------------------------------------

## 21. Güvenlik kontrol listesi

-   [ ] Runtime sandbox review.
-   [ ] Origin isolation.
-   [ ] CSP.
-   [ ] Message schema validation.
-   [ ] Permission enforcement.
-   [ ] API access control.
-   [ ] Project isolation.
-   [ ] Storage isolation.
-   [ ] File import validation.
-   [ ] Archive/path traversal prevention.
-   [ ] XSS.
-   [ ] CSRF (backend context).
-   [ ] Auth handling.
-   [ ] Secret management.
-   [ ] Rate limits.
-   [ ] Resource limits.
-   [ ] Logging redaction.
-   [ ] User project deletion.
-   [ ] Public share review.
-   [ ] Update permission diff.
-   [ ] Dependency review.
-   [ ] Abuse reporting.
-   [ ] Security regression tests.

------------------------------------------------------------------------

## 22. Performance

-   Editör lazy loading.
-   Runtime separate from shell.
-   Bundle splitting.
-   Preview rendering isolation.
-   Project file limits.
-   Console log limits.
-   Large project handling.
-   Mobile memory limits.
-   Worker usage.
-   Editor performance.
-   Autosave throttling.
-   Debounced preview rebuild where appropriate.
-   Resource limits for user projects.
-   Runtime timeout and recovery.
-   Metrics.
-   Performance profile.

### Performance UX

-   Runtime busy indicator.
-   Build/preview status.
-   Project load status.
-   Save status.
-   Error state.
-   Timeout message.
-   Stop/restart.
-   Slow-device options.

------------------------------------------------------------------------

## 23. Testing

### Unit

-   Manifest validation.
-   Permission checks.
-   Storage.
-   API wrappers.
-   Project serialization.
-   Version migration.
-   Runtime messaging schema.
-   Component schemas.
-   File validation.
-   Import/export.

### Integration

-   Project create.
-   Save.
-   Load.
-   Autosave.
-   Run.
-   Stop.
-   Restart.
-   Preview.
-   API permission.
-   Storage isolation.
-   Publish.
-   Share.
-   Rollback.
-   Permission change.

### E2E

-   Template project.
-   Create mini-app.
-   Create script.
-   Edit.
-   Run.
-   Preview.
-   Save.
-   Export.
-   Import.
-   Share.
-   Permission review.
-   Mobile layout.
-   Keyboard.
-   Error handling.
-   Offline behavior (support kapsamındaysa).

### Security testing

-   Sandbox isolation.
-   Cross-project access.
-   Unauthorized API.
-   Permission bypass.
-   Message spoofing.
-   File import.
-   Archive.
-   XSS.
-   Resource abuse.
-   Storage quotas.
-   Network policy.

### Device testing

-   Small mobile.
-   Large mobile.
-   Tablet.
-   Laptop.
-   Desktop.
-   Browser zoom.
-   Keyboard.
-   Screen reader.

------------------------------------------------------------------------

## 24. MVP kapsamı

MVP'de public marketplace veya unrestricted web scripts gibi geniş
kapsamlı özellikler yerine güvenli ve çalışır bir üretim ortamı
sunulmalı.

### MVP

-   [ ] Forge home.
-   [ ] Project list.
-   [ ] Project create.
-   [ ] Mini-app project.
-   [ ] Script project (Forge/Mikro destekli hedeflerle sınırlı).
-   [ ] Widget project (basit).
-   [ ] Template library.
-   [ ] HTML/CSS/JS veya seçilmiş stack.
-   [ ] Multi-file project.
-   [ ] Code editor.
-   [ ] Preview.
-   [ ] Run/stop/restart.
-   [ ] Console/log.
-   [ ] Sandbox.
-   [ ] Permission dialog.
-   [ ] Project storage.
-   [ ] Autosave.
-   [ ] Export/import.
-   [ ] Version snapshots.
-   [ ] Responsive layout.
-   [ ] Dark/light theme.
-   [ ] Mobile project manager/preview.
-   [ ] API documentation.
-   [ ] Security tests.
-   [ ] E2E tests.
-   [ ] Feedback.

### MVP dışında tutulabilecek özellikler

-   [ ] Public marketplace.
-   [ ] Global unrestricted browser scripts.
-   [ ] Extension store.
-   [ ] Automatic updates for public scripts.
-   [ ] Complex visual builder.
-   [ ] Multiple framework runtime support.
-   [ ] Arbitrary background automation.
-   [ ] Unrestricted network access.
-   [ ] Collaborative real-time editing.
-   [ ] Advanced AI code generation (ayrı planlanabilir).

------------------------------------------------------------------------

## 25. Geliştirme fazları

### Faz 0 --- Discovery

-   Mevcut platformu incele.
-   UX flow.
-   Sandbox/security research.
-   Runtime decision.
-   API contract.
-   MVP scope.
-   Technical ADR.

### Faz 1 --- Shell

-   Forge route.
-   Dashboard.
-   Project manager.
-   Template cards.
-   Design system.
-   Responsive.

### Faz 2 --- Project editor

-   File manager.
-   Editor.
-   Save/autosave.
-   Multi-file.
-   Settings.
-   Version snapshot.

### Faz 3 --- Runtime

-   Sandbox.
-   Preview.
-   Run/stop.
-   Console.
-   Runtime messages.
-   Permissions.
-   Error containment.

### Faz 4 --- Mini-app

-   Mini-app template.
-   Forge API.
-   Storage.
-   UI components.
-   Export/import.

### Faz 5 --- Script

-   Script manifest.
-   Target scope.
-   Extension points.
-   Enable/disable.
-   Permission manager.
-   Logs.
-   Script version.

### Faz 6 --- Visual builder

-   Canvas.
-   Component tree.
-   Properties.
-   Responsive.
-   Serialization.
-   Preview.

### Faz 7 --- Sharing

-   Private share.
-   Export.
-   Version.
-   Link revoke.
-   Security review.

### Faz 8 --- Polish

-   Performance.
-   Mobile.
-   Accessibility.
-   Security.
-   E2E.
-   Feedback.
-   Deployment.

------------------------------------------------------------------------

## 26. Definition of Done

Bir özellik: - \[ \] İstenen işlevi gerçekten gerçekleştiriyor. - \[ \]
Placeholder değildir. - \[ \] Runtime ve shell ayrımını koruyor. - \[ \]
Permission sistemine uyuyor. - \[ \] Mobil/masaüstü test edildi. - \[ \]
Error state mevcut. - \[ \] Loading state mevcut. - \[ \] Keyboard
erişimi mevcut. - \[ \] Accessibility review. - \[ \] Unit tests. - \[
\] Integration tests. - \[ \] E2E tests. - \[ \] Security review (risk
düzeyine göre). - \[ \] Performance test. - \[ \] Documentation. - \[ \]
Code review. - \[ \] Deployment validation.

------------------------------------------------------------------------

## 27. Geliştirici ekibe genel talimatlar

1.  Forge'u sadece kod yazma sayfası olarak tasarlamayın; project
    lifecycle, runtime, permissions ve export sistemini birlikte
    geliştirin.
2.  Kullanıcı kodunu platform koduyla aynı güven sınırında
    çalıştırmayın.
3.  Script izinlerini açık ve revize edilebilir yapın.
4.  İlk sürümde hedef kapsamını kontrollü tutun.
5.  Proje dosyalarını güvenli biçimde import/export edin.
6.  Mobilde projeleri açma, çalıştırma, yönetme ve mümkün olduğunca
    düzenleme imkânı sunun.
7.  Editörün yükünü ana uygulamanın tüm kullanıcılarına yüklemeyin;
    lazy-load edin.
8.  Placeholder özellikleri tamamlanmış olarak işaretlemeyin.
9.  Preview gerçek runtime ile çalışmalı; mock preview tek başına
    yeterli değildir.
10. API'yi versiyonlandırın.
11. Permissions değişikliklerini sürüm diff'iyle gösterin.
12. Kullanıcı projelerini birbirinden izole edin.
13. Log ve storage limitleri uygulayın.
14. Public distribution'ı güvenlik review olmadan açmayın.
15. Önce private, güvenli, çalışan MVP; sonra gelişmiş özellikler.
16. Tasarım sistemi Mikro ekosistemiyle uyumlu olsun.
17. Hata durumları kullanıcıya anlaşılır olsun.
18. Proje export/import taşınabilir ve doğrulanmış olsun.
19. Güvenlik testleri ürün testlerinin ayrılmaz parçası olsun.
20. Her fazın sonunda test edilmiş, deploy edilmiş çalışan sürüm teslim
    edin.

------------------------------------------------------------------------

## 28. Nihai vizyon

Mikro Forge, Mikro ekosistemindeki kullanıcıların kendi dijital
araçlarını ve özelleştirmelerini üretmelerine olanak sağlayan bir mini
geliştirme platformu olmalı.

Kullanıcı bir hesaplayıcı, kişisel dashboard, widget, interaktif içerik
veya izinli script oluşturabilir; bunu güvenli runtime içinde test
edebilir, kaydedebilir, versiyonlayabilir, dışa aktarabilir ve kontrollü
şekilde paylaşabilir.

Forge'un gücü yalnızca kod çalıştırmasından değil, **güvenli üretim,
kolay özelleştirme, modüler API, güçlü editör, iyi preview, paylaşım ve
Mikro ekosistemiyle entegrasyon** birleşiminden gelmeli.

Önce güvenli ve ergonomik çekirdek oluşturulmalı. Sonrasında visual
builder, geniş API, gelişmiş script hedefleri ve topluluk dağıtımı
kontrollü biçimde eklenmeli.
