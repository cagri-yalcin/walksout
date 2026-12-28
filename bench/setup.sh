#!/bin/bash
# Builds the drivers that need it into build/. The languages have to be there already.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p build/java build/cs-src
python3 -m venv build/py
build/py/bin/pip install -q werkzeug
go build -o build/join-go bench/programs/join.go
javac -d build/java bench/programs/Join.java
cargo build --release -q --manifest-path bench/programs/rust/Cargo.toml --target-dir build/rust
cp bench/programs/cs/* build/cs-src/
dotnet build -v q ${DOTNET_EXTRA:-} -o build/cs build/cs-src
