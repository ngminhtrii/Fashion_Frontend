import {
  DEFAULT_SHIPPING_FEE,
  FREE_SHIPPING_MIN_ORDER,
} from "../utils/shipping-fee";

export interface LinkedPageSection {
  title: string;
  content?: string;
  paragraphs?: string[];
  items?: string[];
}

const freeShippingMinOrderLabel = `${FREE_SHIPPING_MIN_ORDER.toLocaleString("vi-VN")}đ`;
const defaultShippingFeeLabel = `${DEFAULT_SHIPPING_FEE.toLocaleString("vi-VN")}đ`;

export interface LinkedPageContent {
  title: string;
  subtitle: string;
  sections: LinkedPageSection[];
  lastUpdated: string;
  relatedLinks?: { to: string; label: string }[];
}

export const fashionLinkedPagesMockData: Record<string, LinkedPageContent> = {
  contact: {
    title: "Liên hệ",
    subtitle: "FashionStore luôn sẵn sàng hỗ trợ bạn mỗi ngày.",
    lastUpdated: "19/12/2026",
    sections: [
      {
        title: "Thông tin cửa hàng",
        paragraphs: [
          "Hotline: 1900 6868",
          "Email: support@fashionstore.vn",
          "Địa chỉ: 120 Nguyen Hue, Q1, TP.HCM.",
        ],
      },
      {
        title: "Thời gian hỗ trợ",
        content:
          "Thứ 2 - Chủ nhật: 08:30 - 21:30. Tin nhắn hỗ trợ được phản hồi trong giờ làm việc.",
      },
    ],
  },
  returns: {
    title: "Chính sách đổi hàng",
    subtitle:
      "Đổi size hoặc đổi sản phẩm trong 07 ngày khi hàng còn nguyên tem mác.",
    lastUpdated: "19/12/2026",
    sections: [
      {
        title: "Phạm vi áp dụng",
        paragraphs: [
          "Chính sách này áp dụng cho đơn hàng đã giao thành công trên FashionStore. Website hiện hỗ trợ đổi size hoặc đổi sang sản phẩm khác theo điều kiện bên dưới. Yêu cầu trả hàng để nhận lại tiền được hướng dẫn tại Chính sách hoàn tiền.",
        ],
      },
      {
        title: "Thời hạn đổi hàng",
        items: [
          "Khách hàng gửi yêu cầu đổi hàng trong vòng 07 ngày kể từ khi nhận hàng.",
          "Quần áo được hỗ trợ đổi size một lần nếu còn size thay thế.",
          "Nếu sản phẩm giao sai mẫu, sai size hoặc lỗi từ cửa hàng, FashionStore ưu tiên đổi hàng và chịu phí vận chuyển phát sinh.",
        ],
      },
      {
        title: "Điều kiện sản phẩm được đổi",
        items: [
          "Sản phẩm còn nguyên tem mác, chưa qua sử dụng, chưa giặt, chưa chỉnh sửa.",
          "Còn đầy đủ phụ kiện đi kèm nếu có, bao bì không bị hư hỏng nặng.",
          "Có mã đơn hàng để đối chiếu trên hệ thống.",
        ],
      },
      {
        title: "Trường hợp không áp dụng đổi hàng",
        items: [
          "Sản phẩm đã qua sử dụng, đã giặt, đã cắt sửa hoặc mất tem mác.",
          "Phụ kiện đã qua sử dụng.",
          "Sản phẩm thuộc chương trình giảm giá đặc biệt có ghi rõ không hỗ trợ đổi trên trang sản phẩm hoặc thể lệ chương trình.",
          "Yêu cầu gửi sau 07 ngày kể từ ngày nhận hàng, trừ trường hợp lỗi do FashionStore.",
        ],
      },
      {
        title: "Cách yêu cầu đổi hàng",
        items: [
          "Liên hệ hotline 1900 6868 hoặc email support@fashionstore.vn, cung cấp mã đơn hàng, lý do đổi và hình ảnh sản phẩm nếu cần.",
          "FashionStore kiểm tra điều kiện và hướng dẫn gửi hàng về địa chỉ 120 Nguyen Hue, Q1, TP.HCM.",
          "Sau khi nhận và kiểm tra hàng, cửa hàng xác nhận đổi size hoặc đổi sản phẩm. Nếu hết size hoặc hết mẫu, khách hàng có thể chọn sản phẩm khác có giá trị tương đương hoặc chuyển sang yêu cầu hoàn tiền theo chính sách hoàn tiền.",
        ],
      },
      {
        title: "Phí vận chuyển khi đổi hàng",
        items: [
          "Đổi do lỗi cửa hàng, giao sai hoặc sản phẩm lỗi: FashionStore chịu phí vận chuyển hai chiều.",
          "Đổi size hoặc đổi mẫu theo nhu cầu cá nhân: khách hàng chịu phí gửi hàng về cửa hàng; phí gửi hàng đổi lại được thông báo trước khi thực hiện.",
        ],
      },
    ],
  },
  refund: {
    title: "Chính sách hoàn tiền",
    subtitle:
      "Hoàn tiền theo trạng thái đơn hàng, phương thức thanh toán COD hoặc VNPay.",
    lastUpdated: "19/12/2026",
    sections: [
      {
        title: "Khi nào được hoàn tiền",
        items: [
          "Đơn hàng bị hủy hợp lệ và đã thanh toán.",
          "Đơn VNPay đã thanh toán nhưng không thể giao, giao thất bại và hàng hoàn về cửa hàng.",
          "Sản phẩm lỗi, giao sai hoặc không đúng mô tả mà không thể đổi hàng phù hợp.",
          "Khách hàng đủ điều kiện đổi hàng trong 07 ngày nhưng cửa hàng không còn size hoặc mẫu thay thế.",
        ],
      },
      {
        title: "Hủy đơn trước khi giao",
        items: [
          "Đơn Chờ xác nhận: khách hàng hủy ngay trên trang Quản lý đơn hàng. Đơn COD chưa thanh toán sẽ được hủy và không phát sinh hoàn tiền.",
          "Đơn VNPay chưa thanh toán hoặc thanh toán thất bại: khách hàng có thể hủy hoặc thanh toán lại.",
          "Đơn VNPay đã thanh toán ở trạng thái Chờ xác nhận: hệ thống không cho tự hủy; khách hàng liên hệ hotline hoặc email để được hỗ trợ hủy và hoàn tiền.",
          "Đơn Đã xác nhận hoặc Đang chuẩn bị: khách hàng gửi yêu cầu hủy, chờ quản trị viên duyệt. Nếu được duyệt và đơn đã thanh toán, hệ thống ghi nhận hoàn tiền.",
          "Đơn đang giao hoặc đã giao: không hủy trên website. Sau khi nhận hàng, khách hàng dùng chính sách đổi hàng hoặc liên hệ hỗ trợ nếu cần hoàn tiền.",
        ],
      },
      {
        title: "Cách hoàn tiền",
        items: [
          "Đơn VNPay: hoàn về phương thức thanh toán ban đầu sau khi cửa hàng xác nhận. Thời gian tiền về tài khoản phụ thuộc VNPay và ngân hàng.",
          "Đơn COD đã thu tiền: khách hàng cung cấp thông tin tài khoản ngân hàng để FashionStore chuyển khoản sau khi đối soát.",
          "Số tiền hoàn bằng giá trị đã thanh toán của phần hàng được chấp nhận hoàn, gồm phí vận chuyển nếu cả đơn được hủy trước khi giao hoặc lỗi thuộc về cửa hàng.",
          "Nếu chỉ hoàn một phần sản phẩm, phí vận chuyển của đơn ban đầu không hoàn lại, trừ trường hợp lỗi do FashionStore.",
        ],
      },
      {
        title: "Thời gian xử lý",
        paragraphs: [
          "FashionStore tiếp nhận yêu cầu trong giờ hỗ trợ và phản hồi kết quả dự kiến trong 03 đến 07 ngày làm việc sau khi nhận đủ mã đơn, lý do và hình ảnh liên quan. Trường hợp cần kiểm tra hàng hoàn về, thời gian được tính từ lúc cửa hàng nhận và đối soát sản phẩm.",
        ],
      },
    ],
  },
  shipping: {
    title: "Chính sách giao hàng",
    subtitle: `Giao hàng toàn quốc. Miễn phí vận chuyển khi tạm tính sản phẩm từ ${freeShippingMinOrderLabel}.`,
    lastUpdated: "19/12/2026",
    relatedLinks: [
      { to: "/returns", label: "Chính sách đổi hàng" },
      { to: "/refund-policy", label: "Chính sách hoàn tiền" },
    ],
    sections: [
      {
        title: "Phạm vi giao hàng",
        paragraphs: [
          "FashionStore giao hàng toàn quốc đến địa chỉ khách hàng đã lưu khi đặt hàng. Đơn hàng được giao theo họ tên, số điện thoại và địa chỉ gồm tỉnh/thành, quận/huyện, phường/xã và địa chỉ chi tiết.",
        ],
      },
      {
        title: "Phí vận chuyển",
        items: [
          `Tạm tính sản phẩm từ ${freeShippingMinOrderLabel}: miễn phí vận chuyển.`,
          `Tạm tính sản phẩm dưới ${freeShippingMinOrderLabel}: phí vận chuyển cố định ${defaultShippingFeeLabel}.`,
          "Phí vận chuyển được tính trên tạm tính sản phẩm trước khi trừ mã giảm giá.",
          "Phí vận chuyển hiển thị tại bước thanh toán. Khách hàng không phải trả thêm phí thu hộ ngoài số tiền đã xác nhận trên đơn.",
        ],
      },
      {
        title: "Thời gian giao hàng dự kiến",
        items: [
          "Nội thành TP.HCM và Hà Nội: 1-2 ngày làm việc sau khi đơn được xác nhận.",
          "Các tỉnh thành khác: 2-5 ngày làm việc.",
          "Thời gian có thể thay đổi vào dịp lễ, Tết hoặc khi đơn vị vận chuyển quá tải. FashionStore sẽ thông báo nếu đơn bị chậm.",
        ],
      },
      {
        title: "Theo dõi và nhận hàng",
        items: [
          "Khách hàng theo dõi trạng thái đơn tại Tài khoản > Quản lý đơn hàng.",
          "Khi nhận hàng COD, khách hàng kiểm tra sản phẩm trước khi thanh toán cho nhân viên giao hàng.",
          "Nếu giao không thành công, đơn chuyển sang trạng thái giao thất bại. Cửa hàng có thể giao lại hoặc hoàn hàng về kho tùy tình trạng đơn.",
        ],
      },
      {
        title: "Thông tin giao hàng không chính xác",
        paragraphs: [
          "Khách hàng cần nhập đúng số điện thoại và địa chỉ. Nếu không liên hệ được hoặc địa chỉ sai khiến đơn không giao được, FashionStore sẽ liên hệ để xác minh. Chi phí phát sinh do thông tin sai thuộc về khách hàng, trừ khi lỗi đến từ cửa hàng.",
        ],
      },
    ],
  },
  payment: {
    title: "Chính sách thanh toán",
    subtitle: "FashionStore hỗ trợ thanh toán COD và VNPay.",
    lastUpdated: "19/12/2026",
    sections: [
      {
        title: "Số tiền thanh toán",
        paragraphs: [
          "Số tiền cần thanh toán bằng tạm tính sản phẩm, trừ giảm giá mã khuyến mãi nếu có, cộng phí vận chuyển. Toàn bộ số tiền được hiển thị tại bước thanh toán trước khi khách hàng xác nhận đặt hàng.",
        ],
      },
      {
        title: "Thanh toán khi nhận hàng (COD)",
        items: [
          "Khách hàng thanh toán tiền mặt cho nhân viên giao hàng khi nhận sản phẩm.",
          "Đơn COD được tạo với trạng thái chưa thanh toán và chỉ ghi nhận đã thanh toán khi giao hàng thành công.",
          "Khách hàng nên kiểm tra đúng sản phẩm, size và số lượng trước khi thanh toán.",
        ],
      },
      {
        title: "Thanh toán VNPay",
        items: [
          "Khách hàng được chuyển sang cổng VNPay để thanh toán trực tuyến.",
          "Đơn VNPay chỉ được cửa hàng xác nhận sau khi cổng thanh toán báo đã thanh toán thành công.",
          "Nếu chưa thanh toán hoặc thanh toán thất bại, khách hàng có thể thanh toán lại từ trang Quản lý đơn hàng khi đơn còn đủ điều kiện.",
          "FashionStore không lưu số thẻ, mã CVV hay mật khẩu ngân hàng của khách hàng.",
        ],
      },
      {
        title: "Mã giảm giá",
        paragraphs: [
          "Mã giảm giá được áp dụng tại giỏ hàng hoặc bước thanh toán theo điều kiện của từng mã. Giá trị giảm được trừ vào tiền hàng, không làm thay đổi cách tính ngưỡng miễn phí vận chuyển.",
        ],
      },
      {
        title: "Hỗ trợ thanh toán",
        paragraphs: [
          "Nếu đã trừ tiền VNPay nhưng đơn chưa cập nhật trạng thái, khách hàng giữ biên lai giao dịch và liên hệ hotline 1900 6868 hoặc email support@fashionstore.vn để được đối soát.",
        ],
      },
    ],
  },
  faq: {
    title: "Câu hỏi thường gặp",
    subtitle: "Một số câu hỏi phổ biến khi mua sắm tại FashionStore.",
    lastUpdated: "19/12/2026",
    sections: [
      {
        title: "Làm sao theo dõi đơn hàng?",
        content:
          "Bạn vào Tài khoản > Quản lý đơn hàng để xem trạng thái đơn theo thời gian thực.",
      },
      {
        title: "Phí vận chuyển được tính như thế nào?",
        content: `Đơn có tạm tính sản phẩm từ ${freeShippingMinOrderLabel} được miễn phí vận chuyển. Đơn dưới mức này áp dụng phí cố định ${defaultShippingFeeLabel}.`,
      },
      {
        title: "Có thể đổi size sau khi nhận hàng không?",
        content:
          "Có. Bạn liên hệ hotline hoặc email trong vòng 07 ngày kể từ khi nhận hàng, sản phẩm còn nguyên tem mác. Quần áo được hỗ trợ đổi size một lần nếu còn size thay thế.",
      },
      {
        title: "Tôi muốn hủy đơn thì làm thế nào?",
        content:
          "Đơn chờ xác nhận có thể hủy trên trang đơn hàng, trừ đơn VNPay đã thanh toán. Đơn đã xác nhận hoặc đang chuẩn bị cần gửi yêu cầu hủy để cửa hàng duyệt. Đơn đang giao hoặc đã giao không hủy trên website.",
      },
      {
        title: "FashionStore nhận những hình thức thanh toán nào?",
        content:
          "Bạn có thể chọn COD khi nhận hàng hoặc thanh toán trực tuyến qua VNPay.",
      },
    ],
  },
  "size-guide": {
    title: "Hướng dẫn chọn size quần áo",
    subtitle: "Chọn đúng size để mặc đẹp và thoải mái hơn.",
    lastUpdated: "19/12/2026",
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
    subtitle:
      "FashionStore thu thập và sử dụng thông tin cá nhân để xử lý đơn hàng, giao hàng và hỗ trợ khách hàng.",
    lastUpdated: "19/12/2026",
    sections: [
      {
        title: "Mục đích thu thập thông tin",
        items: [
          "Tạo và quản lý tài khoản mua sắm.",
          "Xử lý đơn hàng, thanh toán, giao hàng và đổi trả.",
          "Chăm sóc khách hàng, tiếp nhận khiếu nại và hỗ trợ qua hotline, email hoặc trợ lý trên website.",
          "Gửi mã OTP xác thực email khi đăng ký, quên mật khẩu hoặc đặt lại mật khẩu.",
          "Cải thiện sản phẩm, gợi ý mua sắm và trải nghiệm trên website.",
        ],
      },
      {
        title: "Phạm vi thông tin thu thập",
        items: [
          "Thông tin tài khoản: họ tên, email, mật khẩu đã mã hóa, số điện thoại và ảnh đại diện nếu bạn cập nhật.",
          "Địa chỉ giao hàng: họ tên người nhận, số điện thoại, tỉnh/thành, quận/huyện, phường/xã và địa chỉ chi tiết.",
          "Thông tin giao dịch: sản phẩm đã đặt, mã giảm giá, phí vận chuyển, phương thức COD hoặc VNPay, trạng thái đơn và lịch sử thanh toán.",
          "Nội dung bạn chủ động gửi: đánh giá sản phẩm kèm ảnh nếu có, lý do hủy đơn, tin nhắn với trợ lý hỗ trợ.",
          "Dữ liệu kỹ thuật phục vụ đăng nhập: phiên đăng nhập, trình duyệt, hệ điều hành, địa chỉ IP và thời điểm hoạt động.",
        ],
      },
      {
        title: "Phạm vi sử dụng thông tin",
        paragraphs: [
          "FashionStore dùng thông tin để giao hàng, xác nhận đơn, đối soát thanh toán VNPay, xử lý hủy đơn, đổi hàng, hoàn tiền và hỗ trợ sau bán. Lịch sử đơn hàng được lưu để giải quyết các vấn đề phát sinh sau giao dịch.",
        ],
      },
      {
        title: "Chia sẻ thông tin",
        items: [
          "FashionStore không bán thông tin cá nhân của khách hàng.",
          "Thông tin giao hàng được cung cấp cho nhân viên giao hàng để giao đúng đơn.",
          "Thông tin thanh toán VNPay được xử lý trên cổng VNPay theo quy trình của cổng thanh toán.",
          "Thông tin chỉ được cung cấp thêm khi có yêu cầu hợp pháp từ cơ quan nhà nước hoặc để bảo vệ quyền lợi của khách hàng và cửa hàng theo quy định pháp luật.",
        ],
      },
      {
        title: "Thời gian lưu trữ",
        paragraphs: [
          "Thông tin tài khoản được lưu trong thời gian bạn còn sử dụng dịch vụ, cho đến khi hoàn thành mục đích thu thập hoặc khi bạn yêu cầu xóa nếu pháp luật cho phép. Dữ liệu đơn hàng và giao dịch được lưu tối thiểu 03 năm để đối soát và giải quyết khiếu nại.",
        ],
      },
      {
        title: "Quyền của khách hàng",
        items: [
          "Xem và chỉnh sửa họ tên, số điện thoại, ảnh đại diện tại trang Thông tin tài khoản.",
          "Thêm, sửa hoặc xóa địa chỉ giao hàng trong tài khoản.",
          "Đổi mật khẩu và quản lý phiên đăng nhập.",
          "Yêu cầu hỗ trợ về dữ liệu cá nhân qua hotline 1900 6868 hoặc email support@fashionstore.vn.",
        ],
      },
      {
        title: "Cam kết bảo mật",
        paragraphs: [
          "FashionStore chỉ thu thập thông tin cần thiết cho việc mua bán và chăm sóc khách hàng. Mật khẩu được lưu dưới dạng mã hóa. Thông tin thanh toán thẻ do VNPay xử lý, cửa hàng không lưu thông tin thẻ.",
        ],
      },
      {
        title: "Đơn vị thu thập và quản lý thông tin",
        paragraphs: [
          "FashionStore",
          "Địa chỉ: 120 Nguyen Hue, Q1, TP.HCM",
          "Hotline: 1900 6868",
          "Email: support@fashionstore.vn",
        ],
      },
      {
        title: "Tiếp nhận khiếu nại về bảo mật",
        paragraphs: [
          "Nếu bạn cho rằng thông tin cá nhân bị sử dụng sai mục đích, vui lòng liên hệ ngay hotline 1900 6868 hoặc email support@fashionstore.vn. FashionStore sẽ tiếp nhận và phản hồi trong giờ hỗ trợ 08:30 - 21:30 mỗi ngày.",
        ],
      },
    ],
  },
  terms: {
    title: "Điều khoản sử dụng",
    subtitle: "Quy định chung khi sử dụng website FashionStore.",
    lastUpdated: "19/12/2026",
    sections: [
      {
        title: "Phạm vi áp dụng",
        paragraphs: [
          "Khi đăng ký tài khoản, đặt hàng hoặc sử dụng các tính năng trên website, khách hàng đồng ý với điều khoản này cùng Chính sách bảo mật, Chính sách giao hàng, Chính sách đổi hàng, Chính sách hoàn tiền và Chính sách thanh toán.",
        ],
      },
      {
        title: "Tài khoản và đặt hàng",
        items: [
          "Khách hàng cung cấp thông tin chính xác khi đăng ký, nhận hàng và thanh toán.",
          "Giá bán, phí vận chuyển và số tiền thanh toán được hiển thị trước khi xác nhận đơn.",
          "FashionStore có quyền từ chối hoặc hủy đơn khi hết hàng, thông tin không hợp lệ hoặc có dấu hiệu gian lận.",
        ],
      },
      {
        title: "Quyền và trách nhiệm",
        content:
          "Người dùng có trách nhiệm bảo mật tài khoản, cung cấp thông tin chính xác khi mua hàng và tuân thủ các chính sách của cửa hàng.",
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
    lastUpdated: "19/12/2026",
    sections: [
      {
        title: "Danh mục chính",
        content:
          "Trang chủ, Sản phẩm, SET đồ, Mã giảm giá, Giỏ hàng, Tài khoản người dùng.",
      },
      {
        title: "Khu vực hỗ trợ",
        content:
          "Liên hệ, Câu hỏi thường gặp, Hướng dẫn chọn size.",
      },
      {
        title: "Chính sách",
        content:
          "Chính sách bảo mật, Chính sách giao hàng, Chính sách đổi hàng, Chính sách hoàn tiền, Chính sách thanh toán, Điều khoản sử dụng.",
      },
    ],
  },
};
