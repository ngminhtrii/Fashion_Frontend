# BẢN CAM KẾT SẢN PHẨM CUỐI CÙNG VÀ BỘ METRIC ĐÁNH GIÁ (BƯỚC 3)

> ⚠️ **CẢNH BÁO ĐIỂM CHẶN G1**: Bắt buộc hoàn thành trước mốc 50% thời gian thực hiện đồ án (Tuần 7 đến 10).
> Đồ án thiếu văn bản này hoặc không được Bộ môn duyệt sẽ bị **ĐÌNH CHỈ BẢO VỆ (Đánh giá Không Đạt)**.

## 1. Thông tin chung

- Tên đề tài: Website cửa hàng thời trang nam
- Giảng viên hướng dẫn: Nguyễn Minh Đạo
- Nhóm sinh viên thực hiện:
  1. Nguyễn Minh Trí - MSSV: 21110858 - Đóng góp: 100%

## 2. Danh sách chức năng cốt lõi cam kết hoàn thành

- [ ] Chức năng 1: Mua hàng & thanh toán trực tuyến (Khách hàng) — Khách duyệt danh mục/biến thể (màu sắc–kích thước), thêm giỏ hàng, áp mã giảm giá, đặt hàng bằng COD hoặc VNPay. Hệ thống kiểm tra tồn kho theo biến thể trong transaction, trừ kho khi tạo đơn hợp lệ, đồng bộ trạng thái thanh toán sau callback VNPay.
**Đầu ra:** Đơn hàng được tạo thành công; khách nhận xác nhận trạng thái thanh toán; tồn kho phản ánh đúng số lượng đã bán.

- [ ] Chức năng 2: Quản lý vòng đời đơn hàng đa vai trò (Admin – Shipper – Khách) — Admin xác nhận/phân công shipper; Shipper cập nhật trạng thái giao hàng (đang giao, giao thành công, giao thất bại/hoàn); Khách theo dõi timeline đơn trên hệ thống. **Đầu ra:** Luồng trạng thái đơn nhất quán giữa 3 vai trò; lịch sử trạng thái truy vết được; không cập nhật trái quy tắc chuyển trạng thái.

- [ ] Chức năng 3: Quản trị catalog & tồn kho biến thể — Admin CRUD sản phẩm, biến thể (màu sắc/kích thước/giá/giảm giá), thương hiệu, danh mục, mã giảm giá; theo dõi tồn theo từng kích thước–màu sắc; dashboard doanh thu/đơn hàng.
**Đầu ra:** Catalog vận hành được trên môi trường staging; tồn kho cập nhật realtime theo đơn; báo cáo dashboard phản ánh đúng số liệu nghiệp vụ.

- [ ] Chức năng 4: Hủy đơn, duyệt hủy, hoàn kho và ghi nhận hoàn tiền — Khách hủy ngay đơn chờ xác nhận (trừ VNPay đã thanh toán). Với đơn đã xác nhận/đang chuẩn bị hàng, khách gửi yêu cầu hủy; Admin duyệt hoặc từ chối theo quy tắc chuyển trạng thái. Khi hủy thành công, hệ thống hoàn tồn kho theo từng biến thể–kích thước, trả lượt mã giảm giá trong transaction. Với đơn VNPay đã thanh toán, hệ thống không tự gọi API hoàn tiền cổng thanh toán mà ghi nhận trạng thái thanh toán là hoàn tiền kèm lịch sử; việc chuyển tiền thật về khách thực hiện ngoài hệ thống qua tài khoản VNPay / chuyển khoản, có thể đối soát bằng nhật ký trên hệ thống.
**Đầu ra:** Đơn hủy đúng quy tắc; tồn kho và mã giảm giá được hoàn đúng; đơn đã thanh toán được đánh dấu hoàn tiền nội bộ; Admin/Khách truy vết được yêu cầu hủy và kết quả duyệt.

- [ ] Chức năng 5: Xác thực tài khoản & phân quyền — Đăng ký/đăng nhập, xác minh OTP, quên mật khẩu; phân quyền Customer / Admin / Shipper; bảo vệ API bằng JWT + middleware role.
**Đầu ra:** Đảm bảo đúng vai trò truy cập đúng chức năng; tài khoản chưa xác minh sẽ bị chặn đăng nhập theo quy tắc hệ thống.

## 3. Danh mục tối thiểu 5 KPI nghiệp vụ định lượng (Bắt buộc cho Mức 5 TC1)

> Quy ước đo thời gian: Chỉ tính thời gian thao tác trực tiếp trên giao diện hệ thống. Không tính thời gian ngoài hệ thống (đóng gói, giao hàng thật, chuyển khoản/hoàn tiền tay, chờ OTP, sự cố mạng).

1. KPI 1: Với ≥ 10 người UAT (kịch bản COD hoặc tạo đơn trước khi sang cổng VNPay), ≥ 80% hoàn thành luồng chức năng mua sản phẩm trong ≤ 5 phút.

2. KPI 2: Trong kịch bản ≥ 20 yêu cầu đặt cùng biến thể vượt quá tồn, hệ thống ngăn 100% phát sinh tồn kho âm và không tạo đơn vượt quá số lượng thực tế (đo bằng script concurrent + truy vấn DB sau test).

3. KPI 3: Thời gian thao tác thuần trên hệ thống để hoàn tất chuỗi *Admin xác nhận đơn → Admin phân công shipper → Shipper cập nhật sang trạng thái đang giao* đạt trung bình ≤ 5 phút/đơn (đo stopwatch trên ≥ 15 đơn thử).

4. KPI 4: Trên ≥ 20 kịch bản thử (hủy đơn chờ xác nhận, duyệt/từ chối yêu cầu hủy, đơn COD và đơn VNPay đã thanh toán): 100% đơn hủy hợp lệ hoàn đúng tồn theo biến thể–kích thước; 0 trường hợp tồn kho âm/lệch sau hủy; 100% đơn VNPay đã thanh toán khi được duyệt hủy đều được ghi nhận trạng thái hoàn tiền trên hệ thống. Không tính: thời gian chuyển tiền thật về khách qua VNPay/chuyển khoản (quy trình ngoài hệ thống).

5. KPI 5: Tỷ lệ hoàn thành đầy đủ các tác vụ UAT cốt lõi (đặt hàng, theo dõi đơn, quản trị đơn, cập nhật giao hàng, hủy/duyệt hủy) đạt ≥ 90%; điểm SUS ≥ 80 trên mẫu ≥ 10 người dùng thử nghiệm.

## 4. Bảng metric kỹ thuật điều chỉnh (Theo thỏa thuận với GVHD)

| Tiêu chí kỹ thuật | Chuẩn mặc định của Rubric | Chuẩn cam kết điều chỉnh | Ghi chú lý do điều chỉnh |
|---|---|---|---|
| Độ phủ kiểm thử (TC2.5) | >= 70% dòng lệnh | >= 70% dòng lệnh cốt lõi | |
| Triển khai CI/CD (TC2.6) | 6 chặng pipeline | 5 chặng (Build, Lint, Test, Scan, Deploy) | Phù hợp hạ tầng VPS Staging |
| Thời gian phản hồi trang | < 2.0s | < 2.0s | Frontend là SPA (Vite/React), không SSR; tối ưu bundle/lazy-load theo chuẩn rubric |

## 5. Xác nhận và Cam kết

- Đại diện sinh viên ký tên: .......................... (Ngày: ..../..../202...)
- Giảng viên hướng dẫn xác nhận: ...................... (Ngày: ..../..../202...)
- Kết luận rà soát của Bộ môn: ĐẠT ☐ / KHÔNG ĐẠT ☐
