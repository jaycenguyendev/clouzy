# Clouzy — Bản tiếng Anh

Ngày: 2026-12-01 · Trạng thái: chờ duyệt · Nền: spec gốc `2026-11-30-cloud-playground-design.md`

## 1. Ý định và lý do

Thêm bản **tiếng Anh** cho toàn bộ Clouzy để **nhà tuyển dụng nước ngoài xem portfolio**. Họ mở link trong CV/LinkedIn là đọc được ngay, không phải tìm nút đổi ngôn ngữ.

## 2. Mục tiêu / Không làm / Thất bại nếu

**Mục tiêu**
- Mọi trang (lối vào, bản đồ, 6 chương ở cả hai cách kể, quiz, màn tổng kết) có bản tiếng Anh đầy đủ, chất lượng ngang bản Việt.
- Link gốc `clouzy.vercel.app` mở ra tiếng Anh.
- Chuyển qua lại VI/EN ở bất kỳ trang nào, giữ đúng trang đang xem.

**Không làm**
- Ngôn ngữ thứ ba. Dịch tự động lúc chạy. Tự chuyển hướng theo ngôn ngữ trình duyệt.

**Thất bại nếu**
- Còn sót chữ tiếng Việt trên trang tiếng Anh (hoặc ngược lại).
- Bản tiếng Anh sai kiến thức AWS hoặc lỏng hơn bản Việt (ví dụ mất các chữ "by default", "roughly", "not automatic").
- Câu tiếng Anh đọc như máy dịch: nhà tuyển dụng sẽ đánh giá qua chính câu chữ.

## 3. Cách làm đã chọn

| Cách | Mô tả | Đánh đổi |
|---|---|---|
| A. EN ở `/en/...`, VI giữ ở `/` | Ưu tiên người Việt | Link gốc vẫn ra tiếng Việt |
| **B. EN ở `/`, VI ở `/vi/...`** ✅ | Ưu tiên nhà tuyển dụng | Link hiện tại đổi sang tiếng Anh; người Việt dùng `/vi/` |
| C. Nút đổi ngôn ngữ, URL không đổi | Nhanh nhất | Không gửi được link tiếng Anh, Google chỉ thấy tiếng Việt |

**Chủ dự án chọn B.**

## 4. Hành vi

- **URL:** tiếng Anh: `/`, `/journey/`, `/chapters/<slug>/`, `/summary/`. Tiếng Việt: `/vi/`, `/vi/journey/`, `/vi/chapters/<slug>/`, `/vi/summary/`. Mọi link nội bộ giữ nguyên ngôn ngữ đang xem.
- **Nút đổi ngôn ngữ** `EN | VI` có ở header mọi trang và ở góc trang lối vào. Bấm thì sang **đúng trang tương ứng** ở ngôn ngữ kia.
- **Tiến độ dùng chung** cho cả hai ngôn ngữ (cùng khoá `clouzy:v1`): học xong chương 3 bằng tiếng Việt thì bản tiếng Anh cũng sáng chặng 3.
- **`<html lang>` đúng theo trang** (`en` / `vi`), có thẻ `hreflang` trỏ qua lại giữa hai bản, title và description theo ngôn ngữ.
- **Ẩn dụ đời thường:** giữ quán bánh mì, giới thiệu một lần là "a Vietnamese bánh mì shop"; khách, người đứng cửa, bếp dịch tự nhiên (customers, doorman, kitchens). Hình vẽ giữ nguyên.
- **Công tắc ⇄:** "Everyday ⇄ Technical" (nhãn cố định cho trình đọc màn hình là "Technical view").
- **Đề xuất của người viết:** trên trang tiếng Anh, nếu ngôn ngữ trình duyệt là tiếng Việt thì hiện một dải nhỏ "Xem bằng tiếng Việt →" có thể tắt (nhớ trong trình duyệt). Không tự chuyển hướng.

## 5. Ràng buộc

- **Nội dung tách theo thư mục:** `src/content/en/` có đúng cùng file và cùng kiểu dữ liệu với `src/content/vi/`. Kiểu TypeScript phải bắt được khi bản EN thiếu khoá so với bản VI.
- **Component không chứa chữ.** Component lấy nội dung qua ngôn ngữ của trang (không import thẳng `content/vi` nữa); hiện có 23 file import trực tiếp và 6 chỗ viết cứng đường dẫn nội bộ cần đổi.
- **Static export** như cũ; số trang build gấp đôi.
- **Độ chính xác AWS:** bản tiếng Anh giữ đúng từng khẳng định và mức độ chắc chắn của bản Việt, đối chiếu lại với chính các trang AWS trong `sources` (vốn là tiếng Anh). Các test nội dung hiện có (giới hạn 3 đoạn, câu bị cấm, câu bắt buộc, vị trí đáp án quiz) phải có bản tương đương cho tiếng Anh.
- **Commit** đứng tên `jaycenguyendev`, không có trailer Claude.
- Sau khi xong: deploy lại lên Vercel và kiểm tra cả hai ngôn ngữ trên production.

## 6. Các điểm đã chốt sau khi reviewer đọc thử (quyết định của người viết)
- **Dịch sát cấu trúc, câu chữ tự do:** cùng khoá, cùng số bước, cùng id và vị trí đáp án quiz, cùng nhịp kịch bản. Câu tiếng Anh viết lại cho tự nhiên. Khẩu hiệu dịch thoáng, ví dụ "Cloud, as easy as making bánh mì".
- **Test nội dung tiếng Anh:** danh sách câu bắt buộc và câu bị cấm của từng chương lấy từ bản tiếng Việt dịch sang, rồi đối chiếu với trang AWS trong `sources`. Không được yếu hơn bản Việt.
- **Link cũ đổi sang tiếng Anh:** chủ dự án đã chấp nhận khi chọn B. Dải "Xem bằng tiếng Việt →" **có làm**, vì nó giúp người Việt đang giữ link cũ.
- **SEO:** origin `https://clouzy.vercel.app`; mỗi trang có `canonical`, `hreflang` en/vi, `x-default` trỏ về bản tiếng Anh; thêm `sitemap.xml` và `robots.txt` tĩnh. Trang 404 chỉ một bản, tiếng Anh, có link sang `/vi/`.
- **Font:** giữ Be Vietnam Pro; font này hiển thị tiếng Anh tốt.
- **Tiến độ:** khoá lưu chỉ gồm `track` và slug chương, không chứa chữ, nên dùng chung được.
- **Đổi ngôn ngữ giữa chừng một chương** là chuyển trang, nên mô phỏng và quiz của chương đó bắt đầu lại. Tiến độ đã lưu vẫn giữ.
- **Deploy:** xong thì deploy lên project Vercel `clouzy` đã nối sẵn và kiểm tra cả hai ngôn ngữ trên production.
- Số lượng "23 file, 6 chỗ đường dẫn" ở mục 5 chỉ là ước lượng.
- **2026-12-01, chủ dự án đổi ẩn dụ đời thường của bản tiếng Anh sang quán sandwich** ("a sandwich shop", khẩu hiệu "Cloud, as easy as making a sandwich"); bản tiếng Việt giữ quán bánh mì, tên bucket chung là `clouzy-sandwich-shop`.

## 7. Để cho người build quyết
- Cách tổ chức route (route group, layout gốc theo ngôn ngữ), cách truyền ngôn ngữ xuống component.
- Câu chữ tiếng Anh cụ thể (theo các nguyên tắc trên).
