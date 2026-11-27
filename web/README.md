# Capital Square – Tòa C3 · Prototype website

Landing page một trang, kể chuyện bằng thao tác cuộn, để bán căn hộ tòa C3 (Tower 2.3). Kỹ thuật học từ reposeresidence.com và có thêm các nâng cấp. Xem `../nghien-cuu-reposeresidence.md`.

## Chạy

```powershell
npm install
npm run dev      # http://localhost:5173
npm run build    # xuất ra dist/ (hosting tĩnh: Cloudflare Pages / Vercel)
```

## Đăng lên mạng

- Repo: https://github.com/sg55ssm/capitalsquare-c3 (công khai)
- Tên miền: https://capitalsquare.sg55ssm.com (GitHub Pages, nhánh `gh-pages`)
- Cập nhật web: `cd web && npm run deploy` (build trên máy rồi đẩy lên `gh-pages`).
- DNS (Cloudflare): bản ghi `CNAME capitalsquare → sg55ssm.github.io`, tắt proxy (DNS only).

## Cấu trúc

| Phần | File | Trạng thái |
|---|---|---|
| Màn chờ | `src/components/Preloader.tsx` | ✅ Vẽ nét tòa tháp + % tải |
| Chuỗi mở đầu chạy theo cuộn | `src/components/FlySequence.tsx` | ✅ Trên mây → xuyên mây → flycam ban ngày (`img/aerial.webp`) zoom vào dự án → "Sẵn sàng vươn cao" → phối cảnh ngày bên sông (`img/cam3day.webp`) → "Vì sao Đà Nẵng?". Vẽ trực tiếp trên canvas, không cần chuỗi hàng trăm ảnh |
| Lớp mây, bầu trời | `public/seq/*.webp` | ✅ Tự tạo bằng code: `python scripts/make_clouds.py public/seq` |
| Ghép mặt tiền C3 | `scripts/compose_c3_facade.py` | `python scripts/compose_c3_facade.py <CAM3 DAY 3200px> public/img/c3-facade.webp src/facade-floors.json preview.png` (cần numpy, opencv, pillow) |
| Khám phá căn hộ | `src/components/ResidenceExplorer.tsx`, `public/img/c3-facade.webp`, `src/facade-floors.json` | ✅ **Mặt đứng chính diện C3** dựng từ ảnh CAM3 DAY (tòa 2.4 cùng kiến trúc giai đoạn 2): giữ đúng bố cục phối cảnh (cánh trái mái chữ V, khối chính, góc bo, khối phải), nắn thẳng từng mặt về cùng lưới tầng, đúng 22 tầng ở + khối đế 4 tầng, biển tên "CAPITAL SQUARE C3", nền trời mây, không cảnh quan xung quanh. Rê chuột sáng tầng → mặt bằng tầng → chi tiết căn. Chuỗi mở đầu kết thúc bằng chính khung ảnh này |
| Dữ liệu căn | `src/polygons.json`, `src/c3-residences.json` | ✅ 22 tầng (tầng 26 chờ bản vẽ), 3 mặt bằng, 193 căn |
| Khung giao diện | `src/components/Chrome.tsx` | ✅ Logo · CÁC CHƯƠNG (menu 13 chương) · LIÊN HỆ, thanh tiến độ dọc, số chương; tự đổi màu chữ theo nền sáng/tối |
| Bước vào căn hộ | `src/components/Rooms.tsx` | ✅ Nền kem, 4 thẻ vòm (ảnh thực tế căn hộ mẫu), xem toàn màn hình |
| 9 chương tiện ích | `src/components/Chapters.tsx` | ✅ 01 Mười hai tiện ích · 02 Thư thái (cuộn ngang) · 03 Bên làn nước · 04 Trên cao · 05 Mọi thế hệ · 06 Về nhà · 07 Tiện nghi · 08 Kết nối · 09 Bản đồ. Ảnh trong `public/img/am/` |
| Kết + liên hệ | `src/components/Contact.tsx` | ✅ "Đây là chương tiếp theo của bạn." + form |
| Hệ màu | `src/index.css` | Theo web mẫu: mực `#090c10`, kem `#f0eee6`/`#f4f1e8`, xanh rêu `#303329`/`#33382d`; không dùng vàng gold. Tiêu đề Noto Serif Display hẹp (wdth 72%) |
| Bảng hàng trực tiếp | `src/data.ts` → `loadInventory()` | ✅ Đọc CSV, tự tải lại mỗi 60 giây. **Đang dùng dữ liệu mẫu** `public/inventory-sample.csv` |
| View thật theo tầng | `src/components/FloorView.tsx` | ✅ Cửa sổ nổi mở từ chi tiết căn. Pannellum; chưa có ảnh thật nên hiện flycam Momento360 |
| Căn hộ mẫu Gaussian Splatting | — | ⏳ Chưa làm, cần quay căn hộ mẫu |
| Form lead, Zalo, hotline | `src/components/Contact.tsx` | ✅ Gửi tới `VITE_LEAD_ENDPOINT`. Chưa cấu hình thì chỉ demo |

## Việc cần làm để lên thật

1. **Bảng hàng:** tạo Google Sheet với các cột `code,level,status,price` (status: `available` / `sold` / `hold`; price tính bằng triệu đồng). Vào File → Chia sẻ → Publish to web → CSV, rồi đặt link vào `VITE_INVENTORY_CSV` trong `.env`.
2. **Lead:** tạo Google Apps Script Web App ghi dữ liệu vào Sheet, rồi đặt link vào `VITE_LEAD_ENDPOINT`.
3. **Hotline/Zalo:** đặt `VITE_HOTLINE` và `VITE_ZALO`.
4. **Phối cảnh chính thức tòa C3:** khi CĐT có render C3, thay mô hình 3D minh họa (hoặc dùng render làm nền và vẽ polygon từng tầng như web mẫu). Nếu có phim 3D bay vào C3, có thể thay chuỗi canvas bằng video chạy theo cuộn: `bash scripts/make-scroll-video.sh OPENING_v3.mp4 00:00:12 00:00:20`.
5. **Ảnh 360 theo tầng:** bay flycam tại vị trí C3 ở tầng 5/10/15/20/25, xuất ảnh equirectangular JPG vào `public/pano/`, rồi điền vào `config.floorPanos`. Hướng nhìn ban đầu chỉnh ở `yawForRow()`.
6. **Ảnh:** `public/img/*.webp` được tải từ thumbnail Drive (rộng 2400px). Khi lên chính thức nên xuất lại từ file gốc chất lượng cao.
7. **Tầng 26:** khi có bản vẽ, thêm floorplate vào `c3-residences.json` và polygon vào `polygons.json`.
8. Kiểm tra lại hướng/view từng căn với CĐT (hiện chỉ ghi "dãy bắc/nam").

## Polygon căn hộ

`polygons.json` dùng tọa độ % (0–100) trên ảnh mặt bằng đã cắt (`public/c3/*.webp`, cắt từ `CS2_C3_MBDH (1).pdf`). Nếu đổi cách cắt ảnh thì phải vẽ lại polygon.
