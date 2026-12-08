package com.smartshop.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import com.smartshop.dto.StoreRequestDTO;
import com.smartshop.dto.StoreResponseDTO;
import com.smartshop.enums.StoreStatus;
import com.smartshop.service.StoreService;

import lombok.RequiredArgsConstructor;

@RestController 
@RequestMapping("/api/store")
@RequiredArgsConstructor 
public class StoreCtrl {

    private final StoreService storeService;

    @PostMapping
    public ResponseEntity<StoreResponseDTO> saveStore(@RequestBody StoreRequestDTO storeReqDTO, @AuthenticationPrincipal Jwt jwt) {

        Long sellerId = jwt.getClaim("userId");
        StoreResponseDTO response = storeService.saveStore(storeReqDTO, sellerId);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/my-store")
    public ResponseEntity<StoreResponseDTO> getStoreInfo(@AuthenticationPrincipal Jwt jwt) {

        Long sellerId = jwt.getClaim("userId");
        StoreResponseDTO response = storeService.getStoreInfo(sellerId);
        return ResponseEntity.ok(response);
    }

    @PatchMapping("/my-store/status")
    public ResponseEntity<StoreResponseDTO> updateStoreStatus(@RequestParam StoreStatus status,
        @AuthenticationPrincipal Jwt jwt) {

        Long sellerId = jwt.getClaim("userId");
        StoreResponseDTO response = storeService.updateStoreStatus(sellerId, status);
        return ResponseEntity.ok(response);
    }

    @PatchMapping("/my-store/orders")
    public ResponseEntity<StoreResponseDTO> updateAcceptingOrders(@RequestParam Boolean acceptingOrders,
        @AuthenticationPrincipal Jwt jwt) {

        Long sellerId = jwt.getClaim("userId");
        StoreResponseDTO response = storeService.updateAcceptingOrders(sellerId, acceptingOrders);
        return ResponseEntity.ok(response);
    }
}