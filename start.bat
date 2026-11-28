@echo off
powershell -NoProfile -Command "$k='HKCU:\Console';Set-ItemProperty -Path $k -Name QuickEdit -Value 0 -ErrorAction SilentlyContinue" >nul 2>&1

chcp 65001  Dafeiyu-QQ-Agent (OpenSource Edition)
node bridge.mjs
pause
