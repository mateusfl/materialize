#!/usr/bin/env bash
# Refresh diagramador WASM from sibling material-editor.
# Roboto TTFs for PDF live in static/fonts/ (not copied from the sibling).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SIBLING="${MATERIAL_EDITOR_ROOT:-$ROOT/../material-editor}"
OUT="$ROOT/src/lib/export/wasm"

if [[ ! -d "$SIBLING/crates/diagramador" ]]; then
	echo "material-editor not found at $SIBLING (set MATERIAL_EDITOR_ROOT)" >&2
	exit 1
fi

mkdir -p "$OUT"

echo "Building diagramador wasm…"
(
	cd "$SIBLING"
	cargo build --target wasm32-unknown-unknown \
		--no-default-features --features browser,images --release
)

TARGET_DIR="${CARGO_TARGET_DIR:-$SIBLING/target}"
WASM="$TARGET_DIR/wasm32-unknown-unknown/release/diagramador.wasm"
if [[ ! -f "$WASM" ]]; then
	echo "missing $WASM" >&2
	exit 1
fi

wasm-bindgen --target web --out-dir "$OUT" "$WASM"

PIN="$(git -C "$SIBLING" rev-parse HEAD)"
{
	echo "$PIN"
	echo "built $(date -Iseconds)"
} >"$OUT/MATERIAL_EDITOR_PIN.txt"

echo "→ $OUT (pin $PIN)"
