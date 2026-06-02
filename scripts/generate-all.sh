#!/bin/bash
# Copyright 2026 PneumaGe Contributors
# Licensed under the Apache License, Version 2.0

set -e

echo "🚀 PneumaGe Data Model Code Generation"
echo "======================================"
echo ""
echo "Generates:"
echo "  - Dart models & mappers"
echo "  - C++ structs & mappers"
echo "  - TypeScript mappers"
echo "  - Python mappers"
echo ""

# Change to script directory
cd "$(dirname "$0")/.."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
    echo ""
fi

# Run the generation pipeline
node scripts/generate-all.js

echo ""
echo "✅ Done!"
