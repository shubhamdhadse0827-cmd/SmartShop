package com.smartshop.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.smartshop.dto.CouponRequestDTO;
import com.smartshop.dto.CouponResponseDTO;
import com.smartshop.dto.CouponValidationRequestDTO;
import com.smartshop.dto.CouponValidationResponseDTO;
import com.smartshop.dto.OrderItemRequestDTO;
import com.smartshop.entity.Coupon;
import com.smartshop.entity.Product;
import com.smartshop.entity.User;
import com.smartshop.enums.ProductStatus;
import com.smartshop.mapper.CouponMapper;
import com.smartshop.repository.CouponRepository;
import com.smartshop.repository.ProductRepository;
import com.smartshop.repository.UserRepository;
import lombok.RequiredArgsConstructor;

@Service 
@RequiredArgsConstructor 
public class CouponService {

    private final CouponRepository couponRepository;
    private final UserRepository userRepository;
    private final CouponMapper couponMapper;
    private final ProductRepository productRepository;

    @Transactional 
    public CouponResponseDTO createCoupon(CouponRequestDTO couponReqDTO, Long sellerId) {

        String couponCode = couponReqDTO.getCouponCode().trim().toUpperCase();

        if(couponRepository.existsByCouponCode(couponCode)) {
            throw new IllegalArgumentException("Coupon code already exists!");
        }

        if(!couponReqDTO.getExpiryDate().isAfter(couponReqDTO.getStartDate())) {
            throw new IllegalArgumentException("Expiry date must be after start date!");
        }

        User seller = userRepository.findById(sellerId).orElseThrow(
            () -> new RuntimeException("Seller not found!"));

        Coupon coupon = new Coupon();
        coupon.setCouponCode(couponCode);
        coupon.setDescription(couponReqDTO.getDescription());
        coupon.setDiscountPercentage(couponReqDTO.getDiscountPercentage());
        coupon.setMinimumOrderAmount(couponReqDTO.getMinimumOrderAmount());
        coupon.setMaximumDiscount(couponReqDTO.getMaximumDiscount());
        coupon.setStartDate(couponReqDTO.getStartDate());
        coupon.setExpiryDate(couponReqDTO.getExpiryDate());
        coupon.setActive(true);
        coupon.setSeller(seller);

        Coupon savedCoupon = couponRepository.save(coupon);
        return couponMapper.toResponseDTO(savedCoupon);
    }

    @Transactional(readOnly = true)
    public List<CouponResponseDTO> getMyCoupons(Long sellerId) {
        return couponRepository.findBySeller_UserId(sellerId)
            .stream().map(couponMapper::toResponseDTO).toList();
    }

    @Transactional(readOnly = true)
    public List<CouponResponseDTO> getActiveCoupons() {
        LocalDateTime now = LocalDateTime.now();

        return couponRepository.findByActiveTrue().stream()
        .filter(coupon ->
                    !now.isBefore(coupon.getStartDate())
                    && now.isBefore(coupon.getExpiryDate()))
            .map(couponMapper::toResponseDTO)
            .toList();
    }

    public CouponValidationResponseDTO validateCoupon(CouponValidationRequestDTO requestDTO) {
        String couponCode =  requestDTO.getCouponCode().trim().toUpperCase();

        Coupon coupon = couponRepository.findByCouponCode(couponCode).orElseThrow(
            () -> new IllegalArgumentException("Invalid coupon code!"));
        
        LocalDateTime now = LocalDateTime.now();

        if (!Boolean.TRUE.equals(coupon.getActive())) {
            throw new IllegalArgumentException("This coupon is inactive!");
        }

        if (now.isBefore(coupon.getStartDate()) || !now.isBefore(coupon.getExpiryDate())) {
            throw new IllegalArgumentException("Coupon is expired or not yet active!");
        }

        BigDecimal subtotalAmount = BigDecimal.ZERO;
        Long sellerId = null;   

        for(OrderItemRequestDTO itemDTO : requestDTO.getOrderItems()) {
            
            Product product = productRepository.findById(itemDTO.getProductId()).orElseThrow(
                () -> new IllegalArgumentException("Product not found!"));

            if(sellerId == null) {
                sellerId = product.getSeller().getUserId();
            } else if(!sellerId.equals(product.getSeller().getUserId())) {
                throw new IllegalArgumentException("All producuts must belong to the same seller!");
            }

            if(!product.getSeller().getUserId().equals(coupon.getSeller().getUserId())) {
                throw new IllegalArgumentException("This coupon is not valid for this product!");
            }

            if(product.getStatus() != ProductStatus.ACTIVE || product.getStockQuantity() < itemDTO.getQuantity()) {
                throw new IllegalArgumentException("Product unavailable or insufficient stock!");
            }

            BigDecimal itemSubtotal =  product.getPrice().multiply(BigDecimal.valueOf(itemDTO.getQuantity()));
            subtotalAmount = subtotalAmount.add(itemSubtotal);
        }

        if (subtotalAmount.compareTo(coupon.getMinimumOrderAmount()) < 0) {
            throw new IllegalArgumentException("Minimum order amount for this coupon is ₹"
            + coupon.getMinimumOrderAmount());
        }

        BigDecimal discountAmount = subtotalAmount.multiply(coupon.getDiscountPercentage())
                                    .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);

        if(coupon.getMaximumDiscount() != null&& discountAmount.
        compareTo(coupon.getMaximumDiscount()) > 0) {
            discountAmount = coupon.getMaximumDiscount();
        }

        CouponValidationResponseDTO response = new CouponValidationResponseDTO();

        response.setCouponCode(coupon.getCouponCode());
        response.setDescription(coupon.getDescription());
        response.setDiscountPercentage(coupon.getDiscountPercentage());
        response.setSubtotalAmount(subtotalAmount);
        response.setDiscountAmount(discountAmount);
        response.setFinalAmount(subtotalAmount.subtract(discountAmount));

        return response;
    }
}