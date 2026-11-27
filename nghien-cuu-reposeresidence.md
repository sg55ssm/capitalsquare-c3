# Nghiên cứu reposeresidence.com → Áp dụng cho Capital Square – Tòa C3

*Ngày khảo sát: 27/11/2026 · Nguồn: phân tích trực tiếp trang reposeresidence.com và thư mục Drive "Capital Square – An Phú Homes"*

---

## 1. Tóm tắt

Reposé Residence (SAION Properties, Dubai) là một **trang landing một trang (single-page), kể chuyện bằng thao tác cuộn**. Hiệu ứng trông như 3D nhưng **thực ra không dùng WebGL hay mô hình 3D**. Toàn bộ "cú bay" từ trên không vào tòa nhà là **chuỗi ảnh render (image sequence) được vẽ lên `<canvas>`, khung hình chạy theo vị trí cuộn**. Phần chọn tầng/căn là **ảnh mặt bằng phủ lớp SVG** lấy dữ liệu từ file JSON.

→ Cách làm này **khả thi, ít tốn kém** cho Capital Square, vì CĐT đã có sẵn phim 3D, phối cảnh, flycam và nội thất mẫu.

---

## 2. Công nghệ (stack) đã xác định

| Thành phần | Công nghệ | Bằng chứng |
|---|---|---|
| Framework | **React** (SPA, `#root`) | Có `__reactContainer` trên `#root`, có chunk `vendor-react-*.js` |
| Build tool | **Vite** | Thư mục `/assets/` với tên file có hash, tách chunk `vendor-react / vendor-gsap / vendor-lenis`, lazy-load `ReposeLifestyle-*.js` |
| Animation | **GSAP 3.15** (+ ScrollTrigger) | `window.gsapVersions = ["3.15.0"]` |
| Cuộn mượt | **Lenis 1.3.26** | `window.lenisVersion` |
| Hiệu ứng bay vào tòa nhà | **Canvas 2D + chuỗi ảnh WebP** | `canvas.opening__canvas`; `/assets/opening/sequence-01/webp/frame-0001…0199.webp` (~200 khung) và `sequence-02/…frame-0001…0239.webp` (~240 khung) |
| Font | Font riêng tự host (woff2): `ReposeDisplay`, `ReposeSans` | `/assets/fonts/*.woff2` |
| Chọn tầng/căn | **Ảnh mặt bằng WebP + lớp phủ SVG polygon** | `svg.fx-units viewBox="0 0 100 100" preserveAspectRatio="none"`, mỗi căn là một `<path class="fx-unit is-sold" data-unit=… data-sold=…>` |
| Dữ liệu căn hộ | **JSON tĩnh** | `/floor-explorer/…/floor-selector.json`, `residences-map.json` (36 mẫu căn, 15 tầng) |
| Video nội thất | MP4 + ảnh poster | `/assets/interiors/living-room.mp4`, `kitchen.mp4`, `bedroom.mp4`, `bathroom.mp4` |
| Liên hệ | Nút nổi WhatsApp (`wa.me/…`) | Không có form, không có CMS |
| Hosting | Hosting tĩnh (không có backend) | Toàn bộ là file tĩnh |

### Các kỹ thuật đáng học

1. **Tải chuỗi ảnh lũy tiến (từ thô đến mịn).** Trang tải trước khung 1–25 để phát ngay. Sau đó tải cách 8 khung một (1, 9, 17…), rồi cách 4, cách 2, cuối cùng mới tải đủ. Nhờ vậy người dùng cuộn được ngay mà không phải chờ khoảng 35 MB ảnh.
   - Mỗi khung khoảng 30–120 KB, hai chuỗi tổng cộng **khoảng 35–40 MB**.
2. **Canvas thay cho video** khi cần tua theo thao tác cuộn: tua tới/lui mượt, chính xác từng khung, không bị giật như `video.currentTime`.
3. **Polygon theo tọa độ %** (viewBox 0–100, `preserveAspectRatio="none"`): chỉ cần vẽ đè một lần lên ảnh mặt bằng, co giãn theo mọi màn hình.
4. **Dữ liệu tách khỏi giao diện.** JSON mô tả các tầng dùng chung mặt bằng (ví dụ "L01-05-07-11"), mẫu căn, trang brochure gốc và trạng thái xác minh. Cập nhật dữ liệu không phải sửa code.
5. **Khả năng tiếp cận (accessibility).** Mỗi căn có `role="button"`, `tabindex`, `aria-label="1 BHK, Type A — sold"`. Con trỏ chuột đổi nhãn theo trạng thái (`data-cursor="Sold"`).
6. **Chặn cuộn (scroll-jacking) có lối thoát.** Trong phần chọn tầng, cuộn chuột sẽ đổi tầng, nhưng luôn có nút "Continue without exploring", "Back to building" và "Reset view".

---

## 3. Luồng trải nghiệm (UX)

```
Preloader (vẽ nét logo vòm)
  → Cuộn: bay flycam từ trên không xuống khu đô thị  [sequence-01]
  → "READY TO RISE" – tiếp cận tòa nhà               [sequence-02]
  → Sảnh đón (reception)
  → "Why Dubai?" (vị trí / lý do đầu tư)
  → EXPLORE RESIDENCES
       Tòa nhà (rê chuột sáng từng tầng) → Mặt bằng tầng (căn tô màu Đã bán / Còn)
       → Chi tiết căn (loại, mẫu A/B, mặt bằng căn)
  → "Step inside the everyday": 4 phòng (khách, bếp, ngủ, tắm), mỗi phòng một video
  → Tiện ích (amenities)
  → CTA WhatsApp
```

Điểm yếu cần làm tốt hơn: là SPA nên **SEO yếu** (HTML gần như rỗng). Trang **không có form thu lead**, không có giá. Dung lượng **nặng trên di động**.

---

## 4. Đối chiếu tư liệu Capital Square (Drive)

Dự án: **Capital Square – Đà Nẵng** (thư mục "Capital Square – An Phú Homes").

| Thành phần web (theo mẫu Repose) | Tư liệu đã có trên Drive | Tình trạng |
|---|---|---|
| Chuỗi ảnh bay vào tòa nhà | `11 - Video dự án`: `OPENING_v3.mp4`, `KEYMOMENT_v4.mp4`, `Capital Square_R6.mp4` · `5 - Marketing/Phim dự án`, `HÌNH FLYCAM EDITED` | ✅ Có thể tách khung từ phim 3D, **nhưng cần đoạn camera tiến vào đúng tòa C3** |
| Ảnh nền / phối cảnh | `Phối cảnh dự án`: 01–07.jpg, CAM3/CAM4, CS23 (ngày/đêm), `TT01_R6`, `Final_TienIch_TopDown`, `Final_Map_LKV` | ✅ Đủ dùng |
| Vị trí | `Vi Tri TTHC.jpg`, `Final_Map_LKV_250411.png`, video `V9_TÁI CẤU TRÚC ĐÔ THỊ`, `V13_GRAND CENTRAL MALL` | ✅ |
| Panorama 360 | `12 - Link 360` → Momento360 "360 MB Capital Square K & Q" (flycam sông Hàn) | ✅ Nhúng được, hoặc tự host bằng Pannellum/Marzipano |
| Bước vào căn hộ (video phòng) | `Căn hộ mẫu Sales Gallery`, `CapitalSquareSalesGallery.mov`, `15 - Nội thất` (1PN/2PN/3PN + PDF concept) | ✅ Cắt thành clip theo từng phòng |
| Tiện ích | `Ảnh tiện ích Update`, `Camkidzone`, `Cổng âm nhạc`, `Light_flow` | ✅ |
| **Mặt bằng tòa C3** | Không có trên Drive. Đã có file local `CS2_C3_MBDH (1).pdf` (xem mục 4b) | ✅ Đã có mặt bằng điển hình. Còn thiếu mặt bằng chi tiết từng căn và tầng 1–4 |
| Trạng thái căn (đã bán / còn) | `1 - Bảng hàng` mở công khai thì **trống** (có thể bị giới hạn quyền) | ❌ Cần nguồn dữ liệu bảng hàng C3 |
| Pháp lý, CSBH, tiến độ | Các thư mục 2, 10, 13, 14 | ✅ Dùng cho phần FAQ / tiến độ |

---

## 4b. Dữ liệu tòa C3 (từ `CS2_C3_MBDH (1).pdf` và ảnh quảng cáo)

**Vị trí:** mặt tiền đường Trần Hưng Đạo, hướng sông Hàn, nằm giữa tòa số 4 và Times Place, gần Cầu Rồng và Cầu Sông Hàn. Slogan trên ảnh: *"C3 – Tâm điểm sống bên sông Hàn"*.

**3 loại mặt bằng tầng** (đã xuất ảnh vào `assets/c3/`):

| Mặt bằng | Tầng | Số căn/tầng | Khác biệt |
|---|---|---|---|
| `mb-c3-t05-09.png` | 5, 6, 7, 8, 9 | 10 | Có C3-05 (2BR) và C3-03A (1BR) |
| `mb-c3-t10-12-14-25.png` | 10–12, 14–25 | 9 | C3-05 và C3-03A gộp thành **C3-05 loại 3BR (119,71 m²)** |
| `mb-c3-t12a.png` | 12A (thay cho tầng 13) | 8 | Vị trí C3-03 là **diện tích sử dụng riêng của CĐT**, không bán |

**Bảng căn** (thông thủy / tim tường, m²):

| Căn | Loại | Thông thủy | Tim tường | Dãy |
|---|---|---|---|---|
| C3-01 | 2BR+1 | 78,45 | 85,08 | nam |
| C3-02 | 2BR | 65,82 | 71,39 | nam |
| C3-03 | 2BR | 65,82 | 71,55 | nam |
| C3-03A | 1BR | 46,12 | 49,96 | nam (chỉ tầng 5–9) |
| C3-05 | 2BR (tầng 5–9) / **3BR** (tầng 10 trở lên) | 72,26 / 119,71 | 77,93 / 127,94 | nam |
| C3-06 | 1BR | 47,43 | 52,50 | bắc |
| C3-06A | 1BR | 45,01 | 48,54 | bắc |
| C3-08 | 2BR | 66,15 | 71,65 | bắc |
| C3-09 | 2BR | 65,93 | 71,57 | bắc |
| C3-10 | 2BR+1 | 78,39 | 85,08 | bắc |

**Tổng (tính từ bản vẽ, chỉ tầng 5–25):** 21 tầng ở, **193 căn**, gồm 47 căn 1BR, 88 căn 2BR, 42 căn 2BR+1 và 16 căn 3BR.

Dữ liệu đã chuyển sang `data/c3-residences.json`, sẵn sàng cho phần chọn tầng/căn. Trạng thái mọi căn hiện đang để `unknown`, chờ bảng hàng.

**Gợi ý cho website:**
- Lõi của C3 có 2 dãy căn đối xứng qua hành lang giữa. Vì vậy chỉ cần **3 bộ polygon SVG**, dùng lại cho cả 21 tầng, giống cách Repose dùng chung mặt bằng cho nhiều tầng.
- Các căn đầu hồi 06/06A/05 nằm sát Trần Hưng Đạo nên có thể có view sông Hàn tốt nhất. Phần chọn căn có thể làm bộ lọc "view sông" cho các căn này, **nhưng cần CĐT xác nhận hướng view.**
- Ảnh `IMG_20261121_204145.jpg` (bản đồ khu với C3 nổi bật) dùng tốt cho phần "Vị trí".
- **C3 = Tower 2.3** trên master plan `IMG_20261121_204134.jpg`: **26 tầng, 207 căn, diện tích xây dựng 1.445 m²**.
  - **Tầng 1–4:** khối đế và tiện ích, giống các tòa khác. Trên web, phần này đi chung với mục Tiện ích, không đưa vào phần chọn căn.
  - Tầng ở: **5–26**. Đã có bản vẽ tầng 5–25 (gồm 12A). **Còn thiếu bản vẽ tầng 26.**
  - ⚠️ Bản vẽ hiện có chỉ cộng được **193 căn**, **lệch 14 căn** so với 207. Một tầng điển hình chỉ có 8–10 căn, nên tầng 26 khó giải thích đủ 14 căn. Cần hỏi CĐT xem con số 207 có tính căn thương mại/shophouse ở khối đế không.

---

## 5. Kiến trúc đề xuất cho Capital Square C3

**Giữ phần lõi giống Repose, khắc phục các điểm yếu của họ:**

| Lớp | Đề xuất | Lý do |
|---|---|---|
| Framework | **Astro + React islands** (hoặc Vite + React + prerender) | HTML tĩnh tốt cho SEO tiếng Việt; React chỉ chạy ở phần tương tác |
| Animation | GSAP + ScrollTrigger, Lenis | Giống bản mẫu, ổn định |
| Hero | Canvas image sequence, tải lũy tiến; **hai bộ ảnh**: desktop 1920px (~150–200 khung), mobile 900px dọc (~90–120 khung) | Giảm từ ~35 MB xuống ~8–12 MB trên di động |
| Chọn tầng/căn | Ảnh tòa C3 + SVG polygon theo từng tầng → mặt bằng tầng + SVG từng căn → panel chi tiết căn (DT tim tường/thông thủy, hướng, view, giá/CSBH) | Như Repose, thêm thông tin bán hàng |
| Dữ liệu | **Google Sheet bảng hàng → JSON**: script build, hoặc publish CSV/Apps Script để cập nhật gần thời gian thực | Sale admin tự cập nhật trạng thái, không cần dev |
| Video | MP4 H.264 + poster WebP, tải khi cần (lazy); video dài thì dùng HLS (Cloudflare Stream / Bunny) | |
| 360 | Nhúng Momento360 có sẵn, hoặc Pannellum tự host | |
| Thu lead | Form (tên, SĐT, căn quan tâm) → Google Sheet/CRM + **Zalo OA / hotline** nổi | Thay WhatsApp cho phù hợp thị trường VN |
| Ngôn ngữ | VI / EN (thêm KO nếu nhắm khách Hàn ở Đà Nẵng) | |
| Đo lường | GA4 + Meta Pixel + TikTok Pixel, event theo từng căn được mở | Biết căn nào được quan tâm |
| Hosting | Cloudflare Pages / Vercel + CDN | Ảnh sequence cần CDN tốt |
| Fallback | `prefers-reduced-motion`, máy yếu → dùng video/ảnh tĩnh thay cho sequence | |

### Nâng cấp so với Repose (đã chọn áp dụng)

| # | Công nghệ | Thay cho | Lợi ích | Ghi chú |
|---|---|---|---|---|
| 1 | **View thật theo tầng**: flycam chụp 360 tại vị trí C3 ở tầng 5/10/15/20/25, xem bằng Pannellum | (Repose không có) | Trả lời câu "căn này nhìn ra đâu", tận dụng điểm mạnh view sông Hàn | Chi phí chính là một buổi bay flycam |
| 2 | **Video chạy theo cuộn** (MP4 mã hóa toàn khung chính, `-g 1`; sau này có thể chuyển WebCodecs) | Chuỗi khoảng 440 ảnh WebP (~35 MB) | Còn khoảng 5–8 MB, mượt trên Zalo/Facebook in-app | Máy yếu thì dùng ảnh tĩnh |
| 3 | **Căn hộ mẫu Gaussian Splatting** (quay ở Sales Gallery → Postshot/Luma → hiển thị bằng Spark) | Ảnh 360 nhảy điểm (Momento360) | Đi lại tự do trong căn, chân thực | Khoảng 20–60 MB, chỉ tải khi khách bấm |
| 4 | **Bảng hàng trực tiếp** (Google Sheet publish CSV → web; về sau Supabase realtime + giữ chỗ) | JSON tĩnh | Sale admin cập nhật, web đổi màu căn ngay | |
| 5 | Máy tính tiến độ thanh toán, trợ lý AI (pháp lý/CSBH/Q&A) | — | Tăng chuyển đổi | Cần CSBH chính thức |

**Prototype:** thư mục `web/` (Vite + React + GSAP + Lenis). Đã có hero chạy theo cuộn, phần chọn 22 tầng/193 căn trên polygon thật, bảng hàng CSV tự tải lại, view 360 theo tầng (Pannellum), form lead và chỗ chờ cho căn hộ mẫu Gaussian Splatting. Xem `web/README.md`.

Không khuyến nghị: 3D thời gian thực toàn khu và stream từ Unreal Engine (chi phí cao, nặng trên điện thoại). Unreal Engine hợp với màn hình cảm ứng tại Sales Gallery hơn.

### Quy trình dựng tư liệu

1. **Tách khung từ phim 3D** (đoạn tiếp cận C3):
   ```bash
   ffmpeg -ss 00:00:12 -to 00:00:20 -i OPENING_v3.mp4 -vf "fps=24,scale=1920:-2" seq01/frame-%04d.png
   for f in seq01/*.png; do cwebp -q 72 "$f" -o "${f%.png}.webp"; done
   ```
   Lý tưởng nhất là xin đơn vị dựng 3D **render riêng một đường camera** (ví dụ 8–10 giây, 24 fps), kết thúc bằng một khung tĩnh chính diện tòa C3. Khung cuối này dùng làm nền cho phần chọn tầng.
2. **Vẽ polygon từng tầng** trên khung cuối (Figma/Illustrator → export SVG). Mỗi tầng một `<polygon data-level="…">`.
3. **Vẽ polygon từng căn** trên ảnh mặt bằng tầng điển hình, quy đổi tọa độ về hệ 0–100.
4. **Lập file JSON** theo schema: `levels[] → floorplateId → units[] {id, type (1PN/2PN/3PN), area, direction, view, status, planImage}`.
5. **Cắt clip nội thất** từ video Sales Gallery thành 4–5 clip theo phòng (khoảng 10–15 giây/clip, ≤ 4 MB).

---

## 6. Lộ trình gợi ý

| Giai đoạn | Nội dung | Ước lượng |
|---|---|---|
| 0. Thu thập | Mặt bằng C3, bảng hàng C3, file phim 3D gốc độ phân giải cao, nhận diện thương hiệu | phụ thuộc CĐT |
| 1. Prototype | Hero sequence + phần chọn tầng/căn với dữ liệu mẫu | 1–1,5 tuần |
| 2. Nội dung | Vị trí, tiện ích, nội thất, 360, tiến độ, pháp lý / FAQ | 1 tuần |
| 3. Bán hàng | Kết nối bảng hàng (Sheet → JSON), form lead, Zalo, tracking | 3–5 ngày |
| 4. Tối ưu | Mobile, tốc độ (LCP < 2,5 s), SEO, VI/EN | 3–5 ngày |

---

## 7. Câu hỏi cần làm rõ với CĐT / sàn

1. C3 (Tower 2.3) ghi 26 tầng / 207 căn: **mặt bằng tầng 26** ra sao? 14 căn chênh lệch nằm ở đâu (tầng 26, hay căn thương mại ở khối đế)?
2. Có file **mặt bằng chi tiết từng căn C3** (bố trí phòng, ảnh 3D căn) và hướng view chính thức từng căn không?
3. **Bảng hàng C3** nằm ở đâu? Có được hiển thị trạng thái và giá công khai trên web không?
4. Có thể xin **file phim 3D gốc**, hoặc đặt render thêm một đường camera tiến vào C3 không?
5. Tên miền, thương hiệu và kênh liên hệ chính (Zalo OA, hotline, Facebook)?

> Lưu ý: chỉ học **kỹ thuật và cấu trúc** của reposeresidence.com. Không sao chép code, hình ảnh, font hay thiết kế nhận diện của họ. Giao diện Capital Square C3 cần được thiết kế riêng theo thương hiệu dự án.
