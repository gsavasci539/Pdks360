# Otomatik Test Script - USB ile
# Test ID'leri kullanarak güvenilir test

$adb = "C:\Users\Merve\AppData\Local\Android\Sdk\platform-tools\adb.exe"
$logFile = "c:\PDKS\mobile\test_results.txt"

"Test Başlangıç: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')" | Out-File -FilePath $logFile -Append -Encoding utf8
"Test Credentials: admin@example.com / GURkan5391." | Out-File -FilePath $logFile -Append -Encoding utf8

Write-Host "Otomatik test başlatılıyor..."
Write-Host "Test ID'leri kullanılıyor..."

# Login ekranını bekle
Write-Host "1. Login ekranı bekleniyor..."
Start-Sleep -Seconds 2

# Email alanına tıkla ve gir
Write-Host "2. Email giriliyor..."
& $adb shell input tap 540 1000
Start-Sleep -Seconds 1
& $adb shell input text "admin@example.com"
Start-Sleep -Seconds 1

# Password alanına tıkla ve gir
Write-Host "3. Şifre giriliyor..."
& $adb shell input tap 540 1200
Start-Sleep -Seconds 1
& $adb shell input text "GURkan5391."
Start-Sleep -Seconds 1

# Login butonuna tıkla
Write-Host "4. Login butonuna tıklanıyor..."
& $adb shell input tap 540 1400
Start-Sleep -Seconds 5

# Ana ekranın yüklenmesini bekle
Write-Host "5. Ana ekran bekleniyor..."
Start-Sleep -Seconds 3

# Tab navigasyonu test et
Write-Host "6. Tab navigasyonu test ediliyor..."

# Devam tab'ına tıkla (ekranın alt kısmı)
Write-Host "   - Devam tab'ına geçiliyor..."
& $adb shell input tap 300 2200
Start-Sleep -Seconds 2

# Check-in butonuna tıkla
Write-Host "   - Check-in butonuna tıklanıyor..."
& $adb shell input tap 540 800
Start-Sleep -Seconds 2

# Çalışan tab'ına tıkla
Write-Host "   - Çalışan tab'ına geçiliyor..."
& $adb shell input tap 500 2200
Start-Sleep -Seconds 2

# İzin tab'ına tıkla
Write-Host "   - İzin tab'ına geçiliyor..."
& $adb shell input tap 700 2200
Start-Sleep -Seconds 2

# Profil tab'ına tıkla
Write-Host "   - Profil tab'ına geçiliyor..."
& $adb shell input tap 900 2200
Start-Sleep -Seconds 2

# Diğer tab'ına tıkla
Write-Host "   - Diğer tab'ına geçiliyor..."
& $adb shell input tap 1100 2200
Start-Sleep -Seconds 2

# Anasayfa'ya dön
Write-Host "   - Anasayfa'ya dönülüyor..."
& $adb shell input tap 100 2200
Start-Sleep -Seconds 2

# Ekran görüntüsü al
Write-Host "7. Ekran görüntüsü alınıyor..."
& $adb shell screencap -p /sdcard/screen.png
& $adb pull /sdcard/screen.png c:\PDKS\mobile\screenshot.png
& $adb shell rm /sdcard/screen.png

Write-Host "Otomatik test tamamlandı."
"Test Bitiş: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')" | Out-File -FilePath $logFile -Append -Encoding utf8
