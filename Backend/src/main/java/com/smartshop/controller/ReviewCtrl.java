package com.smartshop.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.smartshop.dto.ReviewRequestDTO;
import com.smartshop.dto.ReviewResponseDTO;
import com.smartshop.service.ReviewService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/reviews")
public class ReviewCtrl {

    @Autowired
    private ReviewService reviewService;

    // Customer review submit/update
    @PostMapping
    public ResponseEntity<ReviewResponseDTO> saveReview(
            @Valid @RequestBody ReviewRequestDTO request,
            @AuthenticationPrincipal Jwt jwt) {

        Number userIdClaim = jwt.getClaim("userId");
        Long userId = userIdClaim.longValue();

        ReviewResponseDTO response = reviewService.saveReview(userId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // Get all customer reviews for homepage
    @GetMapping
    public ResponseEntity<List<ReviewResponseDTO>> getAllReviews() {

        List<ReviewResponseDTO> reviews = reviewService.getAllReviews();
        return ResponseEntity.ok(reviews);
    }
}