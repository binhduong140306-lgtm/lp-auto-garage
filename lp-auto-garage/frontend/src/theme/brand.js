// Bảng màu đen - xám - trắng (monochrome), có 2 biến thể: tối (mặc định) và sáng.
// Toàn bộ component nhận theme qua props thay vì hard-code màu, để đổi sáng/tối tức thì.

export const BRAND = {
  name: "L&P",
  full: "L&P Auto Garage",
  tagline: "Chăm xe như xe nhà",
};

export const SPLINE_HERO = "https://my.spline.design/natgeocarousel-knT4bnxwKrqYPfAMVmv399gi-VIQ/";
export const SPLINE_SHOWCASE = "https://my.spline.design/natgeocarousel-bS1eLSfvIvl8ht4pQiSbCqoT-lB6/";

// Màu dùng cho biểu đồ - bảng màu tươi, dễ phân biệt (riêng phần biểu đồ % thoát khỏi
// tông đen-xám-trắng của giao diện chung để số liệu dễ đọc và bắt mắt hơn)
export const CHART_COLORS = ["#8b5cf6", "#06b6d4", "#f59e0b", "#ec4899", "#10b981", "#6366f1"];

// Màu trạng thái (giữ lại để dễ đọc trạng thái phiếu sửa chữa) - trung tính, không thuộc "brand"
export const STATUS_COLORS = {
  "Đang sửa": "#d97706",
  "Chờ kiểm tra": "#0284c7",
  "Hoàn thành": "#16a34a",
};

const dark = {
  mode: "dark",
  bg: "#0a0a0a",
  card: "#141414",
  cardBorder: "#262626",
  navBg: "#0d0d0d",
  navBorder: "#212121",
  inputBg: "rgba(255,255,255,0.04)",
  inputBorder: "#2a2a2a",
  text: "#ffffff",
  textDim: "rgba(255,255,255,0.65)",
  textMute: "rgba(255,255,255,0.38)",
  hoverBg: "rgba(255,255,255,0.06)",
  activeBg: "#f5f5f5",
  activeText: "#0a0a0a",
  accentBg: "#ffffff",
  accentText: "#0a0a0a",
  secondaryBg: "#1f1f1f",
  secondaryText: "#e5e5e5",
  secondaryBorder: "#2e2e2e",
  scrollThumb: "#525252",
  rowBorder: "#1f1f1f",
  shadow: "0 12px 30px -14px rgba(0,0,0,0.6)",
};

const light = {
  mode: "light",
  bg: "#f4f4f5",
  card: "#ffffff",
  cardBorder: "#e4e4e7",
  navBg: "#ffffff",
  navBorder: "#e4e4e7",
  inputBg: "#f4f4f5",
  inputBorder: "#e0e0e0",
  text: "#0a0a0a",
  textDim: "rgba(0,0,0,0.65)",
  textMute: "rgba(0,0,0,0.42)",
  hoverBg: "rgba(0,0,0,0.045)",
  activeBg: "#0a0a0a",
  activeText: "#ffffff",
  accentBg: "#0a0a0a",
  accentText: "#ffffff",
  secondaryBg: "#f0f0f0",
  secondaryText: "#1a1a1a",
  secondaryBorder: "#e0e0e0",
  scrollThumb: "#a3a3a3",
  rowBorder: "#eeeeee",
  shadow: "0 12px 30px -16px rgba(0,0,0,0.15)",
};

export function getTheme(isDark) {
  return isDark ? dark : light;
}
