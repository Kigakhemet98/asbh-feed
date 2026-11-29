@echo off
cd /d "%~dp0"
echo Joining African Sports Broadcast Hub 2.3.2 (x64) installer...
copy /b "ASBH-Setup-2.3.2-x64.exe.part0"+"ASBH-Setup-2.3.2-x64.exe.part1" "ASBH-Setup-2.3.2-x64.exe" >nul
certutil -hashfile "ASBH-Setup-2.3.2-x64.exe" SHA256 | find /i "ff6e57a1a032ff1efdac2f3fce149361d9c0ff9fbdba16b9089279b027905a55" >nul
if errorlevel 1 (echo Checksum mismatch - download the parts again. & pause & exit /b 1)
echo Checksum OK. Starting installer...
start "" "ASBH-Setup-2.3.2-x64.exe"
