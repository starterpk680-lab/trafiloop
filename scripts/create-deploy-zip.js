const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Use PowerShell Compress-Archive safely via script file
const psScript = `
$exclude = @('node_modules', '.next', '.git', '.trafiloop-data', 'trafiloop-deploy.zip', 'scripts');
$items = Get-ChildItem -Path '.' | Where-Object { $exclude -notcontains $_.Name };
if (Test-Path 'trafiloop-deploy.zip') { Remove-Item 'trafiloop-deploy.zip' };
Compress-Archive -Path $items -DestinationPath 'trafiloop-deploy.zip' -Force;
Write-Host "Created trafiloop-deploy.zip successfully. Size: $((Get-Item 'trafiloop-deploy.zip').Length) bytes";
`;

fs.writeFileSync('temp-zip.ps1', psScript);
try {
  const out = execSync('powershell -ExecutionPolicy Bypass -File temp-zip.ps1', { encoding: 'utf8' });
  console.log(out);
} finally {
  if (fs.existsSync('temp-zip.ps1')) fs.unlinkSync('temp-zip.ps1');
}
