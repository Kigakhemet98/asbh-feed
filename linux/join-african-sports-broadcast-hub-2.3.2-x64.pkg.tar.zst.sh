#!/bin/sh
# Rebuilds african-sports-broadcast-hub-2.3.2-x64.pkg.tar.zst from its parts and checks it
cd "$(dirname "$0")"
cat african-sports-broadcast-hub-2.3.2-x64.pkg.tar.zst.part* > african-sports-broadcast-hub-2.3.2-x64.pkg.tar.zst
echo "2fb48f6ec9d57aac122ae9343e0709f7a3184e99048f9b3b526d8cc59ae3bc3f  african-sports-broadcast-hub-2.3.2-x64.pkg.tar.zst" | shasum -a 256 -c - 2>/dev/null || echo "2fb48f6ec9d57aac122ae9343e0709f7a3184e99048f9b3b526d8cc59ae3bc3f  african-sports-broadcast-hub-2.3.2-x64.pkg.tar.zst" | sha256sum -c -
