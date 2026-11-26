$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$url = 'http://127.0.0.1:4175/PARADIGM/'

try {
    Invoke-WebRequest -Uri $url -Method Head -TimeoutSec 2 -UseBasicParsing | Out-Null
} catch {
    $npm = (Get-Command npm.cmd -ErrorAction Stop).Source
    $log = Join-Path $env:TEMP 'paradigm-preview.log'
    $err = Join-Path $env:TEMP 'paradigm-preview-error.log'
    Start-Process -FilePath $npm -ArgumentList @('run', 'preview', '--', '--host', '127.0.0.1', '--port', '4175', '--strictPort') -WorkingDirectory $projectRoot -WindowStyle Hidden -RedirectStandardOutput $log -RedirectStandardError $err

    $ready = $false
    for ($attempt = 0; $attempt -lt 40; $attempt++) {
        Start-Sleep -Milliseconds 500
        try {
            Invoke-WebRequest -Uri $url -Method Head -TimeoutSec 1 -UseBasicParsing | Out-Null
            $ready = $true
            break
        } catch { }
    }
    if (-not $ready) {
        throw 'The local production preview did not start. Run npm run build from the PARADIGM project folder, then try again.'
    }
}

Start-Process $url
