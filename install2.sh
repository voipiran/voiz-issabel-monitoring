#!/bin/bash
set -eu

source_dir="$(cd -- "$(dirname -- "$0")" && pwd)"
destination="/var/www/html/modules/control_panel"

for template in panel.tpl panel.fa.tpl standalone.tpl; do
    if [ ! -f "$source_dir/control_panel/themes/default/$template" ]; then
        printf 'Missing template: %s\n' "$template" >&2
        exit 1
    fi
done
route_source="$source_dir/apache/issabel-call-monitoring-panel.conf"
route_destination="/etc/httpd/conf.d/issabel-call-monitoring-panel.conf"
if [ ! -f "$route_source" ]; then
    printf 'Missing Apache route config: %s\n' "$route_source" >&2
    exit 1
fi
if ! command -v httpd >/dev/null 2>&1; then
    printf '%s\n' 'Apache httpd was not found.' >&2
    exit 1
fi
if [ -e /var/www/html/monitoring ] || [ -e /var/www/html/panel ]; then
    printf '%s\n' 'The /monitoring or legacy /panel path already exists; resolve the conflict before installing.' >&2
    exit 1
fi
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

# Keep the route configuration managed by this project separate from Issabel.
# Roll back the previous Apache configuration if validation or reload fails.
if [ ! -f "$route_destination" ] || ! cmp -s "$route_source" "$route_destination"; then
    if [ -f "$route_destination" ]; then
        cp -p -- "$route_destination" "$staging/previous-panel-route.conf"
    fi
    install -m 0644 -- "$route_source" "$route_destination"
    if ! httpd -t || { systemctl is-active --quiet httpd && ! systemctl reload httpd; }; then
        if [ -f "$staging/previous-panel-route.conf" ]; then
            cp -p -- "$staging/previous-panel-route.conf" "$route_destination"
        else
            rm -f -- "$route_destination"
        fi
        printf '%s\n' 'Unable to install /monitoring Apache route; previous route restored.' >&2
        exit 1
    fi
fi
printf '%s\n' 'Call Monitoring installed. Open PBX > Call Monitoring or https://ISSABEL-IP/monitoring.'
