#!/usr/bin/env bash
# Remakes images/screenshot-editor.png and blocks.png (the marquee's background)
# from the real, installed Blockwork. It runs in a sandbox with its own home,
# session bus and virtual KWin, and no input devices or network, so it never
# touches your own Blockwork. Needs Plasma 6 with Xwayland, bubblewrap,
# xdotool, ImageMagick, python-gobject and python-pillow.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
work=$(mktemp -d); trap 'rm -rf "$work"' EXIT

cat > "$work/prepare.py" <<'PY'
# prepare.py <home> <light|dark> <x>: a home with the demo macro, placed at x.
import json, pathlib, sys, uuid
home, scheme, x = pathlib.Path(sys.argv[1]), sys.argv[2], int(sys.argv[3])
block = lambda kind: {"id": uuid.uuid4().hex, "kind": kind}
text = lambda s: {"kind": "Text", "value": s}
click = lambda s: block({"BrowserClick": {"selector": text(s)}})
strand = [
    block({"WhenTyped": {"erase": True, "text": text(";packs")}}),
    block({"BrowserOpen": {"url": text("community.blockworked.com"), "new_tab": True}}),
    block({"BrowserType": {"text": text("clipboard"), "selector": text('input[name="q"]')}}),
    click('text="Search"'),
    click('text="Clipboard tools"'),
]
macro = {
    "format_version": 7, "id": "a" * 32, "name": "Find a block pack", "description": "", "speed_multiplier": 1.0,
    "block_defs": [], "comments": [], "dicts": [], "floating_values": [], "lists": [], "signals": [], "variables": [],
    "settings": {"active_days": 0, "active_hours": None, "always_listen": False, "catch_up_missed": False,
                 "max_loop_iterations": 0, "max_run_secs": 0, "only_in_window": "", "power": "Any"},
    # The recording target's red dot goes on a strand out of view.
    "recording_target": "b" * 32,
    "strands": [{"id": "c" * 32, "x": x, "y": -200, "instructions": strand},
                {"id": "b" * 32, "x": 9000, "y": 9000, "instructions": [block("WhenRan")]}],
}
config = home / ".config/Blockwork"
(config / "macros").mkdir(parents=True)
(config / "macros" / (macro["id"] + ".json")).write_text(json.dumps(macro))
(config / "settings.json").write_text(json.dumps({
    "onboarding_done": True, "browser_unlocked": True, "browser_enabled": False, "close_to_tray": False,
    "selected_macro_id": macro["id"], "color_scheme": scheme}))
# Lets xdotool click in the sandbox's KWin without its permission window.
(home / ".config/kwinrc").write_text("[Xwayland]\nXwaylandEisNoPrompt=true\n")
PY

cat > "$work/shot.py" <<'PY'
# shot.py <file>: the whole virtual desktop, through KWin's ScreenShot2.
import os, sys, threading
from gi.repository import Gio, GLib
from PIL import Image
r, w = os.pipe()
fds = Gio.UnixFDList.new(); handle = fds.append(w); os.close(w)
data = bytearray()
def read():
    while chunk := os.read(r, 1 << 20): data.extend(chunk)
reader = threading.Thread(target=read); reader.start()
reply, _ = Gio.bus_get_sync(Gio.BusType.SESSION).call_with_unix_fd_list_sync(
    "org.kde.KWin", "/org/kde/KWin/ScreenShot2", "org.kde.KWin.ScreenShot2", "CaptureWorkspace",
    GLib.Variant("(a{sv}h)", ({"native-resolution": GLib.Variant("b", True)}, handle)), None, 0, 15000, fds)
del fds
reader.join(8)
info = reply.unpack()[0]
Image.frombuffer("RGBA", (info["width"], info["height"]), bytes(data), "raw", "RGBA", info["stride"], 1).convert("RGB").save(sys.argv[1])
os._exit(0)
PY

cat > "$work/inside.sh" <<'SH'
# inside.sh <width> <height> <scale> <click x> <click y>
export XDG_RUNTIME_DIR=/run/user/$UID KWIN_SCREENSHOT_NO_PERMISSION_CHECKS=1
mkdir -m 1777 /tmp/.X11-unix
kwin_wayland --virtual --width "$1" --height "$2" --socket shot --no-lockscreen --no-global-shortcuts --xwayland &
for _ in $(seq 50); do x=$(ls /tmp/.X11-unix | head -1); [ -n "$x" ] && break; sleep .2; done
export DISPLAY=:${x#X} XAUTHORITY=$(ls "$XDG_RUNTIME_DIR"/xauth_* | head -1)
GPUI_X11_SCALE_FACTOR=$3 /usr/lib/blockwork/blockwork-gpui &
sleep 6
id=$(xdotool search --onlyvisible --name . | tail -1)
xdotool windowmove "$id" 0 0 windowsize "$id" "$1" "$2"; sleep 1.5
xdotool mousemove "$4" "$5" click 1; sleep 1.5
xdotool mousemove $(($1 - 1)) $(($2 - 1)); sleep 1
python3 /tmp/w/shot.py /tmp/w/shot.png
SH

# capture <light|dark> <x> <width> <height> <scale> <click x> <click y>
capture() {
  rm -rf "$work/home"; mkdir "$work/home"
  python3 "$work/prepare.py" "$work/home" "$1" "$2"
  timeout 60 bwrap --unshare-all --die-with-parent --ro-bind /usr /usr --ro-bind /etc /etc --ro-bind /sys /sys \
    --symlink usr/bin /bin --symlink usr/lib /lib --symlink usr/lib /lib64 --dir /var --proc /proc \
    --dev /dev --dev-bind /dev/dri /dev/dri --tmpfs /tmp --dir "/run/user/$UID" --chmod 0700 "/run/user/$UID" \
    --bind "$work" /tmp/w --clearenv --setenv HOME /tmp/w/home --setenv PATH /usr/bin --setenv LANG en_US.UTF-8 \
    dbus-run-session -- bash /tmp/w/inside.sh "${@:3}" >"$work/log" 2>&1 || { tail -20 "$work/log" >&2; exit 1; }
}

# The Browser category, light.
capture light -90 1280 800 1 35 495
magick "$work/shot.png" -strip "$here/images/screenshot-editor.png"
# The blocks alone at twice the size, dark, with the palette closed.
capture dark 60 2560 1600 2 120 52
magick "$work/shot.png" -crop 1750x700+522+330 +repage -filter Lanczos -resize 1400x560 -strip "$here/blocks.png"
echo "wrote images/screenshot-editor.png and blocks.png; run store/shots.mjs to remake the marquee"
