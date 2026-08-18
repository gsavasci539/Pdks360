# PDKS Mobile Otomatik Test Scripti
# Login.tsx yapısına göre düzenlendi
# ADB komutları ile UI otomasyonu

$adbPath = "C:\Users\Merve\AppData\Local\Android\Sdk\platform-tools\adb.exe"
$logFile = "test_results.txt"
$timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"

"=== Otomatik Test Başlatıldı ===" | Out-File -FilePath $logFile -Append -Encoding utf8
"Test Başlangıç: $timestamp" | Out-File -FilePath $logFile -Append -Encoding utf8
"Credentials: admin@example.com / GURkan5391." | Out-File -FilePath $logFile -Append -Encoding utf8

Write-Host "Otomatik test başlatılıyor..."
Write-Host "NOT: Koordinatlar cihaz ekran çözünürlüğüne göre değişebilir"
Write-Host "Eğer yanlış alana tıklanırsa, manuel test yapın"

# Uygulamayı başlat
Write-Host "1. Uygulama başlatılıyor..."
& $adbPath shell am start -n com.pdks.mobile/.MainActivity
Start-Sleep -Seconds 5

# Email alanına tıkla ve email gir (login.tsx'de email TextInput)
Write-Host "2. Email giriliyor..."
& $adbPath shell input tap 540 600  # Email alanı koordinatları (login.tsx yapısına göre)
Start-Sleep -Seconds 1
& $adbPath shell input text "admin@example.com"
Start-Sleep -Seconds 1

# Password alanına tıkla ve şifre gir (login.tsx'de password TextInput)
Write-Host "3. Şifre giriliyor..."
& $adbPath shell input tap 540 750  # Password alanı koordinatları (login.tsx yapısına göre)
Start-Sleep -Seconds 1
& $adbPath shell input text "GURkan5391."
Start-Sleep -Seconds 1

# Login butonuna tıkla (login.tsx'de handleLogin fonksiyonu)
Write-Host "4. Login butonuna tıklanıyor..."
& $adbPath shell input tap 540 950  # Login butonu koordinatları (login.tsx yapısına göre)
Start-Sleep -Seconds 5

# Tab sayfalarını gez (expo-router Tabs yapısına göre)
$tabs = @(
    @{name="Anasayfa"; x=100; y=2200},
    @{name="Devam"; x=300; y=2200},
    @{name="Çalışan"; x=500; y=2200},
    @{name="İzin"; x=700; y=2200},
    @{name="Profil"; x=900; y=2200},
    @{name="Diğer"; x=1100; y=2200}
)

foreach ($tab in $tabs) {
    Write-Host "5. $($tab.name) sayfasına gidiliyor..."
    & $adbPath shell input tap $tab.x $tab.y
    Start-Sleep -Seconds 3
    
    # Scroll yap
    & $adbPath shell input swipe 540 1500 540 500 500
    Start-Sleep -Seconds 2
}

Write-Host "Otomatik test tamamlandı."
"Test Bitiş: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')" | Out-File -FilePath $logFile -Append -Encoding utf8
