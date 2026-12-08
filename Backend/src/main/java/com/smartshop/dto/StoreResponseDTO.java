package com.smartshop.dto;

import java.time.LocalDateTime;

import com.smartshop.enums.StoreStatus;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

@Getter
@Setter
@NoArgsConstructor
public class StoreResponseDTO {

    private Long storeId;
    private String name;
    private String email;
    private String phone;
    private String description;
    private String bannerUrl;
    private String tagline;
    private StoreStatus status;
    private Boolean acceptingOrders;
    private Long sellerId;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
