# Image for the hourly database backup machine (app: wrenstep-backup).
#
# pg_dump must be at least the server's major version. The self-run database
# (`wrenstep-pg`) is created on Postgres 17, so this is 17. Bump the tag whenever
# the database's major version moves.
FROM postgres:17-alpine

RUN apk add --no-cache aws-cli curl

COPY backup.sh /usr/local/bin/backup.sh
RUN chmod +x /usr/local/bin/backup.sh

ENTRYPOINT ["/usr/local/bin/backup.sh"]
