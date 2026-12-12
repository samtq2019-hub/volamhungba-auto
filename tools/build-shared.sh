#!/bin/sh
# Ghép bộ auto dùng chung cho PC và Android. Chạy sau mỗi lần sửa shared/auto.js / probe.js / login.js.
set -e
cd "$(dirname "$0")/.."
{ cat shared/auto.js; echo; cat shared/probe.js; } > shared/bootstrap.js            # PC: có thêm phần Dò dữ liệu
mkdir -p app/src/main/resources/vlhb
cp shared/auto.js app/src/main/resources/vlhb/bootstrap.js                         # Android: chỉ auto
cp shared/login.js app/src/main/resources/vlhb/login.js
python3 -c "import json;print(json.load(open('shared/meta.json'))['ver'])" > app/src/main/resources/vlhb/ver.txt
(cd pc && node extract.js)
