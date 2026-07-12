package com.lp.aiservice.dto;

import java.math.BigDecimal;
import java.util.List;

/**
 * Dữ liệu hóa đơn gửi từ Node.js backend sang để kiểm tra bằng AI/luật nghiệp vụ.
 */
public class InvoiceCheckRequest {

    private List<LineItem> services;
    private List<LineItem> parts;
    private BigDecimal discount;
    private BigDecimal declaredTotal;
    private VehicleInfo vehicle;

    public List<LineItem> getServices() { return services; }
    public void setServices(List<LineItem> services) { this.services = services; }

    public List<LineItem> getParts() { return parts; }
    public void setParts(List<LineItem> parts) { this.parts = parts; }

    public BigDecimal getDiscount() { return discount; }
    public void setDiscount(BigDecimal discount) { this.discount = discount; }

    public BigDecimal getDeclaredTotal() { return declaredTotal; }
    public void setDeclaredTotal(BigDecimal declaredTotal) { this.declaredTotal = declaredTotal; }

    public VehicleInfo getVehicle() { return vehicle; }
    public void setVehicle(VehicleInfo vehicle) { this.vehicle = vehicle; }

    public static class LineItem {
        private String name;
        private int qty;
        private BigDecimal price;

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }

        public int getQty() { return qty; }
        public void setQty(int qty) { this.qty = qty; }

        public BigDecimal getPrice() { return price; }
        public void setPrice(BigDecimal price) { this.price = price; }
    }

    public static class VehicleInfo {
        private Integer mileage;
        private String brand;
        private String model;

        public Integer getMileage() { return mileage; }
        public void setMileage(Integer mileage) { this.mileage = mileage; }

        public String getBrand() { return brand; }
        public void setBrand(String brand) { this.brand = brand; }

        public String getModel() { return model; }
        public void setModel(String model) { this.model = model; }
    }
}
