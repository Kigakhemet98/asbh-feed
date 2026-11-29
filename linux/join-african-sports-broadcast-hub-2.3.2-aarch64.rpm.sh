#!/bin/sh
# Rebuilds african-sports-broadcast-hub-2.3.2-aarch64.rpm from its parts and checks it
cd "$(dirname "$0")"
cat african-sports-broadcast-hub-2.3.2-aarch64.rpm.part* > african-sports-broadcast-hub-2.3.2-aarch64.rpm
echo "8f0fdb84b4ddf626ed98c3262a38fdb830c2133e43cc477de64d2ffa02aea884  african-sports-broadcast-hub-2.3.2-aarch64.rpm" | shasum -a 256 -c - 2>/dev/null || echo "8f0fdb84b4ddf626ed98c3262a38fdb830c2133e43cc477de64d2ffa02aea884  african-sports-broadcast-hub-2.3.2-aarch64.rpm" | sha256sum -c -
