# Small static server, reachable only from this computer. Service workers need http://localhost.
param([int]$Port = 8321, [switch]$NoBrowser)
$root = [IO.Path]::GetFullPath($PSScriptRoot).TrimEnd('\') + '\'
$url = "http://localhost:$Port/"
$types = @{
  '.html' = 'text/html; charset=utf-8'; '.css' = 'text/css; charset=utf-8'; '.js' = 'text/javascript; charset=utf-8'
  '.webmanifest' = 'application/manifest+json'; '.json' = 'application/json'; '.png' = 'image/png'
}

$listener = New-Object Net.HttpListener
$listener.Prefixes.Add($url)
try { $listener.Start() }
catch {
  Write-Host "Port $Port is in use; the studio may already be running. Opening $url"
  if (-not $NoBrowser) { Start-Process $url }
  exit 1
}
Write-Host "Swalera Studio: $url  (close this window to stop)"
if (-not $NoBrowser) { Start-Process $url }

while ($listener.IsListening) {
  $context = $listener.GetContext()
  $response = $context.Response
  try {
    $relative = [Uri]::UnescapeDataString($context.Request.Url.AbsolutePath).TrimStart('/')
    if (-not $relative) { $relative = 'index.html' }
    $path = [IO.Path]::GetFullPath([IO.Path]::Combine($root, $relative))
    $type = $types[[IO.Path]::GetExtension($path).ToLower()]
    if ($type -and $path.StartsWith($root, 'OrdinalIgnoreCase') -and [IO.File]::Exists($path)) {
      $bytes = [IO.File]::ReadAllBytes($path)
      $response.ContentType = $type
      $response.Headers.Add('Cache-Control', 'no-cache')
      $response.ContentLength64 = $bytes.Length
      if ($context.Request.HttpMethod -ne 'HEAD') { $response.OutputStream.Write($bytes, 0, $bytes.Length) }
    } else {
      $response.StatusCode = 404
    }
  } catch { Write-Host $_.Exception.Message }
  finally { try { $response.Close() } catch {} }
}
