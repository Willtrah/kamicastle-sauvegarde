@echo off
title Mise a jour de Kiwi Lang
echo =====================================================
echo  Mise a jour automatique de Kiwi Lang dans le PATH
echo =====================================================
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0install.ps1"
pause
