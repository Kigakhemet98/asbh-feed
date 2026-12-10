#!/bin/sh
# Rebuilds african-sports-broadcast-hub-2.4.3-amd64.snap from its parts and checks it
cd "$(dirname "$0")"
cat african-sports-broadcast-hub-2.4.3-amd64.snap.part* > african-sports-broadcast-hub-2.4.3-amd64.snap
echo "1f5da53850882e95bfa4852ced31c80a87295f3fd176bf42f43ca71088e16b5c  african-sports-broadcast-hub-2.4.3-amd64.snap" | shasum -a 256 -c - 2>/dev/null || echo "1f5da53850882e95bfa4852ced31c80a87295f3fd176bf42f43ca71088e16b5c  african-sports-broadcast-hub-2.4.3-amd64.snap" | sha256sum -c -
