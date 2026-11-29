@echo off
cd /d "%~dp0"
echo Joining African Sports Broadcast Hub 2.3.2 (arm64) installer...
copy /b "ASBH-Setup-2.3.2-arm64.exe.part0"+"ASBH-Setup-2.3.2-arm64.exe.part1"+"ASBH-Setup-2.3.2-arm64.exe.part2" "ASBH-Setup-2.3.2-arm64.exe" >nul
certutil -hashfile "ASBH-Setup-2.3.2-arm64.exe" SHA256 | find /i "be63576ef8d7f984db76285b7dcd922d4571c413cbf8fd3fd1d3f9ed88e15213" >nul
if errorlevel 1 (echo Checksum mismatch - download the parts again. & pause & exit /b 1)
echo Checksum OK. Starting installer...
start "" "ASBH-Setup-2.3.2-arm64.exe"
