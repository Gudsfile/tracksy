#!/usr/bin/env bash
# Fail when the Go that Moon installs differs from the one blog/go.mod selects: with the default
# GOTOOLCHAIN=auto, an older Go downloads the selected one on every build, and a newer Go builds
# with itself, so the versions drift unnoticed.
set -euo pipefail

cd "$(dirname "$0")/../.."
go_mod=blog/go.mod
toolchains=.moon/toolchains.yml

# Go selects the toolchain directive when there is one (always >= the go directive), else the go one.
required=$(sed -nE 's/^toolchain[[:space:]]+go([^[:space:]]+).*/\1/p' "$go_mod")
directive=toolchain
if [ -z "$required" ]; then
  required=$(sed -nE 's/^go[[:space:]]+([^[:space:]]+).*/\1/p' "$go_mod")
  directive=go
fi

# The version key of the top-level go block, quoted or not.
pinned=$(sed -nE "/^go:/,/^[^[:space:]#]/ s/^[[:space:]]+version:[[:space:]]*[\"']?([^\"'[:space:]#]+).*/\1/p" "$toolchains")

if [ -z "$required" ]; then
  echo "No go directive found in $go_mod" >&2
  exit 1
fi
if [ -z "$pinned" ]; then
  echo "No go.version found in $toolchains" >&2
  exit 1
fi

if [ "$required" != "$pinned" ]; then
  echo "$go_mod requires go $required ($directive directive) but $toolchains pins $pinned:" \
    "set go.version to $required in $toolchains" >&2
  exit 1
fi

echo "Moon's Go version ($pinned) matches the $directive directive of $go_mod"
