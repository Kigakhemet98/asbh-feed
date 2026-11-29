#!/bin/sh
# Rebuilds african-sports-broadcast-hub-2.3.2-amd64.deb from its parts and checks it
cd "$(dirname "$0")"
cat african-sports-broadcast-hub-2.3.2-amd64.deb.part* > african-sports-broadcast-hub-2.3.2-amd64.deb
echo "cdb5b86670dab3158b9df3d52e434a96dab05e1a24ab932d86f5faa1a43b1969  african-sports-broadcast-hub-2.3.2-amd64.deb" | shasum -a 256 -c - 2>/dev/null || echo "cdb5b86670dab3158b9df3d52e434a96dab05e1a24ab932d86f5faa1a43b1969  african-sports-broadcast-hub-2.3.2-amd64.deb" | sha256sum -c -
