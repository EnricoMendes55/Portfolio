# Renders scripts/og/og.html to public/og-image.png using a locally installed Chrome or Edge (headless).
$root = (Resolve-Path "$PSScriptRoot\..\..").Path
$browser = @("C:\Program Files\Google\Chrome\Application\chrome.exe","C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $browser) { throw "Chrome or Edge not found" }
$html = [System.Uri]::new((Join-Path $root "scripts\og\og.html")).AbsoluteUri
& $browser --headless=new --disable-gpu --hide-scrollbars --allow-file-access-from-files --user-data-dir="$env:TEMP\og-render-profile" --window-size=1200,630 --virtual-time-budget=4000 --screenshot="$root\public\og-image.png" $html
