# Finds a free loopback TCP port for Zara and records it for the app's first start.
# Starts at the default 45173 and walks upward; falls back to any free port the system hands out.
# The chosen port is both written to %APPDATA%\Zara\install-port.txt and returned as the exit code.
$ErrorActionPreference = 'Stop'
$default = 45173
$port = $default
$found = $false
while (-not $found -and $port -lt ($default + 100)) {
  try {
    $listener = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Loopback, $port)
    $listener.Start()
    $listener.Stop()
    $found = $true
  } catch {
    $port++
  }
}
if (-not $found) {
  $listener = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Loopback, 0)
  $listener.Start()
  $port = $listener.LocalEndpoint.Port
  $listener.Stop()
}
$dir = Join-Path $env:APPDATA 'Zara'
New-Item -ItemType Directory -Force -Path $dir | Out-Null
Set-Content -NoNewline -Path (Join-Path $dir 'install-port.txt') -Value $port
exit $port
