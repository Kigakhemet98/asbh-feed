#!/bin/sh
# Rebuilds african-sports-broadcast-hub-2.4.3-x64.tar.xz from its parts and checks it
cd "$(dirname "$0")"
cat african-sports-broadcast-hub-2.4.3-x64.tar.xz.part* > african-sports-broadcast-hub-2.4.3-x64.tar.xz
echo "d59c26fe64d946e0278b462d1ff6474fd1c83a7cbacfb8e375d36c17c53f3bd1  african-sports-broadcast-hub-2.4.3-x64.tar.xz" | shasum -a 256 -c - 2>/dev/null || echo "d59c26fe64d946e0278b462d1ff6474fd1c83a7cbacfb8e375d36c17c53f3bd1  african-sports-broadcast-hub-2.4.3-x64.tar.xz" | sha256sum -c -
