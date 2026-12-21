param(
  [int]$WaitSeconds = 12,
  [string]$OutDir = 'D:\DEEPSEEK HARNESS XUEXI\ghd-zh\test\shots'
)

$ErrorActionPreference = 'Stop'
$exe = 'C:\Users\张艺严\AppData\Local\GitHubDesktop\app-3.6.11-beta1\GitHubDesktop.exe'

New-Item -ItemType Directory -Force -Path $OutDir | Out-Null

$proc = Start-Process -FilePath $exe -PassThru
Write-Output "Started PID=$($proc.Id), waiting ${WaitSeconds}s ..."
Start-Sleep -Seconds $WaitSeconds

$alive = Get-Process -Id $proc.Id -ErrorAction SilentlyContinue
if (-not $alive) {
  Write-Output "Process exited (possible crash)."
  exit 2
}
Write-Output "Process still running."

Add-Type -AssemblyName System.Drawing
Add-Type -AssemblyName System.Windows.Forms
$vs = [System.Windows.Forms.SystemInformation]::VirtualScreen
$bmp = New-Object System.Drawing.Bitmap($vs.Width, $vs.Height)
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.CopyFromScreen($vs.X, $vs.Y, 0, 0, $bmp.Size)
$path = Join-Path $OutDir ('shot-' + (Get-Date -Format 'HHmmss') + '.png')
$bmp.Save($path, [System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose(); $bmp.Dispose()
Write-Output "Screenshot saved: $path"
