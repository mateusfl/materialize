#!/usr/bin/env bash
# Keep the PDF.js worker in static/ in sync with the installed pdfjs-dist.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SRC="$ROOT/node_modules/pdfjs-dist/build/pdf.worker.min.mjs"
DEST_DIR="$ROOT/static/pdfjs"
DEST="$DEST_DIR/pdf.worker.min.mjs"

if [[ ! -f "$SRC" ]]; then
	echo "pdfjs-dist worker missing at $SRC (run bun install)" >&2
	exit 1
fi

mkdir -p "$DEST_DIR"
cp "$SRC" "$DEST"
echo "→ $DEST"
