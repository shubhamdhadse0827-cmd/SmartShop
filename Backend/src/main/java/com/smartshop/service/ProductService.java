package com.smartshop.service;
import java.util.List;
import java.util.Set;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.smartshop.dto.ProductRequestDTO;
import com.smartshop.dto.ProductResponseDTO;
import com.smartshop.entity.Product;
import com.smartshop.entity.User;
import com.smartshop.exception.ResourceNotFoundEx;
import com.smartshop.mapper.ProductMapper;
import com.smartshop.repository.ProductRepository;
import com.smartshop.repository.UserRepository;

import jakarta.validation.ConstraintViolation;
import jakarta.validation.ConstraintViolationException;
import jakarta.validation.Validator;
import lombok.RequiredArgsConstructor;

@Service 
@RequiredArgsConstructor
public class ProductService {
    
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final ProductMapper productMapper;
    private final CloudinaryService cloudinaryService;
    private final Validator validator;    

    public ProductResponseDTO addProduct(ProductRequestDTO productReqDTO, 
        Long sellerId) {

        // Check if the seller exists
        User seller = userRepository.findById(sellerId)
            .orElseThrow(() -> new ResourceNotFoundEx("Seller not found with ID: " + sellerId));

        // Map the request DTO to the Product entity
        Product product = productMapper.mapToProductEntity(productReqDTO);

        product.setSeller(seller);  // Set the seller for the product

        // Save the product to the database
        Product savedProduct = productRepository.save(product);
        ProductResponseDTO responseDTO = productMapper.mapToProductResponseDTO(savedProduct);

        return responseDTO; 
    }

    public ProductResponseDTO updateProduct(ProductRequestDTO productReqDTO, Long productId,
        Long sellerId) {
            Product existingProduct = productRepository.findById(productId)
            .orElseThrow(() -> new ResourceNotFoundEx("Product not found with ID: " + productId));

        if(!existingProduct.getSeller().getUserId().equals(sellerId)) {
            throw new AccessDeniedException("You are not allowed to update this product.");
        }

        // Update the existing product with the new values from the request DTO
        productMapper.updateProductEntity(existingProduct, productReqDTO);

        // Save the updated product to the database
        Product updatedProduct = productRepository.save(existingProduct);
        ProductResponseDTO responseDTO = productMapper.mapToProductResponseDTO(updatedProduct);

        return responseDTO;
    }

    public ProductResponseDTO updateProductWithImage(ProductRequestDTO productReqDTO, Long productId, 
        MultipartFile image1, MultipartFile image2, MultipartFile image3, Long sellerId) throws Exception {
        
        // Find existing product
        Product existingProduct = productRepository.findById(productId)
            .orElseThrow(() -> 
                new ResourceNotFoundEx("Product not found with ID: "+productId));

        // Verify seller ownership
        if(!existingProduct.getSeller().getUserId().equals(sellerId)) {
            throw new AccessDeniedException("You are not allowed to update this product.");
        }

        // Validate selected images
        validateImage(image1);
        validateImage(image2);
        validateImage(image3);

        // Upload and replace only selected images
        if(image1 != null && !image1.isEmpty()) {
            productReqDTO.setImage1Url(cloudinaryService.uploadProductImage(image1));
        }
        else {
            productReqDTO.setImage1Url(existingProduct.getImage1Url());
        }

        if (image2 != null && !image2.isEmpty()) {
            productReqDTO.setImage2Url(cloudinaryService.uploadProductImage(image2));
        } 
        else {
            productReqDTO.setImage2Url(existingProduct.getImage2Url());
        }

        if (image3 != null && !image3.isEmpty()) {
            productReqDTO.setImage3Url(cloudinaryService.uploadProductImage(image3));
        } 
        else {
            productReqDTO.setImage3Url(existingProduct.getImage3Url());
        }

        Set<ConstraintViolation<ProductRequestDTO>> violations =
        validator.validate(productReqDTO);

        if (!violations.isEmpty()) {
            throw new ConstraintViolationException(violations);
        }

        // Update existing product
        productMapper.updateProductEntity(existingProduct, productReqDTO);

        Product updatedProduct = productRepository.save(existingProduct);

        return productMapper.mapToProductResponseDTO(updatedProduct);
    }
    

    public ProductResponseDTO getProductById(Long productId) {
        Product product = productRepository.findById(productId)
            .orElseThrow(() -> new ResourceNotFoundEx("Product not found with ID: " + productId));
        
        return productMapper.mapToProductResponseDTO(product);
    }

    public List<ProductResponseDTO> getAllProducts() {
        List<Product> products = productRepository.findAll();

        return products.stream().map(productMapper::mapToProductResponseDTO).toList();
    }

    public List<ProductResponseDTO> getProductsBySellerId(Long sellerId) {
        List<Product> products = productRepository.findBySellerUserId(sellerId);

        return products.stream().map(productMapper::mapToProductResponseDTO).toList();
    }

    public void deleteProduct(Long productId, Long sellerId) {
        Product existingProduct = productRepository.findById(productId)
            .orElseThrow(() -> new ResourceNotFoundEx("Product not found with ID: " + productId));

        if(!existingProduct.getSeller().getUserId().equals(sellerId)) {
            throw new AccessDeniedException("You are not allowed to delete this product.");
        }

        productRepository.delete(existingProduct);
    }

    public void validateImage(MultipartFile file) {

        if(file == null || file.isEmpty()) {
            return ;
        }

        String contantType = file.getContentType();
    
        if(contantType == null || (! contantType.equals("image/jpeg") && ! contantType.equals("image/png"))) {

            throw new IllegalArgumentException("Only JPEG and PNG images are allowed.");          
        }
    }

    public ProductResponseDTO addProductWithImage(ProductRequestDTO productReqDTO,
        MultipartFile image1, MultipartFile image2, MultipartFile image3, Long sellerId) throws Exception {
        
        // First image is compulsory
        if(image1 == null || image1.isEmpty()) {
            throw new IllegalArgumentException("At least one product image is required");
        }

        // Validate image formats
        validateImage(image1);
        validateImage(image2);
        validateImage(image3);

        // Upload images to Cloudinary
        String image1Url = cloudinaryService.uploadProductImage(image1);
        String image2Url = null;
        String image3Url = null;

        if(image2 != null && !image2.isEmpty()) {
            image2Url = cloudinaryService.uploadProductImage(image2);
        }

        if(image3 != null && !image3.isEmpty()) {
            image3Url = cloudinaryService.uploadProductImage(image3);
        }
        
        // Set Cloudinary URLs in DTO
        productReqDTO.setImage1Url(image1Url);
        productReqDTO.setImage2Url(image2Url);
        productReqDTO.setImage3Url(image3Url);

        // Validate product details after image upload
        Set<ConstraintViolation<ProductRequestDTO>> violations =
        validator.validate(productReqDTO);

        if (!violations.isEmpty()) {
            throw new ConstraintViolationException(violations);
        }

        // Save product using existing method
        return addProduct(productReqDTO, sellerId);
    } 

    public Long getTotalProducts(Long sellerId) {
        return productRepository.countBySellerUserId(sellerId);
    }
}

