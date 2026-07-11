# PDKS Mobile

Personel Devam Kontrol Sistemi (PDKS) mobil uygulaması - Expo/React Native ile geliştirilmiştir.

## 🚀 Özellikler

- ✅ JWT Kimlik Doğrulama
- ✅ Biyometrik Giriş (Face ID / Fingerprint)
- ✅ QR Kod ile Giriş/Çıkış
- ✅ GPS Konum Tabanlı Devam Kontrolü
- ✅ Personel Yönetimi
- ✅ İzin Talep ve Onay Sistemi
- ✅ Vardiya Yönetimi
- ✅ Dashboard ve İstatistikler
- ✅ Offline Desteği
- ✅ Push Bildirimleri
- ✅ Dark/Light Tema
- ✅ Material Design 3
- ✅ TypeScript ile Tip Güvenliği

## 📋 Gereksinimler

- Node.js 18.x veya üzeri
- npm veya yarn
- Expo CLI
- Android Studio (Android geliştirme için)
- Xcode (iOS geliştirme için - sadece macOS)

## 🛠️ Kurulum

1. Depoyu klonlayın:
```bash
git clone https://github.com/your-repo/pdks-mobile.git
cd pdks-mobile
```

2. Bağımlılıkları yükleyin:
```bash
npm install
```

3. Ortam değişkenlerini yapılandırın:
`.env` dosyasını düzenleyin:
```env
API_BASE_URL=http://89.252.184.134:5001
EXPO_PUBLIC_API_BASE_URL=http://89.252.184.134:5001
```

## 🏃 Çalıştırma

### Expo Go ile Geliştirme

```bash
npx expo start
```

Daha sonra:
- Android: Expo Go uygulamasını açın ve QR kodu taratın
- iOS: Expo Go uygulamasını açın ve QR kodu taratın
- Web: Tarayıcınızda `http://localhost:8081` adresine gidin

### Development Build

```bash
# iOS için
npx expo run:ios

# Android için
npx expo run:android
```

## 📱 Build İşlemleri

### EAS Build ile Build Alma

1. EAS hesabınıza giriş yapın:
```bash
npx eas login
```

2. Projeyi başlatın:
```bash
npx eas build:configure
```

3. Build alın:
```bash
# Development build
npx eas build --profile development

# Preview build
npx eas build --profile preview

# Production build
npx eas build --profile production
```

### Lokal Build

```bash
# Android APK
npx expo build:android

# iOS IPA (macOS only)
npx expo build:ios
```

## 📁 Proje Yapısı

```
mobile/
├── app/                    # Expo Router ekranları
│   ├── (auth)/            # Kimlik doğrulama ekranları
│   ├── (tabs)/            # Tab ekranları
│   ├── attendance/        # Devam kontrolü ekranları
│   ├── employees/         # Personel ekranları
│   └── _layout.tsx        # Ana layout
├── assets/                # Resimler ve ikonlar
├── src/
│   ├── components/        # UI bileşenleri
│   │   └── ui/           # Temel UI bileşenleri
│   ├── hooks/            # Custom hooks
│   ├── services/         # API servisleri
│   ├── store/            # State management (Zustand)
│   ├── types/            # TypeScript tipleri
│   └── utils/            # Yardımcı fonksiyonlar
├── .env                  # Ortam değişkenleri
├── app.json              # Expo yapılandırması
├── eas.json              # EAS build yapılandırması
├── package.json          # Bağımlılıklar
├── tsconfig.json         # TypeScript yapılandırması
└── tailwind.config.js    # Tailwind CSS yapılandırması
```

## 🔧 Yapılandırma

### API Bağlantısı

API URL'sini `app.json` veya `.env` dosyasından değiştirebilirsiniz:

```json
{
  "expo": {
    "extra": {
      "apiBaseUrl": "http://your-api-url.com"
    }
  }
}
```

### Bildirimler

Push bildirimleri için Expo Notifications kullanılır. Bildirimleri yapılandırmak için:

1. Expo projenizi [Expo Dashboard](https://expo.dev)'da oluşturun
2. `app.json` dosyasında `projectId`'yi güncelleyin
3. Push notification credentials'ı ekleyin

## 🧪 Testler

```bash
# Unit testler
npm test

# Test coverage
npm test -- --coverage
```

## 📝 Kod Standartları

- TypeScript kullanımı zorunludur
- ESLint ve Prettier kullanılır
- Component-based mimari
- SOLID prensipleri
- Clean Architecture

## 🔐 Güvenlik

- JWT token'lar Expo SecureStore'da saklanır
- HTTPS kullanımı
- Biyometrik doğrulama desteği
- Token refresh mekanizması
- Input validation (Zod)

## 🌐 Diller

- Türkçe (Varsayılan)
- İngilizce (Yakında)

## 📄 Lisans

Bu proje MIT lisansı altında lisanslanmıştır.

## 🤝 Katkıda Bulunma

1. Fork yapın
2. Feature branch oluşturun (`git checkout -b feature/AmazingFeature`)
3. Değişikliklerinizi commit edin (`git commit -m 'Add some AmazingFeature'`)
4. Branch'inizi push edin (`git push origin feature/AmazingFeature`)
5. Pull Request açın

## 📞 İletişim

Sorularınız için: support@pdks.com

## 🙏 Teşekkürler

- Expo Team
- React Native Community
- Material Design Team
