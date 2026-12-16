@echo off
cd /d "%~dp0"
echo MovieRecord - http://127.0.0.1:4173
java -jar release\MovieRecord.jar --mr.local=true
if errorlevel 1 pause
