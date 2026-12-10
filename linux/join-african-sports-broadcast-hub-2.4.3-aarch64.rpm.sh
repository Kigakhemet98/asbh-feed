#!/bin/sh
# Rebuilds african-sports-broadcast-hub-2.4.3-aarch64.rpm from its parts and checks it
cd "$(dirname "$0")"
cat african-sports-broadcast-hub-2.4.3-aarch64.rpm.part* > african-sports-broadcast-hub-2.4.3-aarch64.rpm
echo "d21624c146838696daf9acac0ae596fb455477cd58f2df5df810743ce7ca63c0  african-sports-broadcast-hub-2.4.3-aarch64.rpm" | shasum -a 256 -c - 2>/dev/null || echo "d21624c146838696daf9acac0ae596fb455477cd58f2df5df810743ce7ca63c0  african-sports-broadcast-hub-2.4.3-aarch64.rpm" | sha256sum -c -
