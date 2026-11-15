# Dev build with Goong map (MapLibre native) — use this for demo, NOT Expo Go.
$ErrorActionPreference = "Stop"

$nodeCmd = Get-Command node -ErrorAction SilentlyContinue
$nodeDir = if ($nodeCmd) { Split-Path $nodeCmd.Source -Parent } else { "C:\Program Files\nodejs" }
$androidSdk = if ($env:ANDROID_HOME) { $env:ANDROID_HOME } else { "$env:LOCALAPPDATA\Android\Sdk" }
$env:Path = "$nodeDir;$androidSdk\platform-tools;$androidSdk\emulator;" + $env:Path

Set-Location (Split-Path $PSScriptRoot -Parent)

$device = adb devices | Select-String "emulator-" | Select-Object -First 1
if (-not $device) {
  $avds = & "$androidSdk\emulator\emulator.exe" -list-avds
  $avdName = if ($avds -contains "Pixel_10_Pro") { "Pixel_10_Pro" } else { $avds | Select-Object -First 1 }
  if (-not $avdName) {
    Write-Error "No Android Virtual Device (AVD) found. Please create one in Android Studio."
    exit 1
  }
  Write-Host "Starting $avdName emulator..."
  Start-Process -FilePath "$androidSdk\emulator\emulator.exe" -ArgumentList "-avd", $avdName, "-dns-server", "8.8.8.8,8.8.4.4"
  adb wait-for-device
  Start-Sleep -Seconds 20
}

adb reverse tcp:8081 tcp:8081 | Out-Null
adb reverse tcp:3000 tcp:3000 | Out-Null

# Emulator reaches host Metro via localhost over `adb reverse` (bypasses Windows Firewall on 10.0.2.2)
$env:REACT_NATIVE_PACKAGER_HOSTNAME = "localhost"
$env:EXPO_PACKAGER_HOSTNAME = "localhost"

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
  `$env:REACT_NATIVE_PACKAGER_HOSTNAME = 'localhost'
  `$env:EXPO_PACKAGER_HOSTNAME = 'localhost'
  Set-Location '$(Split-Path $PSScriptRoot -Parent)'
  npx expo start --dev-client --localhost
"@

Start-Sleep -Seconds 15
Write-Host "Opening RouteShare on emulator..."
adb shell am start -a android.intent.action.VIEW -d "routeshare://expo-development-client/?url=http%3A%2F%2Flocalhost%3A8081"
