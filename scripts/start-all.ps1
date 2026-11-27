# Pizza Bot — fon rejimida ishga tushiruvchi (supervisor)
# Tunnel + Backend/Bot + Admin Panel'ni yashirin ishga tushiradi, yangi tunnel manzilini .env ga yozadi,
# biror narsa to'xtab qolsa yoki internet uzilsa — avtomatik qayta ishga tushiradi.

$ErrorActionPreference = 'Continue'
$Root = Split-Path -Parent $PSScriptRoot
$Logs = Join-Path $Root 'logs'
New-Item -ItemType Directory -Force -Path $Logs | Out-Null

$Node = 'C:\Program Files\nodejs\node.exe'
$Cloudflared = 'C:\Program Files (x86)\cloudflared\cloudflared.exe'
$EnvFile = Join-Path $Root '.env'
$PidFile = Join-Path $Logs 'supervisor.pid'
$SupLog = Join-Path $Logs 'supervisor.log'

function Write-Log([string]$msg) {
    $line = '[{0}] {1}' -f (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'), $msg
    Add-Content -Path $SupLog -Value $line -Encoding UTF8
}

function Read-Shared([string]$path) {
    if (-not (Test-Path $path)) { return '' }
    try {
        $fs = [IO.File]::Open($path, 'Open', 'Read', 'ReadWrite')
        $sr = New-Object IO.StreamReader($fs)
        $text = $sr.ReadToEnd()
        $sr.Close()
        return $text
    } catch { return '' }
}

function Stop-Proc($p) {
    if ($p -and -not $p.HasExited) {
        try { Stop-Process -Id $p.Id -Force -ErrorAction Stop } catch {}
    }
}

function Stop-Port([int]$port) {
    try {
        Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction Stop |
            ForEach-Object { try { Stop-Process -Id $_.OwningProcess -Force -ErrorAction Stop } catch {} }
    } catch {}
}

function Set-WebAppUrl([string]$url) {
    $c = [IO.File]::ReadAllText($EnvFile)
    if ($c -match 'WEBAPP_URL=') {
        $c = [regex]::Replace($c, 'WEBAPP_URL="?[^"\r\n]*"?', "WEBAPP_URL=`"$url`"")
    } else {
        $c += "`r`nWEBAPP_URL=`"$url`"`r`n"
    }
    [IO.File]::WriteAllText($EnvFile, $c, (New-Object Text.UTF8Encoding $false))
}

function Start-Admin {
    Start-Process -FilePath $Node `
        -ArgumentList @('admin\node_modules\vite\bin\vite.js', 'admin', '--port', '5174', '--strictPort') `
        -WorkingDirectory $Root -WindowStyle Hidden -PassThru `
        -RedirectStandardOutput (Join-Path $Logs 'admin.log') `
        -RedirectStandardError (Join-Path $Logs 'admin.err.log')
}

# --- Faqat bitta nusxa ishlasin ---
if (Test-Path $PidFile) {
    $old = Get-Content $PidFile -ErrorAction SilentlyContinue
    if ($old -and ($old -ne "$PID") -and (Get-Process -Id $old -ErrorAction SilentlyContinue)) { exit 0 }
}
Set-Content -Path $PidFile -Value $PID

trap {
    Write-Log "XATO: $($_.Exception.Message) @ $($_.InvocationInfo.ScriptLineNumber)"
    continue
}

Write-Log '=== Supervisor ishga tushdi ==='

# Eski jarayonlarni tozalash
Get-Process cloudflared -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
Stop-Port 3000
Stop-Port 5174

# Mini App build qilinmagan bo'lsa — build qilamiz
if (-not (Test-Path (Join-Path $Root 'miniapp\dist\index.html'))) {
    Write-Log 'Mini App build qilinmoqda...'
    Start-Process -FilePath $Node -ArgumentList @('miniapp\node_modules\vite\bin\vite.js', 'build', 'miniapp') `
        -WorkingDirectory $Root -WindowStyle Hidden -Wait `
        -RedirectStandardOutput (Join-Path $Logs 'build.log') -RedirectStandardError (Join-Path $Logs 'build.err.log')
}

if (-not (Test-Path (Join-Path $Root 'admin\dist\index.html'))) {
    Write-Log 'Admin Panel build qilinmoqda...'
    Start-Process -FilePath $Node -ArgumentList @('admin\node_modules\vite\bin\vite.js', 'build', 'admin') `
        -WorkingDirectory $Root -WindowStyle Hidden -Wait `
        -RedirectStandardOutput (Join-Path $Logs 'build-admin.log') -RedirectStandardError (Join-Path $Logs 'build-admin.err.log')
}

$admin = Start-Admin

while ($true) {
    # 1) Tunnel
    $tErr = Join-Path $Logs 'tunnel.log'
    Remove-Item $tErr -ErrorAction SilentlyContinue
    $tunnel = Start-Process -FilePath $Cloudflared `
        -ArgumentList @('tunnel', '--no-autoupdate', '--url', 'http://localhost:3000') `
        -WindowStyle Hidden -PassThru `
        -RedirectStandardOutput (Join-Path $Logs 'tunnel.out.log') -RedirectStandardError $tErr

    $url = $null
    for ($i = 0; $i -lt 45 -and -not $url -and -not $tunnel.HasExited; $i++) {
        Start-Sleep -Seconds 2
        $m = [regex]::Match((Read-Shared $tErr), 'https://[a-z0-9-]+\.trycloudflare\.com')
        if ($m.Success) { $url = $m.Value }
    }

    if (-not $url) {
        Write-Log 'Tunnel manzili olinmadi (internet yo''qmi?). 20 soniyadan keyin qayta urinish.'
        Stop-Proc $tunnel
        Start-Sleep -Seconds 20
        continue
    }

    Set-WebAppUrl $url
    Write-Log "Tunnel manzili: $url"

    # 2) Backend + Bot (yangi manzil bilan)
    Stop-Port 3000
    $api = Start-Process -FilePath $Node -ArgumentList @('src\index.js') `
        -WorkingDirectory $Root -WindowStyle Hidden -PassThru `
        -RedirectStandardOutput (Join-Path $Logs 'api.log') -RedirectStandardError (Join-Path $Logs 'api.err.log')
    Write-Log "Backend va bot ishga tushdi (PID $($api.Id))"

    # 3) Kuzatish
    $fails = 0
    $tick = 0
    $last = Get-Date
    while (-not $tunnel.HasExited -and -not $api.HasExited) {
        Start-Sleep -Seconds 10
        $tick++

        # Kompyuter uyqudan uyg'ongan bo'lsa (soat sakrab ketgan) — darhol hammasini yangilaymiz
        $now = Get-Date
        if (($now - $last).TotalSeconds -gt 90) {
            Write-Log 'Kompyuter uyqudan uyg''ondi — tunnel va bot yangilanmoqda'
            Start-Sleep -Seconds 10
            break
        }
        $last = $now

        if ($admin.HasExited) {
            Write-Log 'Admin Panel to''xtagan edi — qayta ishga tushirildi'
            $admin = Start-Admin
        }

        # Har 30 soniyada tunnel orqali tekshiruv
        if ($tick % 3 -eq 0) {
            try {
                Invoke-WebRequest "$url/api/health" -UseBasicParsing -TimeoutSec 15 | Out-Null
                $fails = 0
            } catch {
                $fails++
                Write-Log "Tunnel javob bermadi ($fails/2)"
                if ($fails -ge 2) { break }
            }
        }
    }
    if ($api.HasExited) { Write-Log "Backend/bot to'xtagan (kod $($api.ExitCode))" }

    Write-Log 'Tunnel yoki backend to''xtadi — hammasi qayta ishga tushirilmoqda'
    Stop-Proc $api
    Stop-Proc $tunnel
    Start-Sleep -Seconds 5
}
