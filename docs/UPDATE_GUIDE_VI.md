# Hướng dẫn cập nhật LocalSub AI

## Chọn file nào?
- `LocalSubAI-Setup-X.Y.Z.exe`: cài lần đầu, cài lại hoặc nâng cấp runtime. Chạy file Setup trên Windows 10/11 64-bit.
- `LocalSubAI-X.Y.Z.lsupdate`: cập nhật cho app đã cài và runtime tương thích. Mở **Updates → Choose update package**, chọn file, xác nhận và khởi động lại.

Không dùng .lsupdate để cài lần đầu. Gói update chỉ chứa mã ứng dụng trong `localsub/`, không chứa runtime cài đặt đầy đủ.

## Bật tự kiểm tra trong app
1. Mở LocalSub AI → **Updates**.
2. Nhập `Khanzyoxxreal/Local-AI-subtitle` vào **Optional GitHub fallback**.
3. Bật **Check for updates automatically at startup**.
4. Nhấn **Check for updates** để thử ngay.

App kiểm tra khi khởi động (nếu bật) hoặc khi người dùng nhấn nút. Bản 3.5.0 chưa có push notification tức thời khi ứng dụng đang mở.

## Đưa mã nguồn vào repository
Upload file source ZIP tại thư mục gốc với tên chính xác `LocalSubAI-source.zip`. Workflow chấp nhận ZIP chứa một thư mục gốc dự án có `localsub/__init__.py` và `packaging/build_installer.py`. Mỗi push vào main sẽ tạo artifact Windows EXE, LSUPDATE và checksum nếu build thành công.

## Phát hành phiên bản
1. Tăng `__version__` trong `localsub/__init__.py`, ví dụ `3.6.0`.
2. Cập nhật ghi chú phát hành.
3. Thay source ZIP trong repository bằng mã nguồn mới và đợi build trên main thành công.
4. Tạo và push tag trùng version, ví dụ `git tag v3.6.0 && git push origin v3.6.0`.
5. GitHub Actions dùng Windows runner để chạy `packaging/build_installer.py`, kiểm tra có đủ EXE và LSUPDATE, tạo `SHA256SUMS.txt`, rồi tự đính kèm cả ba file vào GitHub Release.

Tag phải khớp version trong source, nếu không workflow sẽ dừng.

## GitHub Pages
Vào **Settings → Pages → Build and deployment → Source: GitHub Actions**. Workflow deploy website từ thư mục `site/`. Sau khi deploy thành công, URL dự kiến là:

`https://khanzyoxxreal.github.io/Local-AI-subtitle/`

Website đọc GitHub Releases công khai, không cần token. Người phát hành không upload file vào website; EXE và LSUPDATE được đính kèm vào Release và trang tự tạo link tải.

## Dữ liệu người dùng và an toàn
Gói update hiện chỉ chứa code trong `localsub/`, không chứa model, video, settings, API key hoặc thư viện JSON phụ đề cá nhân. Ứng dụng xác minh manifest và SHA-256 trước khi cài. SHA-256 không phải chữ ký số, vì vậy chỉ cài từ repository chính thức. Luôn sao lưu dữ liệu quan trọng trước khi cập nhật.