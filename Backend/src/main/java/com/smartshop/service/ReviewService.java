package com.smartshop.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.smartshop.dto.ReviewRequestDTO;
import com.smartshop.dto.ReviewResponseDTO;
import com.smartshop.entity.Review;
import com.smartshop.entity.User;
import com.smartshop.repository.ReviewRepository;
import com.smartshop.repository.UserRepository;

import jakarta.persistence.EntityNotFoundException;

@Service
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final UserRepository userRepository;

    public ReviewService(
            ReviewRepository reviewRepository,
            UserRepository userRepository) {
        this.reviewRepository = reviewRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public ReviewResponseDTO saveReview(Long userId, ReviewRequestDTO request) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("User not found"));

        Review review = reviewRepository.findByUser_UserId(userId)
                .orElse(new Review());

        review.setUser(user);
        review.setRating(request.getRating());
        review.setReview(request.getReview().trim());

        Review savedReview = reviewRepository.save(review);

        return convertToDTO(savedReview);
    }

    @Transactional(readOnly = true)
    public List<ReviewResponseDTO> getAllReviews() {

        return reviewRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::convertToDTO)
                .toList();
    }

    private ReviewResponseDTO convertToDTO(Review review) {

        ReviewResponseDTO response = new ReviewResponseDTO();

        response.setReviewId(review.getReviewId());
        response.setCustomerName(review.getUser().getName());
        response.setImageUrl(review.getUser().getImageUrl());
        response.setRating(review.getRating());
        response.setReview(review.getReview());
        response.setCreatedAt(review.getCreatedAt());

        return response;
    }
}