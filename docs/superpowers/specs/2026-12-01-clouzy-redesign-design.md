# Clouzy — Thiết kế lại giao diện (Hướng A: Espresso và vỏ bánh mì vàng)

Ngày: 2026-12-01 · Trạng thái: chờ duyệt

## Ý định
Chủ dự án muốn trang đẹp hơn, đủ "wow" cho portfolio, lấy cảm hứng từ landing page "Glacé" (pin Pinterest 1082693566762069480): tối, điện ảnh, typography serif, chữ khổng lồ mờ phía sau, vật thể trung tâm phát sáng và bay nhẹ, nút mảnh viền. Chủ dự án đã chọn **mockup Hướng A**: `design/mockups/redesign-a.html`.

## Phạm vi
- Toàn bộ giao diện: lối vào, header, bản đồ hành trình, khung chương (cả 6 chương), quiz, màn tổng kết, trang 404, dải "Xem bằng tiếng Việt".
- Không đổi logic mô phỏng, bố cục node, nội dung bài học; chỉ đổi màu, chữ, khung, hiệu ứng trang trí và màn lối vào.

## Ngôn ngữ thiết kế (lấy từ mockup A)
- **Màu:** nền `#120d09`, bề mặt `#1b140e` / `#241a12`, chữ kem `#f4ead9`, chữ phụ `#a8977f`, đường viền `#3a2c20`, nhấn vàng vỏ bánh `#e2a54a` + `#f3d08a`, xanh lá `#9cc77a` (ok), đỏ `#ef6f5e` (lỗi/quá tải). Lớp da kỹ thuật dùng thêm một màu lạnh `#7cc4ff` để vẫn phân biệt được với đời thường.
- **Chữ:** tiêu đề **Playfair Display** (có subset tiếng Việt), chữ thường giữ **Be Vietnam Pro**. Nhãn nhỏ viết hoa giãn chữ (eyebrow).
- **Thành phần:** nút bo tròn viền mảnh vàng (hover tô đầy); thẻ có viền mảnh, thẻ đang chọn viền vàng + bóng sáng; công tắc ⇄ dạng viên thuốc có nền vàng cho mục đang chọn; con số dùng serif.
- **Màn lối vào:** đúng bố cục mockup A: chữ khổng lồ chỉ viền mờ phía sau, cột trái (eyebrow, tiêu đề serif "Cloud, *dễ như bán* bánh mì", đoạn giới thiệu, nút "Bắt đầu hành trình"), giữa là ổ bánh mì và đám mây server phát sáng, bay nhẹ, có hạt sáng trôi; cột phải (câu in nghiêng, đoạn nhỏ, hai thẻ chọn lối vào). Chân hero: gợi ý cuộn và dòng "6 chương · 2 cách kể · EN / VI". Trên điện thoại xếp dọc, hình ở trên.
- **Khung chương:** eyebrow "CHƯƠNG 05", tiêu đề serif có một cụm in nghiêng màu vàng, khung cảnh mô phỏng là thẻ bo lớn có vầng sáng ấm.
- **Chuyển động:** mọi hiệu ứng trang trí tắt khi `prefers-reduced-motion`.

## Ràng buộc
- Giữ mọi ràng buộc cũ (không chữ trong component, `motion-safe:`, `dvh`, thao tác chạm, ⇄ biến hình giữa lúc chạy).
- Chữ mới của màn lối vào có ở cả `content/vi` và `content/en`.
- Màu trong các skin SVG lấy từ token, không viết cứng mã màu.
- Không có cuộn ngang ở 375px; chữ đọc được.

## Để cho người build quyết
Chi tiết khoảng cách, cỡ chữ từng nơi, cách vẽ lại bánh mì và đám mây bằng SVG (lấy mockup làm chuẩn).
