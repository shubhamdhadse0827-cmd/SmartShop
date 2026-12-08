package com.smartshop.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.smartshop.dto.WishlistRequestDTO;
import com.smartshop.dto.WishlistResponseDTO;
import com.smartshop.service.WishlistService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController 
@RequestMapping("/api/wishlist")
@RequiredArgsConstructor 
public class WishlistCtrl {

    private final WishlistService wishlistService;

    @PostMapping("/add")
    @PreAuthorize("hasAuthority('ROLE_CUSTOMER')")
    public ResponseEntity<WishlistResponseDTO> addToWishlist(@RequestBody @Valid WishlistRequestDTO wishlistReqDTO,
       @AuthenticationPrincipal Jwt jwt)
    {
        Long customerId = Long.parseLong(jwt.getClaimAsString("userId"));
        WishlistResponseDTO response = wishlistService.addToWishlist(customerId, 
            wishlistReqDTO.getProductId());
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/my-wishlist")
    @PreAuthorize("hasAuthority('ROLE_CUSTOMER')")
    public ResponseEntity<List<WishlistResponseDTO>> getMyWishlist(@AuthenticationPrincipal Jwt jwt) {
        Long customerId = jwt.getClaim("userId");
        return ResponseEntity.ok(wishlistService.getWishlistByCustomerId(customerId));
    }

    @DeleteMapping("/remove/{productId}")
    @PreAuthorize("hasAuthority('ROLE_CUSTOMER')")
    public ResponseEntity<String> removeFromWishlist(@AuthenticationPrincipal Jwt jwt, @PathVariable Long productId) {
        Long customerId = jwt.getClaim("userId");
        wishlistService.removeFromWishlist(customerId, productId);
        return ResponseEntity.ok("Product removed from wishlist successfully.");
    }

    public ResponseEntity<String> clearWishlist(@AuthenticationPrincipal Jwt jwt) {
        Long customerId = jwt.getClaim("userId");
        wishlistService.clearWishlist(customerId);
        return ResponseEntity.ok("Wishlist cleared successfully");
    }
}