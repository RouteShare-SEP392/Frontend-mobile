# Dev build with Goong map (MapLibre native) — use this for demo, NOT Expo Go.
$ErrorActionPreference = "Stop"

$nodeDir = "C:\Users\gioco\tools\node-v24.19.0-win-x64"
$androidSdk = "$env:LOCALAPPDATA\Android\Sdk"
$env:Path = "$nodeDir;$androidSdk\platform-tools;$androidSdk\emulator;" + $env:Path

Set-Location (Split-Path $PSScriptRoot -Parent)

$device = adb devices | Select-String "emulator-" | Select-Object -First 1
if (-not $device) {
  Write-Host "Starting Pixel_10_Pro emulator..."
  Start-Process -FilePath "$androidSdk\emulator\emulator.exe" -ArgumentList "-avd", "Pixel_10_Pro", "-dns-server", "8.8.8.8,8.8.4.4"
  adb wait-for-device
  Start-Sleep -Seconds 20
}

adb reverse tcp:8081 tcp:8081 | Out-Null
adb reverse tcp:3000 tcp:3000 | Out-Null

# Emulator reaches host Metro via 10.0.2.2 (NOT LAN IP like 172.x)
$env:REACT_NATIVE_PACKAGER_HOSTNAME = "10.0.2.2"
$env:EXPO_PACKAGER_HOSTNAME = "10.0.2.2"

if (-not (Test-Path "android")) {
  Write-Host "Running expo prebuild (first time only)..."
  npx expo prebuild --platform android --clean
}

$localProps = "android\local.properties"
if (-not (Test-Path $localProps)) {
  $sdkDir = "$androidSdk".Replace('\', '\\')
  "sdk.dir=$sdkDir" | Set-Content -Path $localProps -Encoding ASCII
}

Write-Host "Building & installing RouteShare dev app (Goong map)..."
npx expo run:android --no-bundler

Write-Host "Starting Metro for dev client..."
Start-Process powershell -ArgumentList "-NoExit", "-Command", @"
  `$env:Path = '$nodeDir;$androidSdk\platform-tools;' + `$env:Path
  `$env:REACT_NATIVE_PACKAGER_HOSTNAME = '10.0.2.2'
  `$env:EXPO_PACKAGER_HOSTNAME = '10.0.2.2'
  Set-Location '$(Split-Path $PSScriptRoot -Parent)'
  npx expo start --dev-client --lan
"@

Start-Sleep -Seconds 15
Write-Host "Opening RouteShare on emulator..."
adb shell am start -a android.intent.action.VIEW -d "routeshare://expo-development-client/?url=http%3A%2F%2F10.0.2.2%3A8081"
