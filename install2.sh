#!/bin/bash
set -eu

source_dir="$(cd -- "$(dirname -- "$0")" && pwd)"
destination="/var/www/html/modules/control_panel"

for template in panel.tpl panel.fa.tpl; do
    if [ ! -f "$source_dir/control_panel/themes/default/$template" ]; then
        printf 'Missing template: %s\n' "$template" >&2
        exit 1
    fi
done
if ! command -v issabel-menumerge >/dev/null 2>&1; then
    printf '%s\n' 'Issabel installer command issabel-menumerge was not found.' >&2
    exit 1
fi

staging="$(mktemp -d)"
trap 'rm -rf -- "$staging"' EXIT
mkdir -- "$staging/module"
cp -a -- "$source_dir/control_panel/." "$staging/module/"
chmod -R u+rwX,go+rX -- "$staging/module"
if [ -f "$destination/libs/config.php" ]; then
    cp -p -- "$destination/libs/config.php" "$staging/module/libs/config.php"
fi
chown -R asterisk:asterisk -- "$staging/module"

mkdir -p -- "$destination"
cp -a -- "$staging/module/." "$destination/"
yes | issabel-menumerge "$source_dir/control.xml"
printf '%s\n' 'Call Monitoring installed. Open PBX > Call Monitoring to choose English or فارسی.'
