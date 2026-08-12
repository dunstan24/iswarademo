# ISWARA — Final Restructure for Vercel
# Moves demo/ files to root and public/assets/ to assets/

$r = "c:\Users\USER\Desktop\Portfolio\iswara-project"

Write-Host "Restructuring for Vercel..." -ForegroundColor Cyan

# 1. Move HTML pages from demo/ to root
Get-ChildItem "$r\demo\*.html" | ForEach-Object {
    Move-Item $_.FullName "$r\$($_.Name)" -Force
    Write-Host "  Moved: $($_.Name) -> root" -ForegroundColor Green
}

# 2. Move css/ from demo/css to root/css
if (!(Test-Path "$r\css")) { New-Item -ItemType Directory "$r\css" | Out-Null }
Move-Item "$r\demo\css\style.css" "$r\css\style.css" -Force
Write-Host "  Moved: css/style.css -> root/css/" -ForegroundColor Green

# 3. Move js/ from demo/js to root/js
if (!(Test-Path "$r\js")) { New-Item -ItemType Directory "$r\js" | Out-Null }
Move-Item "$r\demo\js\main.js" "$r\js\main.js" -Force
Write-Host "  Moved: js/main.js -> root/js/" -ForegroundColor Green

# 4. Move public/assets/ to root/assets/
Move-Item "$r\public\assets" "$r\assets" -Force
Write-Host "  Moved: public/assets/ -> root/assets/" -ForegroundColor Green

# 5. Move public/favicon.ico to root
Move-Item "$r\public\favicon.ico" "$r\favicon.ico" -Force
Write-Host "  Moved: favicon.ico -> root" -ForegroundColor Green

# 6. Delete empty demo/ and public/ folders
Remove-Item -Recurse -Force "$r\demo" -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force "$r\public" -ErrorAction SilentlyContinue
Write-Host "  Cleaned up: demo/ and public/ removed" -ForegroundColor Green

Write-Host ""
Write-Host "=============================" -ForegroundColor Green
Write-Host " Done! Final structure:" -ForegroundColor Green
Write-Host "=============================" -ForegroundColor Green
Get-ChildItem $r | Select-Object Name, @{N='Type';E={if($_.PSIsContainer){'[folder]'}else{'[file]'}}} | Format-Table -AutoSize
