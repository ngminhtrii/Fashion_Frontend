import { FREE_SHIPPING_MIN_ORDER } from "../utils/shipping-fee";

export interface LinkedPageSection {
  title: string;
  content: string;
}

const freeShippingMinOrderLabel = `${FREE_SHIPPING_MIN_ORDER.toLocaleString("vi-VN")}đ`;

export interface LinkedPageContent {
  title: string;
  subtitle: string;
  sections: LinkedPageSection[];
  lastUpdated: string;
}

export const fashionLinkedPagesMockData: Record<string, LinkedPageContent> = {
  contact: {
    title: "Liên hệ",
    subtitle: "FashionStore luôn sẵn sàng hỗ trợ bạn mỗi ngày.",
    lastUpdated: "14/04/2026",
    sections: [
      {
        title: "Thông tin cửa hàng",
        content:
          "Hotline: 1900 6868 | Email: support@fashionstore.vn | Địa chỉ: 120 Nguyen Hue, Q1, TP.HCM.",
      },
      {
        title: "Thời gian hỗ trợ",
        content:
          "Thứ 2 - Chủ nhật: 08:30 - 21:30. Tin nhắn fanpage được phản hồi trong vòng 30 phút.",
      },
    ],
  },
  returns: {
    title: "Chính sách đổi trả",
    subtitle: "Đổi trả nhanh gọn cho sản phẩm thời trang và phụ kiện.",
    lastUpdated: "14/04/2026",
    sections: [
      {
        title: "Thời hạn đổi trả",
        content:
          "Hỗ trợ đổi size/mẫu trong 07 ngày kể từ khi nhận hàng đối với sản phẩm còn nguyên tem mác.",
      },
      {
        title: "Điều kiện áp dụng",
        content:
          "Không áp dụng đổi trả cho phụ kiện đã qua sử dụng hoặc sản phẩm trong chương trình giảm giá đặc biệt.",
      },
    ],
  },
  shipping: {
    title: "Thông tin vận chuyển",
    subtitle: "Giao nhanh toàn quốc cho quần áo và trang sức.",
    lastUpdated: "14/04/2026",
    sections: [
      {
        title: "Khu vực giao hàng",
        content:
          "Nội thành HCM/HN: 1-2 ngày. Các tỉnh thành khác: 2-5 ngày làm việc.",
      },
      {
        title: "Phí vận chuyển",
        content:
          `Miễn phí cho đơn từ ${freeShippingMinOrderLabel}. Đơn dưới mức này áp dụng phí theo khu vực giao nhận.`,
      },
    ],
  },
  faq: {
    title: "Câu hỏi thường gặp",
    subtitle: "Một số câu hỏi phổ biến khi mua sắm tại FashionStore.",
    lastUpdated: "14/04/2026",
    sections: [
      {
        title: "Làm sao theo dõi đơn hàng?",
        content:
          "Bạn vào mục Tai khoan > Quan ly don hang để xem trạng thái đơn theo thời gian thực.",
      },
      {
        title: "Có thể đổi size sau khi đặt không?",
        content:
          "Co. Vui lòng liên hệ hotline trong vòng 12 giờ sau khi đặt để được hỗ trợ đổi size trước khi đóng gói.",
      },
    ],
  },
  "size-guide": {
    title: "Hướng dẫn chọn size quần áo",
    subtitle: "Chọn đúng size để mặc đẹp và thoải mái hơn.",
    lastUpdated: "14/04/2026",
    sections: [
      {
        title: "Cách đo cơ bản",
        content:
          "Số đo cần có: vòng ngực, eo, mông và chiều dài áo/quần. Đo sát cơ thể, không kéo quá chặt.",
      },
      {
        title: "Mẹo chọn nhanh",
        content:
          "Nếu bạn nằm giữa 2 size, ưu tiên size lớn hơn với form ôm và size nhỏ hơn với form rộng.",
      },
    ],
  },
  "privacy-policy": {
    title: "Chính sách bảo mật",
    subtitle: "Cam kết bảo vệ thông tin cá nhân của khách hàng.",
    lastUpdated: "14/04/2026",
    sections: [
      {
        title: "Dữ liệu thu thập",
        content:
          "Chúng tôi chỉ thu thập thông tin cần thiết cho việc xử lý đơn hàng và chăm sóc khách hàng.",
      },
      {
        title: "Bảo mật thông tin",
        content:
          "Dữ liệu được lưu trữ bảo mật và không chia sẻ cho bên thứ ba khi chưa có sự đồng ý của khách hàng.",
      },
    ],
  },
  terms: {
    title: "Điều khoản sử dụng",
    subtitle: "Quy định chung khi sử dụng website FashionStore.",
    lastUpdated: "14/04/2026",
    sections: [
      {
        title: "Quyền và trách nhiệm",
        content:
          "Người dùng có trách nhiệm cung cấp thông tin chính xác khi mua hàng và tuân thủ các chính sách của cửa hàng.",
      },
      {
        title: "Giới hạn trách nhiệm",
        content:
          "FashionStore không chịu trách nhiệm với các gián đoạn do sự cố hạ tầng ngoài khả năng kiểm soát.",
      },
    ],
  },
  sitemap: {
    title: "Sơ đồ trang",
    subtitle: "Các khu vực chính trên website FashionStore.",
    lastUpdated: "14/04/2026",
    sections: [
      {
        title: "Danh mục chính",
        content:
          "Trang chu, San pham, Ma giam gia, Gio hang, Tai khoan nguoi dung.",
      },
      {
        title: "Khu vực hỗ trợ",
        content:
          "Lien he, Chinh sach doi tra, Thong tin van chuyen, FAQ, Huong dan chon size.",
      },
    ],
  },
};
