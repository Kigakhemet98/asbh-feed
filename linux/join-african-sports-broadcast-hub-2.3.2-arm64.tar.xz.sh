#!/bin/sh
# Rebuilds african-sports-broadcast-hub-2.3.2-arm64.tar.xz from its parts and checks it
cd "$(dirname "$0")"
cat african-sports-broadcast-hub-2.3.2-arm64.tar.xz.part* > african-sports-broadcast-hub-2.3.2-arm64.tar.xz
echo "bc8b5d7a84ba637847e6b823acaa8e113106f7bc0400c8c94acec2f4a6e88001  african-sports-broadcast-hub-2.3.2-arm64.tar.xz" | shasum -a 256 -c - 2>/dev/null || echo "bc8b5d7a84ba637847e6b823acaa8e113106f7bc0400c8c94acec2f4a6e88001  african-sports-broadcast-hub-2.3.2-arm64.tar.xz" | sha256sum -c -
