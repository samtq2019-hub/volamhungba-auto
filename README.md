# Auto Võ Lâm Hùng Bá (play.volamhungba.io.vn)

Tách riêng khỏi auto Hoài Niệm; dựng lại từ khung app PC Hoài Niệm (nhiều acc, bảng điều khiển, thông báo, Discord, CPU/RAM).

- `shared/` – mã chạy trong trang game (dùng chung PC + Android): `bootstrap.js` (auto), `login.js` (tự đăng nhập #agUser/#agPass/#agSubmit), `meta.json` (phiên bản script).
- `pc/` – app Electron. `npm start` (chạy thử), `npm run dist` (đóng gói exe). GitHub Actions tự build khi đẩy lên `main`, file exe ở Releases `pc-latest`.

## 0.1 – Dò dữ liệu
Chưa tự làm gì trong game. Đọc S / R / NET / W, danh sách hàm game, giao diện đang hiện, ghi lại các lần bấm nút (bảng nào mở ra).
Lưu file JSON vào `%APPDATA%/VoLamHungBaPC/do-du-lieu/` (tab "🔎 Dò dữ liệu" → Mở thư mục). Không ghi mật khẩu, che mọi khóa tên token/pass/sig.
