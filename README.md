# Gym Tracker

App cá nhân (PWA) để theo dõi tập gym, chỉ số cơ thể, giấc ngủ và ăn uống, kèm chấm điểm và gợi ý tối ưu.
Chạy offline. Toàn bộ dữ liệu lưu trên điện thoại (IndexedDB), không gửi đi đâu.

## Tính năng
- **Tập**: lịch tập theo ngày trong tuần, mỗi bài có ảnh minh họa (chạm ảnh để xem tư thế kết thúc) và nhóm cơ chính/phụ.
  Ghi kg, rep cho từng set rồi tick. Tự điền số liệu lần trước, gợi ý tăng tạ (double progression).
- **Cơ thể**: cân nặng, số đo thước dây, % mỡ ước tính (US Navy), BMI, FFMI, ảnh body và so sánh ảnh.
- **Ngủ & Ăn**: giờ ngủ, giờ dậy, chất lượng ngủ; protein, số bữa, nước, ghi chú bữa ăn (tham khảo).
- **Đánh giá**: điểm tổng 0–100 gồm 6 mục: đều đặn, tiến bộ sức mạnh, khối lượng set/nhóm cơ, giấc ngủ, xu hướng cân nặng, ăn uống.
  Kèm biểu đồ và khuyến nghị bằng lời. Toàn bộ chạy offline theo quy tắc.
- **Cài đặt**: hồ sơ, mục tiêu, lịch tuần, sửa giáo án, sao lưu và khôi phục file JSON.

## Chạy thử trên máy
```
node tools/serve.mjs
```
Mở http://localhost:5179

## Cài lên iPhone
1. Đưa thư mục này lên GitHub và bật GitHub Pages (Settings → Pages → Deploy from branch → `main` / root).
2. Mở link `https://<user>.github.io/<repo>/` bằng **Safari**.
3. Bấm nút Chia sẻ → **Thêm vào MH chính**. Từ đó mở app từ icon trên màn hình chính.
4. Vào Cài đặt → **Tải ảnh bài tập để dùng offline** (làm một lần khi có mạng).
5. **Sao lưu mỗi tuần** (Cài đặt → Sao lưu → Lưu vào Tệp/iCloud Drive). iPhone có thể xóa dữ liệu web nếu lâu không mở app.

## Cập nhật code
Mỗi lần sửa code, tăng `VERSION` trong `sw.js` để điện thoại tải bản mới (mở app 2 lần để bản mới có hiệu lực).

## Cấu trúc
- `js/app.js`: giao diện và các màn hình
- `js/analysis.js`: chấm điểm và khuyến nghị
- `js/charts.js`: biểu đồ SVG
- `js/db.js`: lưu trữ IndexedDB
- `js/defaults.js`: hồ sơ, mục tiêu và giáo án mặc định
- `js/exercises.js`: danh sách bài tập (sinh bởi `tools/build-exercises.mjs`)
- `img/ex/`: ảnh bài tập
- `sw.js`: service worker cho chế độ offline

## Nguồn ảnh
Ảnh và dữ liệu nhóm cơ lấy từ [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (public domain / Unlicense).
