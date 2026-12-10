@echo off
cd /d "%~dp0"
echo Joining African Sports Broadcast Hub 2.4.3 (arm64) installer...
copy /b "ASBH-Setup-2.4.3-arm64.exe.part0"+"ASBH-Setup-2.4.3-arm64.exe.part1"+"ASBH-Setup-2.4.3-arm64.exe.part2" "ASBH-Setup-2.4.3-arm64.exe" >nul
certutil -hashfile "ASBH-Setup-2.4.3-arm64.exe" SHA256 | find /i "9324b5b38f15a3fe5b20b8b2820e585dbfebdda2efcc92874b373203e8cfc3fc" >nul
if errorlevel 1 (echo Checksum mismatch - download the parts again. & pause & exit /b 1)
echo Checksum OK. Starting installer...
start "" "ASBH-Setup-2.4.3-arm64.exe"
