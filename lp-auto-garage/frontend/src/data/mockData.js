// Toàn bộ dữ liệu khách hàng/xe/dịch vụ/phụ tùng/phiếu sửa chữa/hóa đơn giờ lấy
// thật từ backend (xem thư mục src/api/). File này chỉ còn giữ lại:
//   1. Hàm định dạng tiền tệ dùng chung
//   2. Dữ liệu mẫu cho biểu đồ doanh thu ở Dashboard/Thống kê — vì backend
//      hiện chưa có API tổng hợp doanh thu theo ngày, nên tạm hiển thị dữ liệu minh họa.

export const money = (n) => Math.round(n || 0).toLocaleString("vi-VN") + " đ";

export const revenue7d = [
  { day: "T2", value: 25 }, { day: "T3", value: 33 }, { day: "T4", value: 21 },
  { day: "T5", value: 47 }, { day: "T6", value: 34 }, { day: "T7", value: 41 },
  { day: "CN", value: 44 },
];

export const serviceRatio = [
  { name: "Bảo dưỡng", value: 35 },
  { name: "Sửa chữa", value: 30 },
  { name: "Thay thế", value: 20 },
  { name: "Rửa xe", value: 10 },
  { name: "Khác", value: 5 },
];
