#!/bin/sh
# Тесты общей логики: нужен только swiftc.
set -e
cd "$(dirname "$0")/.."
OUT="${TMPDIR:-/tmp}/meows-tests"
swiftc -swift-version 5 Shared/*.swift Tests/main.swift -o "$OUT" && "$OUT"
