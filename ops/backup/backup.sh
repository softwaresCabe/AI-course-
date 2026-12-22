#!/bin/sh
# Hourly logical backup of the production database to Tigris (S3-compatible).
#
# Runs as a scheduled Fly Machine in its own app (wrenstep-backup), not inside the
# main app: a backup that only runs while the app is healthy is not a backup.
# Setup and restore steps: ops/runbooks/database.md.
set -eu

: "${DATABASE_URL:?DATABASE_URL is required}"
: "${BUCKET_NAME:?BUCKET_NAME is required (set by \`fly storage create\`)}"
: "${AWS_ENDPOINT_URL_S3:?AWS_ENDPOINT_URL_S3 is required (set by \`fly storage create\`)}"

# Hourly dumps to keep. 168 = 7 days. Daily volume snapshots cover the longer horizon.
KEEP="${BACKUP_KEEP:-168}"

STAMP="$(date -u +%Y-%m-%dT%H-%M-%SZ)"
KEY="hourly/wrenstep-${STAMP}.dump"
FILE="/tmp/wrenstep-${STAMP}.dump"

echo "Dumping ${STAMP} ..."
pg_dump --format=custom --no-owner --no-acl --file "$FILE" "$DATABASE_URL"

# A pg_dump that dies partway still leaves a file behind. Never upload one.
SIZE="$(wc -c < "$FILE")"
if [ "$SIZE" -lt 1024 ]; then
  echo "Dump is only ${SIZE} bytes - treating as failed." >&2
  exit 1
fi

aws s3 cp "$FILE" "s3://${BUCKET_NAME}/${KEY}" --endpoint-url "$AWS_ENDPOINT_URL_S3"

# Confirm the object landed at the right size before pruning anything older.
REMOTE_SIZE="$(aws s3api head-object \
  --bucket "$BUCKET_NAME" --key "$KEY" \
  --endpoint-url "$AWS_ENDPOINT_URL_S3" \
  --query ContentLength --output text)"
if [ "$REMOTE_SIZE" != "$SIZE" ]; then
  echo "Uploaded size ${REMOTE_SIZE} != local ${SIZE}." >&2
  exit 1
fi
echo "Uploaded s3://${BUCKET_NAME}/${KEY} (${SIZE} bytes)"

# Prune by count: the keys are ISO-8601, so they sort lexically.
aws s3 ls "s3://${BUCKET_NAME}/hourly/" --endpoint-url "$AWS_ENDPOINT_URL_S3" \
  | awk '{print $4}' \
  | grep -v '^$' \
  | sort -r \
  | tail -n "+$((KEEP + 1))" \
  | while read -r old; do
      echo "Pruning ${old}"
      aws s3 rm "s3://${BUCKET_NAME}/hourly/${old}" --endpoint-url "$AWS_ENDPOINT_URL_S3"
    done

# Dead-man's switch: alert on a missing heartbeat rather than trying to catch each failure.
if [ -n "${BACKUP_HEARTBEAT_URL:-}" ]; then
  curl -fsS --retry 3 --max-time 10 "$BACKUP_HEARTBEAT_URL" > /dev/null
  echo "Heartbeat sent."
fi

echo "Backup complete."
