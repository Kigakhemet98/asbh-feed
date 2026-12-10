#!/bin/sh
# Rebuilds african-sports-broadcast-hub-2.4.3-x86_64.rpm from its parts and checks it
cd "$(dirname "$0")"
cat african-sports-broadcast-hub-2.4.3-x86_64.rpm.part* > african-sports-broadcast-hub-2.4.3-x86_64.rpm
echo "f37ed0a47dc0bdd309bd81cf48a6d1d8cc99455790a6cbc6c8bbc99d1803fd7a  african-sports-broadcast-hub-2.4.3-x86_64.rpm" | shasum -a 256 -c - 2>/dev/null || echo "f37ed0a47dc0bdd309bd81cf48a6d1d8cc99455790a6cbc6c8bbc99d1803fd7a  african-sports-broadcast-hub-2.4.3-x86_64.rpm" | sha256sum -c -
