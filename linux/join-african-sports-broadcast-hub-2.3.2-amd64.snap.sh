#!/bin/sh
# Rebuilds african-sports-broadcast-hub-2.3.2-amd64.snap from its parts and checks it
cd "$(dirname "$0")"
cat african-sports-broadcast-hub-2.3.2-amd64.snap.part* > african-sports-broadcast-hub-2.3.2-amd64.snap
echo "9e9c6f41000627c970836c56c7bf8c57e74c2f4eec5ac3cb908c508232bac4f3  african-sports-broadcast-hub-2.3.2-amd64.snap" | shasum -a 256 -c - 2>/dev/null || echo "9e9c6f41000627c970836c56c7bf8c57e74c2f4eec5ac3cb908c508232bac4f3  african-sports-broadcast-hub-2.3.2-amd64.snap" | sha256sum -c -
