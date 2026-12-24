# OTHERWISE · tek kişilik demo

Tarayıcıda oynanan küçük bir deneme: yüzen ada ve elf şehri (3D), Yıldız Pars'la binicilik ve kombo savaş, Gen Laboratuvarı'nda tür tasarımı, yapay zekâ ordularına karşı arena ve adaya Çürüme istilası.

## Uygulama olarak (Android ve Windows)

- `android/`: tek ekranlı WebView uygulaması. Oyun dosyaları uygulamanın içinde, internet izni yok. Yatay ve tam ekran açılır.
- `desktop/`: Neutralinojs ile tek dosyalık Windows .exe (Windows 10/11'deki WebView2'yi kullanır).
- `.github/workflows/apps.yml` her değişiklikte ikisini de derler ve **taslak** (herkese açık olmayan) bir GitHub sürümüne ekler. Boyutlar: APK yaklaşık 1 MB, Windows .exe yaklaşık 3,8 MB.
- Test sürümleri depodaki `android/app/debug.keystore` ile imzalanır (standart "android" şifresi, gizli değil). Google Play için ayrı bir yayın anahtarı gerekir.

## v0.15: yetişkin oyunu (16+)
Roni'nin 24 Aralık kararı (D30, D31): oyun yetişkinler için. Çocuklar için konmuş kurallar demodan çıktı.
- **Ebeveyn ayarı kalktı** (süre sınırı, şifre, kilit ekranı). Yerine Menü'den kapatılabilen 40 dakikalık mola hatırlatması var.
- **Ton:** hikâye, aylık etkinlikler, taş yazıları ve konuşmalar yeniden yazıldı. Çürüme artık arındırılmaz, öldürülür. Vahşet gösterilmez.
- **Bedel:** istilada düşman surda ne kadar kalırsa o kadar milis düşer (en çok 6). Adları okunur, şehrin morali düşer.
- **Canavarlar:** daha koyu, daha iri, dişli, boynuzlu ve pençeli.
- **Devler:** yerde kızıl halka açıp vurur, halkadan çıkan kurtulur. Canı %40'ın altına inince öfkelenir.
- **Zor mod** (Menü): düşman canı x1,5, hasarı x1,6, malzeme x1,5. Yalnızca orada bulunan bir ödül yok.
- **İstatistikler** (Menü): bütün savaş sayıları ve savaş kaydı.
- Sayılar `shared/balance.js` içinde, denetimi `tests/balance.test.cjs`.

## v0.14: Efsun ve denge dosyası

- **Efsun:** Lumora Taşları'ndan çıkan Efsun Tozu ile silaha ve zırha ek güç eklenir. Yuvalar +3, +5, +7 ve +9'da açılır. Her denemede üç güç çıkar; oyuncu birini seçer ya da eskisini korur. Şanslar ekranda yazar, toplam güçlerin üst sınırı vardır, Savaş Alanı'nda sayılmaz.
- **Denge dosyası:** ocak, taş, silah, yay ve Efsun sayıları `shared/balance.js` içinde. Test: `node --test tests/balance.test.cjs`.
- **Yıldız Geçişi önizlemesi:** ücretli yolda yalnızca görünüm var, malzeme yok.

## v0.6: eğitim, müzik, kayıt yedeği, ebeveyn ayarı, PC kontrolleri

- **Eğitim:** ilk kez oynayana 6 kısa adım (yürü, kamera, kombo, Pars'ı çağır, bin, görevler). Geçilebilir, Menü'den yeniden oynanır. Eski kayıtlarda çıkmaz.
- **Müzik:** tarayıcıda sentezlenen 3 tema: ada (sakin), istila (hızlı davul) ve ay canavarı / Haftanın Devi (ağır tomlar). Menü'de müzik ve efekt sesleri ayrı açılıp kapanır.
- **Kayıt yedeği:** ana sayfada ve Menü'de ilerlemeyi kod ya da dosya olarak dışa aktar, başka tarayıcıda içe aktar. Tarayıcıdan kalıcı depolama izni istenir. Hiçbir şey sunucuya gitmez.
- **Ebeveyn ayarı:** v0.15'te kaldırıldı.
- **PC:** fareyle sürükle kamera, sol tık saldırı, tekerlekle yakınlaşma, C Pars, J/Tab görevler, K etkinlik, U yükselt, H yardım, Esc menü ya da pencereyi kapat. Masaüstünde tuş ipuçları düğmelerin altında görünür, Eğim düğmesi gizlenir.

## v0.5: haftalık ve aylık içerik, aylık etkinlikler, canavarlar, yeni dünya

- **Haftalık görevler:** her pazartesi tarihe göre 5 görev (biri her zaman Haftanın Devi avı) ve haftalık sandık. Kaçırılan hafta için ceza yok.
- **Haftanın Devi:** Yüzbaşı Kaelen'den haftada bir çağrılan dev Çürüme.
- **Aylık görevler:** her ay 5 büyük görev (200 arındırma, 5 istila, 60 etkinlik eşyası, ay canavarı ×3, 15 günlük görev).
- **Aylık etkinlik, takvim ayı boyunca sürer:** 12 ayın her biri için ayrı etkinlik (Ocak Yıldız Yağmuru … Aralık Ayaz Işıkları). Gezgin Ozan Mirel kuzey meydanında etkinlik çadırını kurar, 3 bölümlük hikâyeyi anlatır. Adada ayın etkinlik eşyası (günde 20'ye kadar EP verir), 200 EP'de ayın canavarı (günde bir kez) açılır.
- **İki ayrı ödül yolu, 10 kademe:** *Ücretsiz yol* (Öz, kristal, alaşım, gen örneği + etkinlik pelerini, mızrak izi, zırh rengi) ve *Yıldız Geçişi (ücretli)* (Pars kaplaması, Yıldız zırhı, Yıldız pelerini, mızrak izi ve efsane Pars kaplaması; yalnızca görünüm, malzeme yok). Ücretli yol bu demoda **satın alınamaz**: her ürün 15 saniye denenebilir. Ay biterken alınmamış ücretsiz ödüller kendiliğinden hesaba eklenir, geri sayım baskısı yok (GDD §3.6, §10).
- **Fantastik canavarlar:** Çürüme artık 4 biçimde (diken tohum, hızlı Çürüme kurdu, yavaş taş golem, boynuzlu Çürüme Devi). Ay canavarları: buz/yosun/kum/sis titanı, gök yılanı, anka, fırtına ejderi. Yenilen canavar ölmez, arınıp göğe döner.
- **Yeni yaratıklar:** Kristal Geyik, Gök Vatozu, Yosun Kaplumbağası, Işık Tilkisi.
- **Dünya:** adanın kenarından boşluğa dökülen 3 şelale, taş kemerler, kaya kuleleri, eski Muhafız kalıntıları, 6 okunabilir Muhafız Taşı (adanın eski hikâyesi), çimen ve eğrelti örtüsü.
- **Binalar:** kodla çizilen taş blok ve ahşap kirişli sıva dokuları, kulelerde sancaklar, ana caddelerde fenerler.
- **Gardırop:** Menü'de kazanılan etkinlik görünümlerini giy ya da varsayılana dön. 3 yeni başarım (toplam 15).

## v0.4: hikâye, günlük görevler, ödüller

- **Hikâye:** 7 bölümlük Lumora hikâyesi, bölüm başlarında hikâye kartları, 17 görev ve final (üç Işık Parçası, Işık Ağacı iyileşir).
- **Günlük görevler:** her gün tarihe göre 3 görev ve günlük sandık. Kaçırılan gün için ceza yok, seri yok (GDD §3.6).
- **Başarımlar:** 12 başarım, ödül olarak Öz/kristal ya da yeni pelerin renkleri (sadece görünüm).
- **Savaş:** her istila bir öncekinden büyük, her 3. istila iki Devli Büyük İstila; istila sırasında kuleler Çürüme'ye ateş eder (Sur seviyesi güçlendirir).
- **Olaylar:** hazine sandığı, Işık Festivali (mutluluk 90+), meteor, Çürüme Yuvası, kayıp elf.
- **Arena:** günün dünyası (+%50 ödül), günde 10 ödüllü savaş sınırı, kazanılan savaşlar adadaki görevlere işlenir.
- **Konfor:** dosyasız sentez ses efektleri, Menü'de ses/grafik/pelerin ayarı, yavaş cihazda otomatik düşük grafik, 40 dakikada bir mola hatırlatması, düşük can uyarısı, iPhone'da sekme kapanınca da kayıt.
- **Düzeltmeler:** Çürüme Yuvası artık vurulunca kaymıyor; arenada sınırsız ödül toplanamıyor.

## Adada neler var (v0.3)

- **Görev zinciri (13 görev)** Muhtar Aelira'dan başlar, bitince sonsuz **devriye görevleri** gelir. Üstte görev şeridi, mini haritada ★ hedef.
- **İsimli elfler:** Muhtar Aelira (bina yükseltme), Tüccar Fenno (takas), Ocakçı Thalor (kristal), Bakıcı Lysa (türleri besleme), Yüzbaşı Kaelen (istila, arena).
- **Şehir yönetimi:** 8 bina yükseltilir, hiçbiri Elf Salonu'nu geçemez. Yeni kaynaklar: Yıldız Kristali, Biyo-alaşım.
- **Gece ve gündüz** (4 dakikalık gün): gece Çürüme hızlanır, 1,5 kat Öz bırakır.
- **Şehir mutluluğu:** elflerin küçük istekleri (!), kayıp elf çocuğu kurtarma, mutlu şehirde ucuz takas.
- **Dünya olayları:** meteor yağmuru (kristal), Çürüme Yuvası, kayıp elf.
- **Darbe yeteneği** (Q), Işık Ağacı'nda dinlenme, gölde ışıltı balığı, gözcü kuleleri, günlük giriş ödülü (sıfırlanmaz).
- Klavye: WASD yürü, Boşluk saldır, E bin/in, Q darbe, F/G bağlam tuşları.

- Kurulum yok, derleme yok: sadece statik dosyalar.
- Veri toplanmaz, dışarıya istek gitmez. three.js (MIT, `vendor/three/LICENSE`) depo içinde barındırılır.
- İlerleme yalnızca tarayıcının localStorage'ında tutulur.

A small single-player browser demo (static files only, no tracking, no external requests).
