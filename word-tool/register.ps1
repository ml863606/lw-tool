# register.ps1
# Get current directory dynamically to avoid encoding issues with Chinese paths
$currentDir = (Get-Item .).FullName

# 1. Try to create network share
try {
    net share word-tool="$currentDir" /grant:everyone,read *>$null
} catch {}

# 2. Registry paths (HKCU, no admin rights needed)
$guid1 = "{f2c8d234-d9bc-4de1-90a1-8fe75ea4f828}"
$regPath1 = "HKCU:\Software\Microsoft\Office\16.0\WEF\TrustedCatalogs\$guid1"

# Register first path (Network Share)
if (!(Test-Path $regPath1)) {
    New-Item -Path $regPath1 -Force | Out-Null
}
Set-ItemProperty -Path $regPath1 -Name "Id" -Value $guid1
Set-ItemProperty -Path $regPath1 -Name "Url" -Value "\\$env:COMPUTERNAME\word-tool"
Set-ItemProperty -Path $regPath1 -Name "Flags" -Value 1 -Type DWord

Write-Host "============================================="
Write-Host "Success! Registry entries have been created."
Write-Host "Please restart Word and add the Add-in from:"
Write-Host "Insert -> My Add-ins -> Shared Folder"
Write-Host "============================================="
