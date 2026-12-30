#!/usr/bin/env bash
# Update VERSION and both entries in lex.csv.sha256 together.
set -euo pipefail

cd "$(dirname "$0")/../.."

version=$(tr -d '[:space:]' < internal/unidic/VERSION)
archive="unidic-cwj-${version}_full.zip"
dest=internal/vendor/unidic/current
stamp="$dest/.version"

# Check only the requested file. A missing digest also fails verification.
verify() {
  awk -v file="$2" '$2 == file { print $1 "  " file }' internal/unidic/lex.csv.sha256 |
    (cd "$1" && shasum -a 256 -c -)
}

if [ -f "$dest/lex.csv" ] && [ "$(cat "$stamp" 2>/dev/null)" = "$version" ]; then
  verify "$dest" lex.csv
  echo "UniDic $version is already available"
  exit 0
fi

tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

url="https://clrd.ninjal.ac.jp/unidic_archive/${version:2}/$archive"
echo "Downloading $url"
curl --proto '=https' -fsSL --retry 3 --retry-delay 5 -o "$tmp/$archive" "$url"
verify "$tmp" "$archive"
unzip -q "$tmp/$archive" lex.csv -d "$tmp"
verify "$tmp" lex.csv

rm -rf "$dest"
mkdir -p "$dest"
mv "$tmp/lex.csv" "$dest/lex.csv"
echo "$version" > "$stamp"
echo "UniDic $version is ready"
