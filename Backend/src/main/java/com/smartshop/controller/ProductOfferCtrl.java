package com.smartshop.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.smartshop.dto.ProductOfferRequestDTO;
import com.smartshop.dto.ProductOfferResponseDTO;
import com.smartshop.service.ProductOfferService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController 
@RequestMapping("/api/product-offers")
@RequiredArgsConstructor 
public class ProductOfferCtrl {
    
    private final ProductOfferService productOfferService;

    @PostMapping 
    public ResponseEntity<ProductOfferResponseDTO> createOrUpdateOffer(
        @Valid @RequestBody ProductOfferRequestDTO requestDTO, @AuthenticationPrincipal Jwt jwt) {

        Number userIdClaim =jwt.getClaim("userId");
        Long sellerId = userIdClaim.longValue();

        ProductOfferResponseDTO responseDTO = productOfferService.createOrUpdateOffer(requestDTO, sellerId);
        return ResponseEntity.status(HttpStatus.CREATED).body(responseDTO);
    }

    @GetMapping("/my-offers")
    public ResponseEntity<List<ProductOfferResponseDTO>> getMyOffers(@AuthenticationPrincipal Jwt jwt) {

        Number userIdClaim = jwt.getClaim("userId");
        Long sellerId = userIdClaim.longValue();

        List<ProductOfferResponseDTO> offers = productOfferService.getMyOffers(sellerId);
        return ResponseEntity.ok(offers);
    }

    @GetMapping("/active")
    public ResponseEntity<List<ProductOfferResponseDTO>> getActiveOffers() {
        List<ProductOfferResponseDTO> activeOffers = productOfferService.getActiveOffers();
        return ResponseEntity.ok(activeOffers);
    }

    @GetMapping("/product/{productId}")
    public ResponseEntity<ProductOfferResponseDTO> getOfferByProductId(@PathVariable Long productId) {
        ProductOfferResponseDTO responseDTO = productOfferService.getOfferByProductId(productId);
        return ResponseEntity.ok(responseDTO);
    }

    @DeleteMapping("/{offeriD}")
    public ResponseEntity<String> deleteOffer(@PathVariable Long offerId, @AuthenticationPrincipal Jwt jwt) {
        Number userIdClaim = jwt.getClaim("userId");
        Long sellerId = userIdClaim.longValue();

        productOfferService.deleteOffer(offerId, sellerId);
        return ResponseEntity.ok("Product offer deleted successfully.");
    }
}
