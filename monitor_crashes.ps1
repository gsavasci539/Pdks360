# PDKS Mobile Crash Monitor Script
# Bu script logcat'i izler ve crash loglarını test_results.txt dosyasına kaydeder

$adbPath = "C:\Users\Merve\AppData\Local\Android\Sdk\platform-tools\adb.exe"
$logFile = "test_results.txt"
$timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"

# Başlangıç mesajı
"=== PDKS Mobile Test Logları ===" | Out-File -FilePath $logFile -Encoding utf8
"Test Başlangıç: $timestamp" | Out-File -FilePath $logFile -Append -Encoding utf8
"Test Credentials: admin@example.com / GURkan5391" | Out-File -FilePath $logFile -Append -Encoding utf8
"" | Out-File -FilePath $logFile -Append -Encoding utf8

Write-Host "Crash monitoring başlatılıyor... Loglar $logFile dosyasına kaydedilecek."
Write-Host "Testi durdurmak için Ctrl+C kullanın."

# Logcat'i izle ve crash loglarını filtrele
& $adbPath logcat -v time | ForEach-Object {
    $line = $_
    $currentTimestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    
    # Crash/Error loglarını filtrele
    if ($line -match "FATAL EXCEPTION|AndroidRuntime|Process.*crashed|Error|Exception") {
        "[$currentTimestamp] $line" | Out-File -FilePath $logFile -Append -Encoding utf8
        Write-Host "CRASH DETECTED: $line" -ForegroundColor Red
    }
    elseif ($line -match "ReactNativeJS|PDKS|com.pdks.mobile") {
        "[$currentTimestamp] $line" | Out-File -FilePath $logFile -Append -Encoding utf8
    }
}
