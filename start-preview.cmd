@echo off
cd /d "%~dp0"
start "Portfolio preview" http://localhost:4173
node preview-server.js
