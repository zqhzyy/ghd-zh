@echo off
chcp 65001 >nul
setlocal
echo ============================================================
echo   GitHub Desktop 简体中文汉化补丁 — 还原英文
echo ============================================================
echo.
node "%~dp0tools\patch.mjs" restore %*
echo.
pause
