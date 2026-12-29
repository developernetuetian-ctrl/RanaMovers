# Run in an ELEVATED PowerShell:  powershell -ExecutionPolicy Bypass -File D:\RanaMovers\deploy-iis.ps1
$ErrorActionPreference = 'Stop'
$name = 'RanaMovers'; $path = 'D:\RanaMovers'; $port = 8081
$appcmd = "$env:windir\System32\inetsrv\appcmd.exe"

# Read access for IIS
icacls $path /grant 'IIS_IUSRS:(OI)(CI)RX' 'IUSR:(OI)(CI)RX' /T /Q | Out-Null

# Recreate site on a free port (80 is used by the default site)
& $appcmd list site $name 2>$null | Out-Null
if ($LASTEXITCODE -eq 0) { & $appcmd delete site $name | Out-Null }
& $appcmd add site /name:$name /physicalPath:$path /bindings:"http/*:${port}:" | Out-Null
& $appcmd set config $name /section:defaultDocument /enabled:true /+files.[value='index.html'] 2>$null | Out-Null
& $appcmd start site $name | Out-Null

Start-Process "http://localhost:$port/"
Write-Host "Deployed: http://localhost:$port/"
