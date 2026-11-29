#!/bin/sh
# Rebuilds ASBH-2.3.2-mac-arm64.dmg from its parts and checks it
cd "$(dirname "$0")"
cat ASBH-2.3.2-mac-arm64.dmg.part* > ASBH-2.3.2-mac-arm64.dmg
echo "bb68e59ec5f3192c7de9f58a3cf3ae5dc41f96d6340cf53f3aea81cd184fb6fd  ASBH-2.3.2-mac-arm64.dmg" | shasum -a 256 -c - 2>/dev/null || echo "bb68e59ec5f3192c7de9f58a3cf3ae5dc41f96d6340cf53f3aea81cd184fb6fd  ASBH-2.3.2-mac-arm64.dmg" | sha256sum -c -
