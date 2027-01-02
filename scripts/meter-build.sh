#!/bin/sh
# Builds meter/pkg (committed). Paths are remapped so the .wasm is byte-identical on any machine (CI diffs it).
set -e
root=$(cd "$(dirname "$0")/.." && pwd)
cd "$root/meter"
# With the rust-src component installed, rustc names std's files by their local path instead of /rustc/<commit>.
std=$(rustc --print sysroot)/lib/rustlib/src/rust
commit=$(rustc -vV | sed -n 's/^commit-hash: //p')
CARGO_ENCODED_RUSTFLAGS=$(printf '%s\037%s\037%s' "--remap-path-prefix=$HOME=~" "--remap-path-prefix=$root=." "--remap-path-prefix=$std=/rustc/$commit") \
  wasm-pack build "$root/meter" --target web --release --no-pack
rm -f "$root/meter/pkg/.gitignore"
