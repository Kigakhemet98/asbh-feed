#!/bin/sh
# Rebuilds african-sports-broadcast-hub-2.3.2-x86_64.rpm from its parts and checks it
cd "$(dirname "$0")"
cat african-sports-broadcast-hub-2.3.2-x86_64.rpm.part* > african-sports-broadcast-hub-2.3.2-x86_64.rpm
echo "d4ec2129d7bbd41390beffca7b907a50f7de04403a36c7bc00fe0bfe02351cd0  african-sports-broadcast-hub-2.3.2-x86_64.rpm" | shasum -a 256 -c - 2>/dev/null || echo "d4ec2129d7bbd41390beffca7b907a50f7de04403a36c7bc00fe0bfe02351cd0  african-sports-broadcast-hub-2.3.2-x86_64.rpm" | sha256sum -c -
