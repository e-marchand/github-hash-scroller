#!/bin/bash

# Define the name of the output zip file
OUTPUT="github-hash-scroller.zip"

echo "📦 Building Chrome Extension..."

# Remove old zip if it exists
if [ -f "$OUTPUT" ]; then
    rm "$OUTPUT"
fi

# Zip only the necessary files for the extension
# We explicitly exclude the HTML test pages or backups like 'content copy.js'
zip -r "$OUTPUT" manifest.json content.js README.md

echo "✅ Build complete! You can now share '$OUTPUT' or upload it to the Chrome Web Store."
