package com.smartshop.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import com.smartshop.enums.ProductStatus;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor 
public class ProductResponseDTO {
    
    private Long productId;
    private String productName;
    private String description;
    private BigDecimal price;
    private String category;
    private String image1Url;
    private String image2Url;
    private String image3Url;
    private Integer stockQuantity;
    private ProductStatus status;
    private Long sellerId;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
