package com.smartshop.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.smartshop.dto.ProductOfferRequestDTO;
import com.smartshop.dto.ProductOfferResponseDTO;
import com.smartshop.entity.Product;
import com.smartshop.entity.ProductOffer;
import com.smartshop.exception.ResourceNotFoundEx;
import com.smartshop.repository.ProductOfferRepository;
import com.smartshop.repository.ProductRepository;

import lombok.RequiredArgsConstructor;

@Service 
@RequiredArgsConstructor 
public class ProductOfferService {
    
    private final ProductRepository productRepository;
    private final ProductOfferRepository productOfferRepository;

    @Transactional 
    public ProductOfferResponseDTO createOrUpdateOffer(ProductOfferRequestDTO requestDTO, Long sellerId) {

        Product product = productRepository.findById(requestDTO.getProductId()).orElseThrow(
            () -> new ResourceNotFoundEx("Product not found with ID: " + requestDTO.getProductId()));

        if(!product.getSeller().getUserId().equals(sellerId)) {
            throw new AccessDeniedException("You are not allowed to create an offer for this product.");
        }

        if (requestDTO.getExpiryDate().isBefore(requestDTO.getStartDate())
            || requestDTO.getExpiryDate().isEqual(requestDTO.getStartDate())) {
            
            throw new IllegalArgumentException("Expiry date must be after start date.");
        }

        ProductOffer offer = productOfferRepository.findByProduct_ProductId(product.getProductId())
                                .orElse(new ProductOffer());
        
        offer.setProduct(product);
        offer.setDiscountPercentage(requestDTO.getDiscountPercentage());
        offer.setDescription(requestDTO.getDescription());
        offer.setStartDate(requestDTO.getStartDate());
        offer.setExpiryDate(requestDTO.getExpiryDate());
        offer.setActive(true);

        ProductOffer savedOffer = productOfferRepository.save(offer);
        return mapToResponseDTO(savedOffer);
    }

    @Transactional(readOnly = true)
    public List<ProductOfferResponseDTO> getMyOffers(Long sellerID) {
        return productOfferRepository.findByProduct_Seller_UserId(sellerID).stream()
            .map(this::mapToResponseDTO).toList();
    }

    @Transactional(readOnly = true)
    public List<ProductOfferResponseDTO> getActiveOffers() {

        LocalDateTime now = LocalDateTime.now();

        return productOfferRepository.findByActiveTrue()
            .stream()
            .filter(offer ->
                    !offer.getStartDate().isAfter(now)
                    && offer.getExpiryDate().isAfter(now)
                    && offer.getProduct().getStatus().name().equals("ACTIVE"))
            .map(this::mapToResponseDTO)
            .toList();
    }

    @Transactional(readOnly = true)
    public ProductOfferResponseDTO getOfferByProductId(Long productId) {

        ProductOffer offer = productOfferRepository.findByProduct_ProductId(productId).orElseThrow(
                () -> new ResourceNotFoundEx("Offer not found for product ID: " + productId));

        LocalDateTime now = LocalDateTime.now();

        if (!Boolean.TRUE.equals(offer.getActive()) || now.isBefore(offer.getStartDate())
            || !now.isBefore(offer.getExpiryDate())) {
            throw new ResourceNotFoundEx("No active offer found for this product.");
        }

        return mapToResponseDTO(offer);
    }

    @Transactional
    public void deleteOffer(Long offerId, Long sellerId) {

        ProductOffer offer = productOfferRepository.findById(offerId).orElseThrow(
            () -> new ResourceNotFoundEx("Offer not found with ID: " + offerId));

        if (!offer.getProduct().getSeller().getUserId().equals(sellerId)) {
            throw new AccessDeniedException("You are not allowed to delete this offer.");
        }
        productOfferRepository.delete(offer);
    }

    private ProductOfferResponseDTO mapToResponseDTO(ProductOffer offer) {

        Product product = offer.getProduct();

        BigDecimal discountAmount = product.getPrice()
                .multiply(offer.getDiscountPercentage())
                .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);

        BigDecimal discountedPrice = product.getPrice()
                .subtract(discountAmount)
                .setScale(2, RoundingMode.HALF_UP);

        ProductOfferResponseDTO responseDTO = new ProductOfferResponseDTO();

        responseDTO.setOfferId(offer.getOfferId());
        responseDTO.setProductId(product.getProductId());
        responseDTO.setProductName(product.getProductName());
        responseDTO.setImage1Url(product.getImage1Url());
        responseDTO.setProductPrice(product.getPrice());
        responseDTO.setDiscountPercentage(offer.getDiscountPercentage());
        responseDTO.setDiscountedPrice(discountedPrice);
        responseDTO.setDescription(offer.getDescription());
        responseDTO.setStartDate(offer.getStartDate());
        responseDTO.setExpiryDate(offer.getExpiryDate());
        responseDTO.setActive(offer.getActive());

        return responseDTO;
    }
}
