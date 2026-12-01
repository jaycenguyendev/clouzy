# Cloud Playground — Bản thiết kế

Ngày: 2026-11-30 · Trạng thái: chờ duyệt

## 1. Ý định và lý do

Một trang web giải thích các khái niệm cloud, chủ yếu là AWS, cho người mới. Người học **chơi để hiểu**: bấm, kéo thả, kéo thanh trượt và xem animation diễn tả đúng cơ chế bên dưới, thay vì đọc những trang chữ khô khan.

Chủ dự án làm trang này vì hai lý do:
- **Tự học AWS.** Làm mỗi chương buộc mình phải hiểu thật khái niệm đó. Trang cũng được deploy lên chính AWS.
- **Portfolio.** Cần một sản phẩm đẹp, mượt và có câu chuyện riêng: "trang này chạy trên chính những thứ nó giải thích".

Từ hai lý do trên: **ưu tiên chiều sâu hơn độ phủ**. Làm ít khái niệm nhưng mỗi khái niệm phải thật chỉn chu.

**Phân vai:** người build (Claude) làm toàn bộ, gồm code, nội dung, hình minh hoạ và deploy. Chủ dự án học bằng cách đọc, chơi thử từng chương và duyệt tại các mốc.

## 2. Mục tiêu / Không làm / Thất bại nếu

**Mục tiêu**
- Người mới (kể cả người không làm kỹ thuật) hiểu được 6 khái niệm nền của AWS sau khoảng 30–45 phút.
- Mỗi khái niệm có ít nhất một tương tác chính mà người dùng *làm* chứ không chỉ *xem*.
- Đủ đẹp để đặt ở vị trí đầu tiên trong portfolio.

**Không làm (v1)**
- Tài khoản, backend, cơ sở dữ liệu. Tiến độ chỉ lưu trên trình duyệt.
- Ôn thi chứng chỉ AWS, bộ đề, chấm điểm theo đề cương.
- Phủ toàn bộ danh mục dịch vụ AWS.
- Gọi AWS thật từ trình duyệt. Mọi thứ đều là mô phỏng.
- Bản tiếng Anh. Tuy vậy, cấu trúc phải sẵn sàng để thêm sau (mục 6).

**Thất bại nếu** (kể cả khi về mặt kỹ thuật vẫn chạy)
- Có những đoạn chữ dài mà người học phải đọc trước khi được chơi.
- Animation đẹp nhưng không dạy được gì. Mọi chuyển động phải diễn tả đúng cơ chế: request đi đâu, server nào quá tải, dữ liệu nằm ở đâu.
- Sai kiến thức AWS. Trang dạy học mà dạy sai thì vô giá trị.
- Vỡ giao diện hoặc không chơi được trên điện thoại.

## 3. Cách làm đã chọn

| Cách | Mô tả | Đánh đổi |
|---|---|---|
| **A. Next.js + Motion + sơ đồ kéo thả** ✅ | Mỗi khái niệm là một "màn chơi". Non-tech: cảnh minh hoạ có animation. Tech: sơ đồ kiến trúc, request chạy qua thành chấm sáng. Build tĩnh, deploy lên S3 + CloudFront. | Nhiều component tương tác phải tự viết, nhưng đó lại là phần đáng khoe nhất. |
| B. Thế giới 3D (React Three Fiber) | Cả trang là "thành phố cloud" 3D. | Ấn tượng nhưng tốn công gấp mấy lần, nặng trên điện thoại, khó giải thích sâu. |
| C. Astro + MDX, chèn từng mảnh tương tác | Bài viết có tương tác cắm vào. | Nghiêng về "đọc", ngược với mục tiêu "chơi để hiểu". |

**Chủ dự án chọn A**, vì hợp với mục tiêu chơi để hiểu và hợp với stack đã quen (Next.js 16, Tailwind 4, Motion, giống `portfolio` và `jayce-portfolio`).

## 4. Trải nghiệm người dùng

### 4.1 Lối vào: chọn nhánh
Mở trang là gặp ngay hai "cánh cửa": **🏠 Tôi không làm kỹ thuật** và **💻 Tôi là dev**. Chọn xong sẽ có animation chuyển cảnh để bước vào bản đồ hành trình. Lựa chọn được nhớ lại và **đổi được bất cứ lúc nào**.

### 4.2 Một câu chuyện, hai cách kể
Cả hai nhánh dùng **chung 6 chương, cùng thứ tự**, mỗi chương có hai cách kể song song:

| # | Khái niệm | Non-tech: "Quán bánh mì của bạn" | Tech: "App của bạn" |
|---|---|---|---|
| 1 | Cloud là gì | Tự xây bếp hay thuê bếp? | Mua server đặt ở nhà hay thuê cloud? |
| 2 | EC2 | Thuê một căn bếp, chọn cỡ bếp | Launch một instance, chọn instance type |
| 3 | S3 | Kho gửi đồ không đáy, gửi đồ nhận vé | Bucket, object, key, URL |
| 4 | RDS | Sổ sách để trên bếp, bếp cháy là mất sổ, nên phải cất sổ riêng mà bếp nào cũng tra được | Server nên "stateless" để Auto Scaling thay hoặc thêm server thoải mái; nhiều server cần chung một database; RDS lo backup, vá lỗi, Multi-AZ thay bạn |
| 5 | Load Balancer + Auto Scaling | Khách đông thì thêm bếp, có người đứng cửa chia khách | Traffic tăng, ELB chia request, ASG tự thêm hoặc bớt instance (mất vài phút) |
| 6 | AZ (và Region) | Cùng thành phố có nhiều căn bếp ở các toà nhà khác nhau; một toà mất điện thì khách sang toà khác. Mở ở thành phố khác là chuyện lớn hơn (Region) | Multi-AZ trong một Region: một AZ sập thì ELB tự chuyển traffic sang AZ còn sống. Region chỉ giới thiệu, nói rõ chuyển giữa các Region **không tự động** |

Ở mỗi chương có công tắc **"Kiểu đời thường ⇄ Kiểu kỹ thuật"** để xem cách kể của nhánh còn lại, mà không đổi nhánh đã chọn trên bản đồ. Khi bật công tắc, cảnh vật sẽ biến hình (ví dụ căn bếp biến thành instance EC2). Đây là "khoảnh khắc wow" chính của trang.

Hai nhánh là **cùng một câu chuyện** nên tương tác chính của mỗi chương là một mô phỏng dùng chung logic, chỉ khác phần hình ảnh và lời kể.

*Đề xuất của người viết:* bật công tắc ngay **giữa lúc mô phỏng đang chạy** thì mô phỏng vẫn chạy tiếp. Các vật thể vẫn ở nguyên chỗ cũ, các chấm request vẫn tiếp tục chạy, chỉ có "lớp da" biến hình.

### 4.3 Cấu trúc mỗi chương
1. **Tình huống** (1–2 câu): một vấn đề cụ thể. Ví dụ: "Quán bạn lên TikTok, khách kéo tới gấp 20 lần."
2. **Chơi**: tương tác chính (mục 4.4). Người dùng tự gặp vấn đề rồi tự giải quyết nó.
3. **Giải thích ngắn**: tối đa khoảng 3 đoạn ngắn, chốt khái niệm. Nhánh tech có thêm tên thuật ngữ AWS chính xác.
4. **Thử nhanh**: 1–2 câu hỏi dạng tương tác (chọn, kéo thả), có phản hồi bằng animation.
5. **Hoàn thành** chương: bản đồ hành trình sáng thêm một chặng.

### 4.4 Tương tác chính từng chương

| # | Tương tác | Người học tự thấy được điều gì |
|---|---|---|
| 1 | Kéo thanh "lượng khách" lên xuống. Bên trái là bếp tự xây (cố định), bên phải là bếp thuê (co giãn). Kèm đồng hồ chi phí. | Tự xây thì phí khi vắng khách và quá tải khi đông. Cloud thì trả theo mức dùng. |
| 2 | Chọn cỡ (nhỏ, vừa, lớn) rồi bấm **Launch**, xem máy khởi động. Đưa khách hoặc request vào để thấy cỡ nhỏ bị quá tải. | Instance có nhiều cỡ, cỡ to hơn thì mạnh hơn và đắt hơn, và bật lên chỉ mất vài phút. |
| 3 | Kéo file (ảnh, video) thả vào kho và nhận lại "vé" (key/URL). Bấm vé để lấy lại file. | Lưu trữ dạng object, truy cập bằng key, gần như không giới hạn dung lượng. |
| 4 | Có 2 server, mỗi cái tự giữ dữ liệu riêng: khách đặt món ở server A, lần sau vào server B thì không thấy đơn. Server A bị thay (terminate) thì dữ liệu của nó mất theo. Kéo dữ liệu sang một database chung, lặp lại hai tình huống đó thì dữ liệu vẫn đúng và còn nguyên. | Tách lớp dữ liệu ra khỏi lớp tính toán; server stateless thì mới scale được. |
| 5 | **Màn chính.** Thanh trượt traffic với các chấm request chạy vào. Một server quá tải thì chuyển đỏ và rớt request. Người dùng kéo Load Balancer vào sơ đồ, bật Auto Scaling, rồi xem instance tự sinh ra hoặc biến mất theo traffic. Instance mới phải **mất một lúc** mới nhận request (khởi động, health check), trong lúc đó vẫn rớt một ít request. | Load Balancer chia request, Auto Scaling co giãn theo nhu cầu, nhưng không tức thì. |
| 6 | Sơ đồ một Region có 2–3 AZ. Bấm "sập AZ" thì request tự chuyển sang AZ còn sống, nhưng chỉ khi trước đó người dùng đã đặt instance ở nhiều AZ. Cuối chương có một cảnh ngắn giới thiệu Region (bản đồ thế giới), không có mô phỏng failover giữa Region. | Muốn sẵn sàng cao thì phải chạy ở nhiều AZ; Region là để gần người dùng và dự phòng thảm hoạ, cần tự thiết lập. |

Ở chương 5 và 6 của nhánh tech, sơ đồ kéo thả là sơ đồ kiến trúc thật (node là service, cạnh là đường đi của request).

*Đề xuất của người viết:*
- **Kéo thả có dẫn dắt, không tự do.** Mỗi chương có sẵn các ô cố định (ví dụ ô cho Load Balancer, ô cho instance ở AZ-a hoặc AZ-b). Một vài cách đặt "sai" vẫn được cho phép một cách có chủ ý để người học thấy hậu quả, ví dụ đặt hết instance vào cùng một AZ ở chương 6. Như vậy mô phỏng chỉ cần đúng với một số bố cục đã biết trước, và kiểm chứng được hết.
- Nhánh non-tech có **cùng các bước kéo thả**, chỉ khác lớp da (ví dụ kéo "người đứng cửa" vào thay cho Load Balancer).
- **Con số:** tên instance type dùng tên thật (t3.micro, t3.large…). Giá chỉ là **giá minh hoạ** có ghi rõ, kèm link trang giá AWS. Thời gian trong mô phỏng được tua nhanh và có nhãn hiển thị (ví dụ "⏩ ×60").

### 4.5 Giữ chân người dùng
- **Bản đồ hành trình** hiển thị 6 chặng, chặng nào xong thì sáng lên. Tiến độ lưu trên trình duyệt.
- Không khoá cứng: chương nào cũng mở được, nhưng có gợi ý nên đi theo thứ tự.
- Xong cả 6 chương thì hiện **màn tổng kết**: một sơ đồ kiến trúc hoàn chỉnh, mỗi phần sáng lên theo chương đã học, kèm một câu cho biết trang đang chạy ở đâu (xem mục Deploy). *(Đề xuất của người viết: đây là sơ đồ cố định, không ghép từ lựa chọn riêng của từng người. Vì vậy dữ liệu lưu chỉ gồm nhánh đã chọn và cờ "đã xong" của từng chương.)*

## 5. Phong cách hình ảnh (đề xuất, xác nhận bằng mockup trước khi build)
- Nền tối, các đường dữ liệu và chấm request phát sáng. Hợp với chủ đề cloud và hợp với portfolio.
- Nhánh non-tech dùng minh hoạ ấm và tròn trịa (bếp, kho, cửa hàng). Nhánh tech dùng phong cách sơ đồ kỹ thuật (blueprint). Hai nhánh chung một hệ màu và font để công tắc biến hình trông liền mạch.
- Màu và hướng minh hoạ cụ thể sẽ chốt bằng mockup cho chủ dự án xem trước khi build.
- *Đề xuất của người viết:* minh hoạ do người build tự vẽ bằng SVG, theo phong cách phẳng và hình khối đơn giản (không dùng ảnh stock hay ảnh raster). Các bộ phận của hình phải khớp vị trí với node bên tech thì mới biến hình được.
- **Chủ dự án đã chọn Hướng A (2026-11-30):** hình khối phẳng, tông ấm (`design/mockups/direction-a.html`). Màu nằm trong `src/app/globals.css`.
- Mockup chỉ chặn phần hình ảnh. Phần logic mô phỏng của chương 5 làm song song được.

## 6. Ràng buộc kỹ thuật

> Chủ dự án đã quyết: cách làm A (Next.js + Motion + sơ đồ kéo thả, deploy S3 + CloudFront), hai nhánh chọn ở lối vào. Những điểm còn lại trong tài liệu (nhánh tech kể theo hành trình scale app, 6 chương dùng chung với công tắc ⇄, câu chuyện quán bánh mì, v1 chỉ tiếng Việt, phong cách nền tối) là **đề xuất của người viết**, đang chờ chủ dự án xác nhận.
- **Next.js 16 (App Router)**, chạy **static export** để host được trên S3 mà không cần server.
- **TypeScript, Tailwind 4, Motion** cho animation. Sơ đồ kéo thả là **một lớp SVG tự viết** dùng chung cho cả hai nhánh. *(Đề xuất của người viết, thay cho React Flow như dự tính ban đầu. Lý do: React Flow vẽ trên canvas riêng của nó, nên không dùng chung vật thể với cảnh minh hoạ được, mà như vậy thì công tắc ⇄ không biến hình mượt được.)*
- **Không có backend.** Nhánh đã chọn và tiến độ lưu trong `localStorage`. Nếu trình duyệt chặn `localStorage` thì trang vẫn chạy bình thường, chỉ là không nhớ tiến độ.
- **Nội dung tách khỏi component.** Toàn bộ chữ (tình huống, giải thích, câu hỏi) nằm trong file nội dung theo ngôn ngữ (ví dụ `content/vi/`) để sau này thêm `content/en/` mà không phải sửa component.
- **Logic mô phỏng tách khỏi phần hình ảnh**, để hai nhánh dùng chung một bộ logic (mục 4.2). Phần logic phải test được độc lập.
- **Một mô hình node và vị trí dùng chung cho cả hai cách kể.** Cảnh minh hoạ non-tech và sơ đồ React Flow của tech phải vẽ từ cùng một danh sách node với cùng vị trí, chỉ khác "lớp da" (skin). Nếu hai bên là hai cây render độc lập thì công tắc ⇄ không biến hình mượt được. Chương 5 làm trước chính là để kiểm chứng điểm này.
- **Điện thoại:** mọi tương tác chơi được bằng cảm ứng. Trên màn hình nhỏ, kéo thả có phương án thay thế bằng chạm.
- **Tôn trọng `prefers-reduced-motion`:** giảm animation nhưng vẫn giữ được ý nghĩa (ví dụ đổi màu thay cho chấm chạy).
- **Chính xác kiến thức:** mỗi khẳng định về AWS phải đối chiếu với tài liệu chính thức của AWS. Ẩn dụ được phép đơn giản hoá, nhưng phần giải thích của nhánh tech không được sai.
- **Deploy:** ~~S3 + CloudFront~~ → **Vercel** (chủ dự án đổi ngày 2026-12-01 để đưa lên nhanh; trang vẫn là static export).

## 7. Để cho người build quyết
- Cấu trúc thư mục và component, cách tổ chức state.
- Chi tiết animation, chữ cụ thể (theo các nguyên tắc trên).
- Nội dung câu hỏi "thử nhanh".
- Công cụ dựng hạ tầng deploy (console, CDK hay script), quyết khi tới bước deploy. Bước deploy làm sau cùng.

## 8. Thứ tự làm đề xuất
0. Mockup phong cách hình ảnh (lối vào và một cảnh chương 5 ở cả hai lớp da) để chủ dự án chọn. Song song với bước này: viết logic mô phỏng chương 5 kèm test.
1. Khung trang: lối vào chọn nhánh, bản đồ hành trình, khung chương, công tắc ⇄.
2. Chương 5 (Load Balancer + Auto Scaling) làm trước, vì đây là màn khó và đáng khoe nhất. Làm xong sẽ kiểm chứng được cả hệ thống mô phỏng lẫn công tắc biến hình.
3. Các chương 1, 2, 3, 4, 6.
4. Màn tổng kết, kiểm tra trên điện thoại, kiểm tra reduced-motion.
5. Deploy lên Vercel.
