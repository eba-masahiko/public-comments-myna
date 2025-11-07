#!/bin/bash
set -e
echo "This script installs Helios (Python) and prepares a minimal environment."
echo "It assumes you have Python 3.8+ and pip available."

# Create virtualenv
python3 -m venv .venv_helios
source .venv_helios/bin/activate

# Upgrade pip
pip install --upgrade pip setuptools wheel

# Install helios (if available) and dependencies
# Note: package names may vary; check Helios project repo: https://github.com/benadida/helios-server
pip install helios-server helios-client || true

echo "If installation fails, please follow Helios upstream instructions: https://github.com/benadida/helios-server"
echo "This script only attempts installation; you may need to configure Helios separately."