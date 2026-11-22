# PHẠM VI THỰC HIỆN CỦA ĐỀ TÀI

- **Đề tài:** Xây dựng Website cửa hàng thời trang nam (FashionStore)
- **Sinh viên:** Nguyễn Minh Trí — MSSV `21110858`
- **Giảng viên hướng dẫn:** ThS. Nguyễn Minh Đạo

---

## 1. Mục tiêu đề tài

Xây dựng website thương mại điện tử phục vụ hoạt động kinh doanh của một cửa hàng thời trang nam. Hệ thống hỗ trợ khách hàng mua sắm trực tuyến, đồng thời hỗ trợ cửa hàng quản lý sản phẩm, tồn kho, đơn hàng, thanh toán và giao hàng.

Phạm vi đề tài tập trung vào mô hình một cửa hàng, với ba nhóm người dùng chính gồm Khách hàng (Customer), Quản trị viên (Admin) và Nhân viên giao hàng (Shipper).

## 2. Phạm vi phân tích nghiệp vụ

### 2.1. Đối tượng và bài toán phân tích

Đề tài tập trung phân tích hoạt động bán hàng trực tuyến của cửa hàng thời trang nam, đặc biệt là các nghiệp vụ quản lý sản phẩm có nhiều biến thể, xử lý đơn hàng và quản lý giao hàng.

Các vấn đề nghiệp vụ chính gồm:

- Quản lý tồn kho theo từng biến thể màu sắc và kích thước.
- Xử lý quy trình mua hàng từ lúc đặt hàng đến khi hoàn tất.
- Kiểm soát trạng thái thanh toán và đơn hàng.
- Phân công nhân viên giao hàng và theo dõi quá trình giao hàng.
- Xử lý hủy đơn, hoàn kho và ghi nhận thông tin hoàn tiền.

### 2.2. Các tác nhân

| Tác nhân | Vai trò |
| --- | --- |
| Customer | Mua sắm, đặt hàng, thanh toán và theo dõi đơn hàng. |
| Admin | Quản lý sản phẩm, tồn kho, khuyến mãi, đơn hàng và phân công giao hàng. |
| Shipper | Tiếp nhận đơn được phân công và cập nhật trạng thái giao hàng. |
| VNPay | Hỗ trợ thực hiện và xác nhận kết quả thanh toán trực tuyến. |

### 2.3. Quy trình nghiệp vụ chính

1. Khách hàng đăng ký, đăng nhập và xem sản phẩm.
2. Khách hàng lựa chọn biến thể, thêm sản phẩm vào giỏ hàng và đặt hàng.
3. Hệ thống kiểm tra tồn kho, áp dụng mã giảm giá và xử lý thanh toán COD hoặc VNPay.
4. Admin xác nhận đơn hàng và phân công Shipper.
5. Shipper cập nhật trạng thái giao hàng, khách hàng theo dõi tiến trình đơn.
6. Hệ thống xử lý hủy đơn theo quy tắc, bao gồm hoàn kho, hoàn lượt sử dụng mã giảm giá và ghi nhận hoàn tiền nếu có.

## 3. Phạm vi đặc tả yêu cầu

### 3.1. Yêu cầu chức năng

Đề tài đặc tả năm nhóm chức năng chính:

| Nhóm | Nội dung |
| --- | --- |
| Quản lý tài khoản | Đăng ký, xác minh, đăng nhập, đăng xuất và phân quyền người dùng. |
| Quản lý sản phẩm và tồn kho | Quản lý danh mục, sản phẩm, biến thể và số lượng tồn kho. |
| Giỏ hàng và đặt hàng | Quản lý giỏ hàng, áp dụng mã giảm giá, đặt hàng và thanh toán. |
| Đơn hàng và giao hàng | Quản lý vòng đời đơn hàng, phân công Shipper và theo dõi giao hàng. |
| Hủy đơn và hoàn trả | Xử lý yêu cầu hủy, hoàn kho, hoàn lượt mã giảm giá và ghi nhận hoàn tiền. |

Các chức năng bổ trợ: so sánh sản phẩm, sản phẩm đã xem gần đây, thông báo khi có hàng trở lại, cùng đánh giá sản phẩm, yêu thích, blog, bộ sản phẩm và tích hợp Gemini AI cho gợi ý sản phẩm.

### 3.2. Yêu cầu phi chức năng

- Phân quyền truy cập theo vai trò người dùng.
- Đảm bảo tính toàn vẹn dữ liệu tồn kho khi có nhiều yêu cầu đặt hàng đồng thời.
- Kiểm tra dữ liệu đầu vào và bảo vệ thông tin xác thực.
- Đảm bảo các trạng thái đơn hàng và thanh toán được cập nhật đúng quy tắc.
- Có kiểm thử cho các nghiệp vụ quan trọng của hệ thống.

## 4. Phạm vi thiết kế – giải pháp

### 4.1. Giải pháp tổng thể

Thiết kế hệ thống website theo mô hình Client – Server, trong đó giao diện người dùng giao tiếp với máy chủ thông qua REST API và dữ liệu được lưu trữ trong PostgreSQL.

### 4.2. Các nội dung thiết kế

- Thiết kế kiến trúc tổng thể của hệ thống.
- Thiết kế cơ sở dữ liệu cho tài khoản, sản phẩm, biến thể, tồn kho, giỏ hàng, đơn hàng, thanh toán và mã giảm giá.
- Thiết kế quy trình xử lý đặt hàng, thanh toán, phân công giao hàng và hủy đơn.
- Thiết kế giao diện cho Customer, Admin và Shipper.
- Thiết kế cơ chế xác thực và phân quyền người dùng.

## 5. Giới hạn đề tài

- Hệ thống phục vụ một cửa hàng thời trang nam, không triển khai mô hình sàn thương mại điện tử nhiều người bán.
- Chức năng giao hàng được quản lý nội bộ, không tích hợp API của các đơn vị vận chuyển bên thứ ba.
- Hệ thống hỗ trợ hai hình thức thanh toán COD và VNPay.
- Đối với đơn VNPay đã thanh toán nhưng bị hủy, hệ thống chỉ ghi nhận thông tin hoàn tiền, không tự động thực hiện giao dịch hoàn tiền qua API VNPay.
- Không triển khai ứng dụng di động riêng.
