# FitTrack — Mobil Fitness ve Aktivite Takip Uygulaması

React Native, Expo Router ve Firebase kullanılarak geliştirilmiş kişisel fitness, adım sayar, rota takibi ve aktivite analiz uygulaması.

## Özellikler

- **Kimlik Doğrulama (Firebase Auth):** E-posta ve şifre ile kayıt olma, giriş yapma ve kullanıcı bazlı veri izolasyonu.
- **Canlı Dashboard:** Günlük adım hedefi ilerleme göstergesi, toplam mesafe, yakılan kalori, aktif süre ve günlük seri takibi.
- **Aktivite Kaydı ve GPS Rota Haritası:**
  - Canlı aktivite başlatma, duraklatma, devam ettirme ve harita üzerinde rota çizimi (`react-native-maps`).
  - Yürüyüş, Koşu ve Bisiklet türleri için manuel aktivite ekleme ve otomatik kalori/mesafe hesaplama.
- **Aktivite Geçmişi ve İstatistikler:** Kaydedilen aktiviteleri listeleme, düzenleme, silme ve aktivite türü bazında dağılım analizleri.
- **Rozet Sistemi (Achievements):** İlk aktivite, günlük adım hedefi, 5 km mesafe, 3/7 günlük seri ve maraton hedeflerine ulaşıldığında otomatik rozet kazanımı.
- **Profil ve Yerel Bildirimler:** Günlük adım hedefi belirleme ve seçilen saatte yerel hatırlatıcı bildirim planlama (`expo-notifications`).
- **Cihaz Sensörleri:** İvmeölçer (Accelerometer) ve Jiroskop (Gyroscope) eksen verileri ile gerçek zamanlı SVG çizgi grafiği (`expo-sensors`, `react-native-svg`).

## Kullanılan Teknolojiler

- **Framework:** React Native & Expo (Expo Router)
- **Veritabanı & Auth:** Firebase Authentication, Cloud Firestore
- **Konum & Harita:** `expo-location`, `react-native-maps`
- **Sensörler & Grafik:** `expo-sensors`, `react-native-svg`
- **Bildirimler:** `expo-notifications`

## Firestore Veri Yapısı

```text
users/
  └── {userId}/
        ├── name, email, dailyGoal, reminderEnabled, reminderHour, reminderMinute, createdAt
        ├── activities/
        │     └── {activityId} -> type, duration, steps, distance, calories, speed, stepSource, distanceSource, goalAtSave, date, route
        └── achievements/
              └── {badgeId} -> title, description, earnedAt