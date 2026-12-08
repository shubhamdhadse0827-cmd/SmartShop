package com.smartshop.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor 
public class CouponResponseDTO {

    private Long couponId;
    private String couponCode;
    private String description;
    private BigDecimal discountPercentage;
    private BigDecimal minimumOrderAmount;
    private BigDecimal maximumDiscount;
    private LocalDateTime startDate;
    private LocalDateTime expiryDate;
    private Boolean active;
    private Long sellerId;
    private String sellerName;
    private LocalDateTime createdAt;
}
