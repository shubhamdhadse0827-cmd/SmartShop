package com.smartshop.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.smartshop.entity.Wishlist;

public interface WishlistRepository extends JpaRepository<Wishlist, Long> {

    List<Wishlist> findByCustomerId_UserId(Long customerId);

    boolean existsByCustomerId_UserIdAndProductId_ProductId(Long customerId, Long productId);

    Optional<Wishlist> findByCustomerId_UserIdAndProductId_ProductId(Long customerId, Long productId);

    void deleteByCustomerId_UserIdAndProductId_ProductId(Long customerId, Long productId);

    void deleteByCustomerId_UserId(Long customerId);
}