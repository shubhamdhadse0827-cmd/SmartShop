package com.smartshop.mapper;

import org.springframework.stereotype.Component;

import com.smartshop.dto.CouponResponseDTO;
import com.smartshop.entity.Coupon;

@Component 
public class CouponMapper {
    
    public CouponResponseDTO toResponseDTO(Coupon coupon) {

        CouponResponseDTO dto = new CouponResponseDTO();

        dto.setCouponId(coupon.getCouponId());
        dto.setCouponCode(coupon.getCouponCode());
        dto.setDescription(coupon.getDescription());
        dto.setDiscountPercentage(coupon.getDiscountPercentage());
        dto.setMinimumOrderAmount(coupon.getMinimumOrderAmount());
        dto.setMaximumDiscount(coupon.getMaximumDiscount());
        dto.setStartDate(coupon.getStartDate());
        dto.setExpiryDate(coupon.getExpiryDate());
        dto.setActive(coupon.getActive());
        dto.setSellerId(coupon.getSeller().getUserId());
        dto.setSellerName(coupon.getSeller().getName());
        dto.setCreatedAt(coupon.getCreatedAt());

        return dto;
    }
}
