package com.smartshop.repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.smartshop.entity.ProductOffer;

@Repository 
public interface ProductOfferRepository extends JpaRepository<ProductOffer, Long> {
    
    Optional<ProductOffer> findByProduct_ProductId(Long productId);

    boolean existsByProduct_ProductId(Long productId);

    List<ProductOffer> findByProduct_Seller_UserId(Long sellerId);

    List<ProductOffer> findByActiveTrue();
}
