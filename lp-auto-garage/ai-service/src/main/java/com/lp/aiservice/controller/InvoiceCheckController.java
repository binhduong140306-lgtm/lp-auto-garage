package com.lp.aiservice.controller;

import com.lp.aiservice.dto.InvoiceCheckRequest;
import com.lp.aiservice.dto.InvoiceCheckResponse;
import com.lp.aiservice.service.InvoiceCheckService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ai")
public class InvoiceCheckController {

    private final InvoiceCheckService invoiceCheckService;

    public InvoiceCheckController(InvoiceCheckService invoiceCheckService) {
        this.invoiceCheckService = invoiceCheckService;
    }

    /**
     * POST /api/ai/check-invoice
     * Được gọi bởi backend Node.js (POST /api/invoices/:orderId/ai-check).
     */
    @PostMapping("/check-invoice")
    public InvoiceCheckResponse checkInvoice(@RequestBody InvoiceCheckRequest request) {
        return invoiceCheckService.check(request);
    }

    @GetMapping("/health")
    public String health() {
        return "ok";
    }
}
