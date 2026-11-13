# Expo Go + Android Studio emulator (Pixel_10_Pro)
# Uses 10.0.2.2 so the emulator can reach Metro on the host machine.

$ErrorActionPreference = "Stop"

$nodeDir = "C:\Users\gioco\tools\node-v24.19.0-win-x64"
$androidSdk = "$env:LOCALAPPDATA\Android\Sdk"
$env:Path = "$nodeDir;$androidSdk\platform-tools;$androidSdk\emulator;" + $env:Path

Set-Location (Split-Path $PSScriptRoot -Parent)

$device = adb devices | Select-String "emulator-" | Select-Object -First 1
if (-not $device) {
  Write-Host "No emulator running — starting Pixel_10_Pro..."
  Start-Process -FilePath "$androidSdk\emulator\emulator.exe" -ArgumentList "-avd", "Pixel_10_Pro", "-dns-server", "8.8.8.8,8.8.4.4"
  adb wait-for-device
  Start-Sleep -Seconds 15
}

adb reverse tcp:8081 tcp:8081 | Out-Null
adb reverse tcp:3000 tcp:3000 | Out-Null
adb shell settings put global private_dns_mode off | Out-Null

$env:REACT_NATIVE_PACKAGER_HOSTNAME = "localhost"
$env:EXPO_PACKAGER_HOSTNAME = "localhost"
npx expo start --android --clear --localhost
