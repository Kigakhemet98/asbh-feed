#!/bin/sh
# Rebuilds african-sports-broadcast-hub-2.4.3-aarch64.pkg.tar.zst from its parts and checks it
cd "$(dirname "$0")"
cat african-sports-broadcast-hub-2.4.3-aarch64.pkg.tar.zst.part* > african-sports-broadcast-hub-2.4.3-aarch64.pkg.tar.zst
echo "d4f9fa13c88c60e058afdb0817cfd5ae75bd9deb9860bfb8906c09379f2f882b  african-sports-broadcast-hub-2.4.3-aarch64.pkg.tar.zst" | shasum -a 256 -c - 2>/dev/null || echo "d4f9fa13c88c60e058afdb0817cfd5ae75bd9deb9860bfb8906c09379f2f882b  african-sports-broadcast-hub-2.4.3-aarch64.pkg.tar.zst" | sha256sum -c -
