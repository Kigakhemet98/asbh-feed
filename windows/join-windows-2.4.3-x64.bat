@echo off
cd /d "%~dp0"
echo Joining African Sports Broadcast Hub 2.4.3 (x64) installer...
copy /b "ASBH-Setup-2.4.3-x64.exe.part0"+"ASBH-Setup-2.4.3-x64.exe.part1" "ASBH-Setup-2.4.3-x64.exe" >nul
certutil -hashfile "ASBH-Setup-2.4.3-x64.exe" SHA256 | find /i "5cc201b5d7ad7302a6e5edac41a056ce1f4fa50369afafc2740425ecd9c08ce9" >nul
if errorlevel 1 (echo Checksum mismatch - download the parts again. & pause & exit /b 1)
echo Checksum OK. Starting installer...
start "" "ASBH-Setup-2.4.3-x64.exe"
