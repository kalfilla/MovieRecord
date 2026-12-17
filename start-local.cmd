@echo off
cd /d "%~dp0"
if not defined SPRING_DATASOURCE_URL goto database_required
if not defined SPRING_DATASOURCE_USERNAME goto database_required
if not defined SPRING_DATASOURCE_PASSWORD goto database_required
echo MovieRecord - http://127.0.0.1:4173
java -jar release\MovieRecord.jar --mr.local=true
if errorlevel 1 pause

exit /b %errorlevel%

:database_required
echo Run the lab inside the MovieRecord Dev Container, or configure the development PostgreSQL connection.
echo See docs/development/devcontainers.md.
exit /b 2
