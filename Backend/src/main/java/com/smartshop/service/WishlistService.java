package com.smartshop.service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.smartshop.dto.WishlistResponseDTO;
import com.smartshop.entity.Product;
import com.smartshop.entity.User;
import com.smartshop.entity.Wishlist;
import com.smartshop.enums.ProductStatus;
import com.smartshop.repository.ProductRepository;
import com.smartshop.repository.UserRepository;
import com.smartshop.repository.WishlistRepository;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service 
@RequiredArgsConstructor 
public class WishlistService {

    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final WishlistRepository wishlistRepository;
    
    @Transactional 
    public WishlistResponseDTO addToWishlist(Long customerId, Long productId) {
        
        User customer = userRepository.findById(customerId)
                .orElseThrow(() -> new RuntimeException("Customer not found with ID: " + customerId));

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found with ID: " + productId));

        if(product.getStatus() != ProductStatus.ACTIVE) {
            throw new RuntimeException("Product is not active and cannot be added to wishlist.");
        }

        boolean exists = wishlistRepository.existsByCustomerId_UserIdAndProductId_ProductId(customerId, productId);
        if(exists) {
            throw new RuntimeException("Product is already in the wishlist.");
        }

        Wishlist wishlist = new Wishlist();
        wishlist.setCustomerId(customer);
        wishlist.setProductId(product);
        Wishlist savedWishlist = wishlistRepository.save(wishlist);
        return convertToDTO(savedWishlist);
    }

    @Transactional 
    public List<WishlistResponseDTO> getWishlistByCustomerId(Long customerId) {
        List<Wishlist> wishlistItems = wishlistRepository.findByCustomerId_UserId(customerId);
        return wishlistItems.stream().map(this::convertToDTO).collect(Collectors.toList());
    }

   @Transactional 
    public void removeFromWishlist(Long customerId, Long productId) {
        
        Wishlist wishlist = wishlistRepository.findByCustomerId_UserIdAndProductId_ProductId(customerId, productId)
                            .orElseThrow(() ->new RuntimeException("Wishlist item not found"));

        wishlistRepository.delete(wishlist);
    }

    @Transactional
    public void clearWishlist(Long customerId) {
        wishlistRepository.deleteByCustomerId_UserId(customerId);
    }

    private WishlistResponseDTO convertToDTO(Wishlist wishlist) {

        Product product = wishlist.getProductId();

        WishlistResponseDTO dto = new WishlistResponseDTO();

        dto.setWishlistId(wishlist.getWishlistId());
        dto.setProductId(product.getProductId());
        dto.setProductName(product.getProductName());
        dto.setDescription(product.getDescription());
        dto.setPrice(product.getPrice());
        dto.setCategory(product.getCategory());
        dto.setImage1Url(product.getImage1Url());
        dto.setStockQuantity(product.getStockQuantity());
        dto.setStatus(product.getStatus().name());
        dto.setSellerId(product.getSeller().getUserId());
        dto.setAddedAt(wishlist.getAddedAt());
        return dto;
    }
}
