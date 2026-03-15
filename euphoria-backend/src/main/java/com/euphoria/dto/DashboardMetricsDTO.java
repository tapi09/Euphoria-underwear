package com.euphoria.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardMetricsDTO {
    private BigDecimal totalSales;
    private long totalOrders;
    private Map<String, Long> ordersByStatus;
    private long totalUsers;
    private long totalProducts;
    private List<TopProductDTO> topSellingProducts;
    private List<LowStockProductDTO> lowStockProducts;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TopProductDTO {
        private Long id;
        private String name;
        private String slug;
        private long totalQuantitySold;
        private BigDecimal totalRevenue;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class LowStockProductDTO {
        private Long id;
        private String name;
        private String slug;
        private int stock;
        private boolean active;
    }
}
