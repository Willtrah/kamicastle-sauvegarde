@echo off
title THE WALTEN FILES: BON'S BURGERS 3D NATIVE
cd /d "%~dp0"

echo ==========================================================
echo  1. Compilation du script logique Kiwi en DLL native...
kiwi build gameplay.kiwi --cdylib -o gameplay.dll
copy /y gameplay.dll target\release\gameplay.dll >nul

echo.
echo  2. Lancement du moteur 3D natif GPU (.exe)...
echo ==========================================================
cd target\release
start "" bon_horror_engine.exe
