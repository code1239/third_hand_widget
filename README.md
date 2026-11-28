# Third Hand Clock

Windows masaüstü için modern, şeffaf, her zaman üstte duran dijital saat widget'ı (Electron).

- 24 saat, saniyeli gösterim (`14:05:32`)
- Çerçevesiz ve şeffaf: masaüstünde yalnızca rakamlar görünür; fareyle üzerine gelince ince bir cam zemin belirir
- Fareyle sürükleyip istediğin yere taşıyabilirsin, konumu hatırlanır
- Her zaman diğer pencerelerin üstünde kalır
- Bilgisayar açılınca otomatik başlar
- Görev çubuğunda yer kaplamaz; sistem tepsisinde (saatin yanındaki simgeler) bir simgesi vardır

## Kurulum

1. GitHub'da **Actions → Build Windows** sekmesinden son başarılı çalıştırmayı aç.
2. En alttaki **ThirdHandClock-windows** paketini indir ve zip'i aç.
3. İki seçenek var:
   - `ThirdHandClock-Setup-x.y.z.exe` — kurulum yapar, Başlat menüsüne ekler (önerilen).
   - `ThirdHandClock-Portable-x.y.z.exe` — kurulum gerektirmez, doğrudan çalışır.

Uygulama imzalı olmadığı için Windows SmartScreen ilk açılışta uyarı gösterebilir:
**Ek bilgi → Yine de çalıştır** ile devam edebilirsin.

Bir `v1.0.0` gibi etiket (tag) push edildiğinde aynı dosyalar GitHub Releases sayfasına da eklenir.

## Kullanım

Saatin üzerine (ya da sistem tepsisindeki simgeye) **sağ tıkla**:

| Menü | Ne yapar |
| --- | --- |
| Her zaman üstte | Açık/kapalı |
| Bilgisayar açılınca başlat | Açık/kapalı (varsayılan: açık) |
| Boyut | Küçük / Orta / Büyük |
| Konumu sıfırla | Saati ekranın sağ üst köşesine geri alır |
| Çıkış | Uygulamayı kapatır |

Ayarlar `%APPDATA%\Third Hand Clock\settings.json` dosyasında tutulur.

## Geliştirme

```bash
npm install
npm start      # uygulamayı çalıştırır
npm test       # birim testleri
npm run dist   # Windows .exe üretir (Windows üzerinde çalıştır)
```

Simge `build/icon.svg` dosyasından üretilir (`node scripts/make-icon.js`, Playwright gerekir).
Yazı tipi: Inter (SIL Open Font License, `src/fonts/Inter-LICENSE.txt`).
