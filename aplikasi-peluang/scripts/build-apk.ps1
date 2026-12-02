# Membuat file APK Android PeluangKu EmpirisTeoretis (versi debug, untuk uji coba).
# Jalankan dari folder aplikasi-peluang:   npm run apk
#
# Yang dibutuhkan (sudah disiapkan di laptop ini):
#   - JDK 21     : %LOCALAPPDATA%\Programs\jdk-21.0.13.1+2
#   - Android SDK: %LOCALAPPDATA%\Android\Sdk (command-line tools)
# Saat pertama kali, Anda akan diminta MEMBACA dan MENYETUJUI lisensi Android SDK (ketik y).

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

# --- lokasi JDK & SDK ---
$jdk = Get-ChildItem "$env:LOCALAPPDATA\Programs" -Directory -Filter 'jdk-21*' -ErrorAction SilentlyContinue | Select-Object -First 1
if (-not $jdk) { throw 'JDK 21 tidak ditemukan di %LOCALAPPDATA%\Programs. Unduh dari https://aka.ms/download-jdk/microsoft-jdk-21-windows-x64.zip lalu ekstrak ke folder itu.' }
$env:JAVA_HOME = $jdk.FullName
$sdk = "$env:LOCALAPPDATA\Android\Sdk"
$sdkmanager = "$sdk\cmdline-tools\latest\bin\sdkmanager.bat"
if (-not (Test-Path $sdkmanager)) { throw "Android command-line tools tidak ditemukan di $sdk\cmdline-tools\latest." }
$env:ANDROID_HOME = $sdk
$env:ANDROID_SDK_ROOT = $sdk
$env:Path = "$env:JAVA_HOME\bin;$sdk\platform-tools;$env:Path"
Write-Host "JDK : $env:JAVA_HOME"
Write-Host "SDK : $sdk"

# --- 1. lisensi (Anda yang membaca & menyetujui) ---
Write-Host "`n[1/5] Lisensi Android SDK. Baca setiap lisensi, lalu ketik y jika setuju." -ForegroundColor Cyan
& $sdkmanager --sdk_root="$sdk" --licenses

# --- 2. komponen SDK yang dibutuhkan Capacitor 9 (compileSdk 37) ---
Write-Host "`n[2/5] Memasang komponen Android SDK (platform 37, platform-tools)..." -ForegroundColor Cyan
& $sdkmanager --sdk_root="$sdk" 'platform-tools' 'platforms;android-37'

# --- 3. aplikasi web → folder dist ---
Write-Host "`n[3/5] Build aplikasi web..." -ForegroundColor Cyan
npx vite build
if ($LASTEXITCODE -ne 0) { throw 'Build web gagal.' }

# --- 4. salin ke proyek Android ---
Write-Host "`n[4/5] Menyalin aplikasi ke proyek Android (npx cap sync android)..." -ForegroundColor Cyan
"sdk.dir=$($sdk -replace '\\','\\')" | Set-Content -Encoding ascii android\local.properties
npx cap sync android
if ($LASTEXITCODE -ne 0) { throw 'cap sync gagal.' }

# --- 5. APK ---
Write-Host "`n[5/5] Membuat APK (pertama kali mengunduh Gradle, bisa 5-15 menit)..." -ForegroundColor Cyan
Push-Location android
.\gradlew.bat assembleDebug
$code = $LASTEXITCODE
Pop-Location
if ($code -ne 0) { throw 'Gradle gagal membuat APK. Lihat pesan error di atas.' }

New-Item -ItemType Directory -Force apk | Out-Null
$out = 'apk\PeluangKu-EmpirisTeoretis-debug.apk'
Copy-Item 'android\app\build\outputs\apk\debug\app-debug.apk' $out -Force
$size = [math]::Round((Get-Item $out).Length / 1MB, 1)
Write-Host "`nSELESAI: $root\$out ($size MB)" -ForegroundColor Green
Write-Host 'Kirim file APK ini ke HP (WhatsApp/Drive/kabel USB), buka, lalu izinkan "Instal aplikasi tidak dikenal".'
