package com.smartshop.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.smartshop.entity.Store;

@Repository 
public interface StoreRepository extends JpaRepository<Store, Long> {
    
    Optional<Store> findBySellerUserId(Long sellerId);
}
