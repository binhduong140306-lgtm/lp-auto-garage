package com.lp.aiservice.service;

import com.lp.aiservice.dto.InvoiceCheckRequest;
import com.lp.aiservice.dto.InvoiceCheckResponse;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.text.NumberFormat;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

@Service
public class InvoiceCheckService {

    private static final NumberFormat VND = NumberFormat.getInstance(new Locale("vi", "VN"));

    public InvoiceCheckResponse check(InvoiceCheckRequest req) {
        BigDecimal svcTotal = sumLineItems(req.getServices());
        BigDecimal partsTotal = sumLineItems(req.getParts());
        BigDecimal discount = req.getDiscount() == null ? BigDecimal.ZERO : req.getDiscount();
        BigDecimal declaredTotal = req.getDeclaredTotal() == null ? BigDecimal.ZERO : req.getDeclaredTotal();

        BigDecimal computedTotal = svcTotal.add(partsTotal).subtract(discount);
        BigDecimal diff = declaredTotal.subtract(computedTotal);
        boolean valid = diff.abs().compareTo(BigDecimal.ONE) < 0;

        List<String> issues = new ArrayList<>();
        if (!valid) {
            issues.add(String.format(
                    "Tổng tiền trên hóa đơn (%s) lệch %s so với tổng tính lại (%s).",
                    money(declaredTotal), money(diff.abs()), money(computedTotal)
            ));
        }
        if (discount.compareTo(svcTotal.add(partsTotal)) > 0) {
            issues.add("Mức giảm giá lớn hơn tổng tiền dịch vụ + phụ tùng.");
        }

        List<String> suggestions = new ArrayList<>();
        List<String> partSuggestions = new ArrayList<>();
        Integer mileage = req.getVehicle() != null ? req.getVehicle().getMileage() : null;
        int km = mileage == null ? 0 : mileage;

        boolean hasOilChange = req.getServices() != null && req.getServices().stream()
                .anyMatch(s -> s.getName() != null && s.getName().contains("nhớt"));

        if (km > 40000) suggestions.add("Kiểm tra hệ thống treo (xe đã đi trên 40.000 km).");
        if (km > 60000) suggestions.add("Cân chỉnh thước lái.");
        if (km > 20000) suggestions.add("Kiểm tra áp suất lốp định kỳ.");
        if (!hasOilChange) suggestions.add("Nên bổ sung dịch vụ thay nhớt định kỳ nếu chưa thực hiện trong 5.000 km gần nhất.");

        if (km > 45000) partSuggestions.add("Kiểm tra & thay má phanh trước nếu đã mòn.");
        if (km > 30000) partSuggestions.add("Lọc gió động cơ nên được kiểm tra/thay mới.");

        InvoiceCheckResponse res = new InvoiceCheckResponse();
        res.setValid(valid);
        res.setComputedTotal(computedTotal);
        res.setDiff(diff);
        res.setIssues(issues);
        res.setSuggestions(suggestions);
        res.setPartSuggestions(partSuggestions);
        res.setSvcTotal(svcTotal);
        res.setPartsTotal(partsTotal);
        return res;
    }

    private BigDecimal sumLineItems(List<InvoiceCheckRequest.LineItem> items) {
        if (items == null) return BigDecimal.ZERO;
        return items.stream()
                .map(i -> i.getPrice().multiply(BigDecimal.valueOf(i.getQty())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private String money(BigDecimal amount) {
        return VND.format(amount) + " đ";
    }
}
