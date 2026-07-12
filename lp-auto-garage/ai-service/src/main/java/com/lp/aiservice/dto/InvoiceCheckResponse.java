package com.lp.aiservice.dto;

import java.math.BigDecimal;
import java.util.List;

/**
 * Kết quả kiểm tra hóa đơn trả về cho Node.js backend, cùng cấu trúc với
 * hàm runAiCheck() ở bản mô phỏng JavaScript để 2 bên tương thích 1-1.
 */
public class InvoiceCheckResponse {

    private boolean valid;
    private BigDecimal computedTotal;
    private BigDecimal diff;
    private List<String> issues;
    private List<String> suggestions;
    private List<String> partSuggestions;
    private BigDecimal svcTotal;
    private BigDecimal partsTotal;

    public boolean isValid() { return valid; }
    public void setValid(boolean valid) { this.valid = valid; }

    public BigDecimal getComputedTotal() { return computedTotal; }
    public void setComputedTotal(BigDecimal computedTotal) { this.computedTotal = computedTotal; }

    public BigDecimal getDiff() { return diff; }
    public void setDiff(BigDecimal diff) { this.diff = diff; }

    public List<String> getIssues() { return issues; }
    public void setIssues(List<String> issues) { this.issues = issues; }

    public List<String> getSuggestions() { return suggestions; }
    public void setSuggestions(List<String> suggestions) { this.suggestions = suggestions; }

    public List<String> getPartSuggestions() { return partSuggestions; }
    public void setPartSuggestions(List<String> partSuggestions) { this.partSuggestions = partSuggestions; }

    public BigDecimal getSvcTotal() { return svcTotal; }
    public void setSvcTotal(BigDecimal svcTotal) { this.svcTotal = svcTotal; }

    public BigDecimal getPartsTotal() { return partsTotal; }
    public void setPartsTotal(BigDecimal partsTotal) { this.partsTotal = partsTotal; }
}
