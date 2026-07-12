// Cách dùng: node scripts/hash-password.js "matkhau_cua_ban"
// In ra chuỗi bcrypt hash để cập nhật vào cột password_hash trong bảng users.

const bcrypt = require("bcrypt");

const plain = process.argv[2];
if (!plain) {
  console.log('Cách dùng: node scripts/hash-password.js "mat_khau_cua_ban"');
  process.exit(1);
}

bcrypt.hash(plain, 10).then((hash) => {
  console.log("Bcrypt hash:");
  console.log(hash);
  console.log("\nDùng câu lệnh SQL sau để cập nhật cho user admin:");
  console.log(`UPDATE dbo.users SET password_hash = '${hash}' WHERE username = 'admin';`);
});
