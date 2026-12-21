@echo off
chcp 65001 >nul
setlocal
echo ============================================================
echo   GitHub Desktop 简体中文汉化补丁 — 安装（适配 3.6.11）
echo ============================================================
echo.
node "%~dp0tools\patch.mjs" apply %*
echo.
pause
