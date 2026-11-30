#!/usr/bin/env bash
# Prepare the pinned browser and signed Ubuntu dependencies, or restore a
# validation-only candidate archive whose digest was observed independently.
# Cloudflare documents the Bun cache directory, not arbitrary payload retention.
# Do not enable this experimental transport in a production gate.
qa_cache_mode="${VANYA_UI_QA_CACHE_EXPERIMENT:-off}"
qa_cache_archive=""
qa_env_started=$(date +%s)
case "$qa_cache_mode" in
 off) ;;
 cold|warm)
  test "${1:-}" = "--prepare-only" || { echo "QA cache probe is validation-only" >&2; exit 1; }
  export PLAYWRIGHT_BROWSERS_PATH="$scratch/browsers"
  cache_root=$(bun pm cache)
  test -n "$cache_root" && test "$cache_root" = "$HOME/.bun/install/cache" || { echo "Unknown native Bun cache root" >&2; exit 1; }
  # Exact image package inventory, OS release, APT source configuration and
  # pinned QA lockfile; same day only, to bound stale dependency exposure.
  qa_cache_key=$(
   {
    sha256sum package-lock.json /etc/os-release
    dpkg-query -W -f='${Package}\t${Version}\n' | LC_ALL=C sort
    if test -f /etc/apt/sources.list; then sha256sum /etc/apt/sources.list; fi
    find /etc/apt/sources.list.d -type f -print0 | LC_ALL=C sort -z | xargs -0 -r sha256sum
    date -u +%F
   } | sha256sum | cut -d' ' -f1
  )
  qa_cache_archive="$cache_root/vanya-ui-qa-probe-v1/$qa_cache_key.tar.gz"
  echo "QA_ENV_CACHE mode=$qa_cache_mode key=$qa_cache_key"
  ;;
 *) echo "Invalid QA cache experiment mode" >&2; exit 1;;
esac
if test "$qa_cache_mode" = warm; then
 expected="${VANYA_UI_QA_CACHE_DIGEST:?Expected independently observed cold archive SHA-256}"
 [[ "$expected" =~ ^[a-f0-9]{64}$ ]] || { echo "Invalid cache digest" >&2; exit 1; }
 test -f "$qa_cache_archive" || { echo "QA_ENV_CACHE_MISS"; exit 1; }
 actual=$(sha256sum "$qa_cache_archive" | cut -d' ' -f1)
 test "$actual" = "$expected" || { echo "QA_ENV_CACHE_DIGEST_MISMATCH"; exit 1; }
 tar --no-same-owner -xzf "$qa_cache_archive" -C "$scratch"
 echo "QA_ENV_CACHE_HIT verified=$actual"
else
npm exec -- playwright install chromium --no-shell
mkdir -p "$scratch/debs" "$scratch/libs" "$scratch/lists/partial" "$scratch/cache/archives/partial"
# Keep apt indexes and cache inside this build's own writable directory.
# Retain the image's configured signed Ubuntu repositories and verification.
export APT_CONFIG="$scratch/apt.conf"
cat > "$APT_CONFIG" <<EOF
Dir::State::lists "$scratch/lists";
Dir::Cache "$scratch/cache";
APT::Get::List-Cleanup "false";
// Bound unreliable egress to this QA subprocess; keep signed sources.
Acquire::ForceIPv4 "true";
Acquire::http::Timeout "15";
Acquire::https::Timeout "15";
Acquire::Retries "1";
#clear APT::Update::Post-Invoke;
#clear APT::Update::Post-Invoke-Success;
EOF
echo "QA_APT_UPDATE_START ipv4=true deadline=120s"
timeout --kill-after=5s 120s apt-get -c "$APT_CONFIG" update --error-on=any
echo "QA_APT_UPDATE_COMPLETE"
set +e
report=$(npm exec -- playwright install-deps chromium --dry-run 2>&1)
status=$?
set -e
printf '%s\n' "$report"
if [ "$status" -ne 0 ]; then
  # Playwright 1.65.1 prints the exact apt simulation closure, one name per line.
  packages=$(printf '%s\n' "$report" | awk '/^Missing system dependencies \([0-9]+\):$/{found=1;next} found && /^  [a-z0-9][a-z0-9.+:-]*$/{print $1}')
  test -n "$packages" || { echo "Unable to resolve missing system packages" >&2; exit 1; }
  echo "QA_APT_DOWNLOAD_START deadline=180s"
  (cd "$scratch/debs" && timeout --kill-after=5s 180s apt-get -c "$APT_CONFIG" download $packages)
  echo "QA_APT_DOWNLOAD_COMPLETE"
  for deb in "$scratch"/debs/*.deb; do dpkg-deb -x "$deb" "$scratch/libs"; done
fi
fi
export LD_LIBRARY_PATH="$scratch/libs/usr/lib/x86_64-linux-gnu:$scratch/libs/lib/x86_64-linux-gnu${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
echo "QA_ENV_PREPARED seconds=$(($(date +%s)-qa_env_started)) mode=$qa_cache_mode"

qa_seal_environment() {
 if test "$qa_cache_mode" = cold; then
  mkdir -p "$(dirname "$qa_cache_archive")"
  local tmp="$qa_cache_archive.tmp.$$"
  tar -C "$scratch" -czf "$tmp" libs browsers
  mv -f "$tmp" "$qa_cache_archive"
  echo "QA_ENV_CACHE_SEALED sha256=$(sha256sum "$qa_cache_archive" | cut -d' ' -f1) bytes=$(stat -c %s "$qa_cache_archive") key=$qa_cache_key"
 fi
 echo "QA_ENV_COMPLETE seconds=$(($(date +%s)-qa_env_started)) mode=$qa_cache_mode"
}
