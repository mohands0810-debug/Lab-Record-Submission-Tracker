#!/usr/bin/env sh
# Configure Git to use the shared hooks inside .githooks/
chmod +x .githooks/pre-commit
git config core.hooksPath .githooks
echo "Pre-commit hook installed successfully."
