package com.smartshop.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.smartshop.dto.CouponRequestDTO;
import com.smartshop.dto.CouponResponseDTO;
import com.smartshop.dto.CouponValidationRequestDTO;
import com.smartshop.dto.CouponValidationResponseDTO;
import com.smartshop.service.CouponService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/coupons")
@RequiredArgsConstructor
public class CouponCtrl {

    private final CouponService couponService;

    @PostMapping("/create")
    @PreAuthorize("hasRole('SELLER')")
    public ResponseEntity<CouponResponseDTO> createCoupon(@Valid @RequestBody CouponRequestDTO request,
            @AuthenticationPrincipal Jwt jwt) {

        Object userIdClaim = jwt.getClaim("userId");
        Long sellerId = Long.valueOf(userIdClaim.toString());
        CouponResponseDTO response = couponService.createCoupon(request, sellerId);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/my-coupons")
    @PreAuthorize("hasRole('SELLER')")
    public ResponseEntity<List<CouponResponseDTO>> getMyCoupons(@AuthenticationPrincipal Jwt jwt) {
        
        Object userIdClaim = jwt.getClaim("userId");
        Long sellerId = Long.valueOf(userIdClaim.toString());
        return ResponseEntity.ok(couponService.getMyCoupons(sellerId));
    }

    @GetMapping("/active")
    @PreAuthorize("hasAnyRole('CUSTOMER', 'SELLER')")
    public ResponseEntity<List<CouponResponseDTO>> getActiveCoupons() {
        return ResponseEntity.ok(couponService.getActiveCoupons());
    }

    @PostMapping("/validate")
    @PreAuthorize("hasAuthority('ROLE_CUSTOMER')")
    public ResponseEntity<CouponValidationResponseDTO> validateCoupon(
        @Valid @RequestBody CouponValidationRequestDTO requestDTO) {
        
        CouponValidationResponseDTO response =couponService.validateCoupon(requestDTO);
        return ResponseEntity.ok(response);
    }
}