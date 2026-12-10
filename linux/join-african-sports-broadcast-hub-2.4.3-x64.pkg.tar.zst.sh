#!/bin/sh
# Rebuilds african-sports-broadcast-hub-2.4.3-x64.pkg.tar.zst from its parts and checks it
cd "$(dirname "$0")"
cat african-sports-broadcast-hub-2.4.3-x64.pkg.tar.zst.part* > african-sports-broadcast-hub-2.4.3-x64.pkg.tar.zst
echo "44e5df7e8f2c4cb3f39073f9f0f127d81b732336d65f9419e0cedb6a6ff9a1ea  african-sports-broadcast-hub-2.4.3-x64.pkg.tar.zst" | shasum -a 256 -c - 2>/dev/null || echo "44e5df7e8f2c4cb3f39073f9f0f127d81b732336d65f9419e0cedb6a6ff9a1ea  african-sports-broadcast-hub-2.4.3-x64.pkg.tar.zst" | sha256sum -c -
