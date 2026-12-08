package com.smartshop.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor 
public class ProductOfferResponseDTO {
 
    private Long offerId;
    private Long productId;
    private String productName;
    private String image1Url;
    private BigDecimal productPrice;
    private BigDecimal discountPercentage;
    private BigDecimal discountedPrice;
    private String description;
    private LocalDateTime startDate;
    private LocalDateTime expiryDate;
    private Boolean active;
}
