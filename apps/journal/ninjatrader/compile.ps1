# PowerShell compile script for NinjaTrader 8 AddOn
param(
    [string]$NinjaTraderBin = "C:\Program Files\NinjaTrader 8\bin",
    [string]$CscPath = "C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe",
    [string]$OutputDir = $PSScriptRoot
)

$ErrorActionPreference = "Stop"

Write-Host "Compiling TraderSnapshotAddOn..." -ForegroundColor Cyan

$ntCore = Join-Path $NinjaTraderBin "NinjaTrader.Core.dll"
$ntGui = Join-Path $NinjaTraderBin "NinjaTrader.Gui.dll"
$sourceFile = Join-Path $PSScriptRoot "TraderSnapshotAddOn.cs"
$outputDll = Join-Path $OutputDir "TraderSnapshotAddOn.dll"

if (-not (Test-Path $CscPath)) {
    Write-Error "C# compiler not found at: $CscPath"
}
if (-not (Test-Path $ntCore)) {
    Write-Error "NinjaTrader.Core.dll not found at: $ntCore"
}
if (-not (Test-Path $ntGui)) {
    Write-Error "NinjaTrader.Gui.dll not found at: $ntGui"
}

$args = @(
    "/target:library",
    "/optimize+",
    "/reference:$ntCore",
    "/reference:$ntGui",
    "/reference:System.dll",
    "/reference:System.Core.dll",
    "/reference:System.Net.Http.dll",
    "/reference:System.Security.dll",
    "/out:$outputDll",
    $sourceFile
)

& $CscPath $args

if ($LASTEXITCODE -eq 0 -and (Test-Path $outputDll)) {
    Write-Host "SUCCESS: Built $outputDll" -ForegroundColor Green
} else {
    Write-Error "Compilation failed with exit code $LASTEXITCODE"
}
