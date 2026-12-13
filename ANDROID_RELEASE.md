# Android release (Windows)

Before building, check the highest versionCode in Play Console across all tracks and App Bundle Explorer. The candidate code 4 must be greater than every previously uploaded code; if not, increment android/app/build.gradle accordingly. Keep applicationId com.to.u.app and use the existing upload keystore.

From the Frontend repository root in PowerShell:

```powershell
$ErrorActionPreference = 'Stop'
npm ci
if ($LASTEXITCODE -ne 0) { throw 'Capacitor dependency install failed' }
Push-Location 'To.U'
try {
    npm ci
    if ($LASTEXITCODE -ne 0) { throw 'Web dependency install failed' }
    npm run build
    if ($LASTEXITCODE -ne 0) { throw 'Web build failed' }
} finally { Pop-Location }
if (!(Test-Path '.\To.U\dist\index.html')) { throw 'Missing web build' }
if (Test-Path '.\www') { Remove-Item '.\www' -Recurse -Force }
New-Item -ItemType Directory '.\www' | Out-Null
Copy-Item '.\To.U\dist\*' '.\www' -Recurse -Force
npx cap sync android
if ($LASTEXITCODE -ne 0) { throw 'Capacitor sync failed' }
npx cap open android
```

This replaces the generated www directory. Preserve any uncommitted custom files before running. Use Android Studio with JDK 21 and Android SDK 36. Select Build > Generate Signed App Bundle or APK > Android App Bundle > existing upload key > release. Do not commit signing credentials or AABs.

Locate the signed output using `Get-ChildItem .\android -Recurse -Filter *.aab`. Upload the new bundle to the intended Play track, confirm the new version code appears, and review validation. Test installation/update and backend connectivity on a real device before rollout. If promoting an unchanged closed-test build, use the existing bundle instead.
