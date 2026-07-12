# L&P AI Invoice Check Service (Java + Spring Boot)

Service Java độc lập, chuyên trách kiểm tra hóa đơn bằng luật nghiệp vụ (mô phỏng AI):
- Đối chiếu tổng tiền hóa đơn với chi tiết dịch vụ/phụ tùng
- Gợi ý bảo dưỡng dựa trên số km đã đi của xe

Node.js backend gọi sang service này qua HTTP khi người dùng bấm "Kiểm tra AI"
trên trang Hóa đơn (`AI_SERVICE_URL` trong file `.env` của backend).

## Yêu cầu

- Java 17+
- Maven 3.9+ (hoặc dùng `./mvnw` nếu bạn thêm Maven Wrapper)

## Chạy service

```bash
cd ai-service
mvn spring-boot:run
```

Service chạy tại `http://localhost:8080`. Kiểm tra nhanh:

```bash
curl http://localhost:8080/api/ai/health
# -> ok
```

## API

### POST /api/ai/check-invoice

**Request body** (Node.js backend tự gửi, đúng định dạng dưới đây):

```json
{
  "services": [{ "name": "Thay nhớt", "qty": 1, "price": 300000 }],
  "parts": [{ "name": "Lọc nhớt", "qty": 1, "price": 80000 }],
  "discount": 50000,
  "declaredTotal": 1080000,
  "vehicle": { "mileage": 61500, "brand": "Honda", "model": "Civic" }
}
```

**Response:**

```json
{
  "valid": true,
  "computedTotal": 1080000,
  "diff": 0,
  "issues": [],
  "suggestions": ["Kiểm tra hệ thống treo (xe đã đi trên 40.000 km)."],
  "partSuggestions": ["Kiểm tra & thay má phanh trước nếu đã mòn."],
  "svcTotal": 1000000,
  "partsTotal": 130000
}
```

## Test nhanh bằng curl

```bash
curl -X POST http://localhost:8080/api/ai/check-invoice \
  -H "Content-Type: application/json" \
  -d '{
        "services": [{"name":"Thay nhớt","qty":1,"price":300000}],
        "parts": [{"name":"Lọc nhớt","qty":1,"price":80000}],
        "discount": 0,
        "declaredTotal": 380000,
        "vehicle": {"mileage": 65000}
      }'
```

## Kiến trúc thư mục

```
ai-service/
├── pom.xml
└── src/main/
    ├── java/com/lp/aiservice/
    │   ├── AiServiceApplication.java     ← điểm khởi chạy Spring Boot
    │   ├── controller/
    │   │   └── InvoiceCheckController.java
    │   ├── service/
    │   │   └── InvoiceCheckService.java   ← toàn bộ logic kiểm tra (port từ JS)
    │   └── dto/
    │       ├── InvoiceCheckRequest.java
    │       └── InvoiceCheckResponse.java
    └── resources/
        └── application.properties
```

## Ghi chú

Logic hiện tại là **luật nghiệp vụ** (rule-based), không dùng mô hình học máy —
đúng bằng với bản mô phỏng JavaScript trong `frontend/src/data/mockData.js` (hàm `runAiCheck`),
để đảm bảo kết quả nhất quán dù bạn test ở frontend hay qua backend thật.
Nếu sau này muốn nâng cấp thành mô hình AI/ML thật, chỉ cần thay nội dung
`InvoiceCheckService.check()` mà không cần đổi controller hay DTO.
