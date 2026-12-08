package com.smartshop.repository;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.smartshop.entity.Product;

@Repository 
public interface ProductRepository extends JpaRepository<Product, Long> {
    
    public List<Product> findBySellerUserId(Long sellerId);
    public Long countBySellerUserId(Long sellerId);
}
