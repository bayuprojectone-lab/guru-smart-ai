@echo off
setlocal
cd /d "%~dp0"
echo ================================================
echo GURU SMART AI - DEPLOY WEBSITE SEKOLAH API FIX
echo ================================================
if not exist "wrangler.toml" (
  echo ERROR: wrangler.toml tidak ditemukan. Jalankan file ini dari folder utama hasil ekstrak ZIP.
  pause
  exit /b 1
)
if not exist "src\index.js" (
  echo ERROR: src\index.js tidak ditemukan.
  pause
  exit /b 1
)
echo.
echo Memeriksa akun Cloudflare...
call npx wrangler whoami
if errorlevel 1 (
  echo Login Cloudflare diperlukan. Jalankan: npx wrangler login
  pause
  exit /b 1
)
echo.
echo Deploy Worker dengan konfigurasi proyek ini...
call npx wrangler deploy
if errorlevel 1 (
  echo DEPLOY GAGAL. Periksa akun Cloudflare dan binding D1 pada wrangler.toml.
  pause
  exit /b 1
)
echo.
echo Menunggu Worker aktif...
timeout /t 3 /nobreak >nul
echo Memeriksa endpoint Website Sekolah...
curl.exe -i "https://guru-smart-ai.guru-smart-ai-pro.workers.dev/api/school-site/health"
echo.
echo Jika hasil bukan HTTP 200 dengan JSON endpoint school-site,
echo pastikan nama Worker dan subdomain workers.dev sesuai akun Cloudflare Anda.
echo Jangan hapus database D1 yang lama.
pause
