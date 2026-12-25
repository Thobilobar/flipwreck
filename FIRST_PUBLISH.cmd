@echo off
title Flipwreck - first publish
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0first-publish.ps1"
echo.
pause
