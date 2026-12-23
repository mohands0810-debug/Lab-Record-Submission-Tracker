# Configure Git to use the shared hooks inside .githooks/
git config core.hooksPath .githooks
Write-Host "Pre-commit hook installed successfully."
Write-Host "Verify with: git config core.hooksPath"
