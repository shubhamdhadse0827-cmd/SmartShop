package com.smartshop.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.smartshop.entity.Review;

@Repository 
public interface ReviewRepository extends JpaRepository<Review, Long> {
    
    List<Review> findAllByOrderByCreatedAtDesc();

    Optional<Review> findByUser_UserId(Long userId);
}
