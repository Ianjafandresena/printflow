@echo off
start "PrintFlow API" /D "%~dp0" cmd /k "npm run dev:api"
start "PrintFlow Interface" /D "%~dp0" cmd /k "npm run dev"
echo PrintFlow demarre dans deux fenetres de terminal.
