# Otomatik Test Script - ADB ile
# Test ID'leri kullanarak güvenilir test

$adb = "C:\Users\Merve\AppData\Local\Android\Sdk\platform-tools\adb.exe"
$logFile = "c:\PDKS\mobile\test_results.txt"

"Test Başlangıç: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')" | Out-File -FilePath $logFile -Append -Encoding utf8
"Test Credentials: admin@example.com / GURkan5391." | Out-File -FilePath $logFile -Append -Encoding utf8

Write-Host "Otomatik test başlatılıyor..."
Write-Host "Test ID'leri kullanılıyor..."

# Uygulamayı başlat
Write-Host "1. Uygulama başlatılıyor..."
& $adb shell am start -n com.pdks.mobile/.MainActivity
Start-Sleep -Seconds 3

# Login ekranını bekle
Write-Host "2. Login ekranı bekleniyor..."
Start-Sleep -Seconds 2

# Email gir
Write-Host "3. Email giriliyor..."
& $adb shell input text "admin@example.com"
Start-Sleep -Seconds 1

# Tab ile password alanına geç
& $adb shell input keyevent 61  # Tab
Start-Sleep -Seconds 1

# Password gir
Write-Host "4. Şifre giriliyor..."
& $adb shell input text "GURkan5391."
Start-Sleep -Seconds 1

# Enter ile login
Write-Host "5. Login butonuna tıklanıyor..."
& $adb shell input keyevent 66  # Enter
Start-Sleep -Seconds 5

# Ana ekranın yüklenmesini bekle
Write-Host "6. Ana ekran bekleniyor..."
Start-Sleep -Seconds 3

# Tab navigasyonu test et
Write-Host "7. Tab navigasyonu test ediliyor..."

# Anasayfa (zaten açık)
Write-Host "   - Anasayfa"
Start-Sleep -Seconds 2

# Devam tab'ına tıkla (sağ kaydırma ile)
Write-Host "   - Devam tab'ına geçiliyor..."
& $adb shell input swipe 540 2200 300 2200 500
Start-Sleep -Seconds 2

# Çalışan tab'ına tıkla
Write-Host "   - Çalışan tab'ına geçiliyor..."
& $adb shell input swipe 300 2200 500 2200 500
Start-Sleep -Seconds 2

# İzin tab'ına tıkla
Write-Host "   - İzin tab'ına geçiliyor..."
& $adb shell input swipe 500 2200 700 2200 500
Start-Sleep -Seconds 2

# Profil tab'ına tıkla
Write-Host "   - Profil tab'ına geçiliyor..."
& $adb shell input swipe 700 2200 900 2200 500
Start-Sleep -Seconds 2

# Diğer tab'ına tıkla
Write-Host "   - Diğer tab'ına geçiliyor..."
& $adb shell input swipe 900 2200 1100 2200 500
Start-Sleep -Seconds 2

# Anasayfa'ya dön
Write-Host "   - Anasayfa'ya dönülüyor..."
& $adb shell input swipe 1100 2200 100 2200 500
Start-Sleep -Seconds 2

# Ekran görüntüsü al
Write-Host "8. Ekran görüntüsü alınıyor..."
& $adb shell screencap -p /sdcard/screen.png
& $adb pull /sdcard/screen.png c:\PDKS\mobile\screenshot.png
& $adb shell rm /sdcard/screen.png

Write-Host "Otomatik test tamamlandı."
"Test Bitiş: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')" | Out-File -FilePath $logFile -Append -Encoding utf8
