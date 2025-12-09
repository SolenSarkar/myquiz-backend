param(
    [int]$Port = $null
)

Write-Host "Restart script starting..."

# Determine port: use argument -> env PORT -> .env -> default 5000
if (-not $Port) {
    if ($env:PORT) {
        $Port = [int]$env:PORT
    } elseif (Test-Path .env) {
        $envFile = Get-Content .env | ForEach-Object { $_.Trim() } | Where-Object { $_ -ne '' -and -not $_.StartsWith('#') }
        $portLine = $envFile | Where-Object { $_ -match '^PORT\s*=\s*\d+' } | Select-Object -First 1
        if ($portLine) {
            $m = [regex]::Match($portLine, '\d+')
            if ($m.Success) { $Port = [int]$m.Value }
        }
    }
}

if (-not $Port) { $Port = 5000 }

Write-Host "Target port: $Port"

# Try to find owning process(es)
$pids = @()
try {
    $conns = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue
    if ($conns) { $pids += $conns | Select-Object -ExpandProperty OwningProcess -Unique }
} catch {
    # fallback to netstat parsing
    $lines = netstat -aon | findstr ":$Port"
    foreach ($l in $lines) {
        $cols = ($l -split '\s+') -ne ''
        $pid = $cols[-1]
        if ($pid -and ($pid -as [int])) { $pids += [int]$pid }
    }
}

$pids = $pids | Where-Object { $_ -and $_ -ne $PID } | Select-Object -Unique
if ($pids.Count -gt 0) {
    Write-Host "Found process(es) listening on port $Port: $($pids -join ', ')"
    foreach ($id in $pids) {
        try {
            Stop-Process -Id $id -Force -ErrorAction Stop
            Write-Host "Stopped process $id"
        } catch {
            Write-Warning "Failed to stop process $id: $_"
        }
    }
} else {
    Write-Host "No existing process found on port $Port"
}

# Start server (node server.js) in a new process
Write-Host "Starting server: node server.js"
Start-Process -FilePath "node" -ArgumentList "server.js" -WorkingDirectory (Get-Location) -NoNewWindow
Write-Host "Server start command issued. Check logs in the terminal or use 'Get-Process -Name node' to verify." 
