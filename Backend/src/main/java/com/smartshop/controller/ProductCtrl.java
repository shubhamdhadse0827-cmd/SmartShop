package com.smartshop.controller;

import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.smartshop.dto.ProductRequestDTO;
import com.smartshop.dto.ProductResponseDTO;
import com.smartshop.service.ProductService;


import jakarta.validation.Valid;
import tools.jackson.databind.ObjectMapper;

@RestController 
@RequestMapping("/api/products")
public class ProductCtrl {
    
    @Autowired 
    private ProductService productService;

    @Autowired 
    private ObjectMapper objectMapper;
    @PostMapping 
    public ResponseEntity<ProductResponseDTO> addProduct(@Valid @RequestBody ProductRequestDTO productReqDTO, 
         @AuthenticationPrincipal Jwt jwt) {

        Number userIdClaim = jwt.getClaim("userId");
        Long sellerId = userIdClaim.longValue();

        ProductResponseDTO responseDTO = productService.addProduct(productReqDTO, sellerId);
        return ResponseEntity.status(HttpStatus.CREATED).body(responseDTO);
    }

    @GetMapping 
    public ResponseEntity<List<ProductResponseDTO>> getAllProducts() {
        List<ProductResponseDTO> products = productService.getAllProducts();
        return ResponseEntity.ok(products);
    }	

    @GetMapping("/{productId}")
    public ResponseEntity<ProductResponseDTO> getProductById(@PathVariable Long productId) {
        ProductResponseDTO responseDTO = productService.getProductById(productId);
        return ResponseEntity.ok(responseDTO);
    }

    @PutMapping("/{productId}")
    public ResponseEntity<ProductResponseDTO> updateProduct(@Valid @RequestBody ProductRequestDTO productReqDTO, 
        @PathVariable Long productId, @AuthenticationPrincipal Jwt jwt) {

        Number userIdClaim = jwt.getClaim("userId");
        Long sellerId = userIdClaim.longValue();

        ProductResponseDTO responseDTO = productService.updateProduct(productReqDTO, productId, sellerId);
        return 
        ResponseEntity.ok(responseDTO);
    }

    @PutMapping( value = "/{productId}/with-images", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ProductResponseDTO> updateProductWithImages(@PathVariable Long productId,
        @RequestPart("product") String productJson,
        @RequestPart(value = "image1", required = false) MultipartFile image1,
        @RequestPart(value = "image2", required = false) MultipartFile image2,
        @RequestPart(value = "image3", required = false) MultipartFile image3,
        @AuthenticationPrincipal Jwt jwt) throws Exception {

            ProductRequestDTO productReqDTO = objectMapper.readValue(productJson, ProductRequestDTO.class);
            Number userIdClaim = jwt.getClaim("userId");
            Long sellerId = userIdClaim.longValue();

            ProductResponseDTO productRespDTO = productService.updateProductWithImage(productReqDTO, 
                productId, image1, image2, image3, sellerId);
            
            return ResponseEntity.ok(productRespDTO);
        }
    
    @GetMapping("/my-products") 
    public ResponseEntity<List<ProductResponseDTO>> getMyProducts(@AuthenticationPrincipal Jwt jwt){

        Number userIdClaim = jwt.getClaim("userId");
        Long sellerId = userIdClaim.longValue();  

        List<ProductResponseDTO> products = productService.getProductsBySellerId(sellerId);

        return ResponseEntity.ok(products);
    }

    @GetMapping("/seller/{sellerId}")
    public ResponseEntity<List<ProductResponseDTO>> getProductsBySeller(@PathVariable Long sellerId) {
        List<ProductResponseDTO> products = productService.getProductsBySellerId(sellerId);
        return ResponseEntity.ok(products);
    }

    @DeleteMapping("/{productId}")
    public ResponseEntity<String> deleteProduct(@PathVariable Long productId, @AuthenticationPrincipal Jwt jwt) {
        Number userIdClaim = jwt.getClaim("userId");
        Long sellerId = userIdClaim.longValue();

        productService.deleteProduct(productId, sellerId);
        return ResponseEntity.ok("Product deleted successfully.");
    }

    @PostMapping(value = "/with-images", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ProductResponseDTO> addProductWithImage(@RequestPart("product") String productJson,
        @RequestPart("image1") MultipartFile image1, 
        @RequestPart(value = "image2", required = false) MultipartFile image2,
        @RequestPart(value = "image3", required = false) MultipartFile image3,
        @AuthenticationPrincipal Jwt jwt) throws Exception {

            // JSON String ko DTO mein convert karna
            ProductRequestDTO productReqDTO = 
                    objectMapper.readValue(productJson, ProductRequestDTO.class);
            
            // DTO validation
            // Set<ConstraintViolation<ProductRequestDTO>> violations = validator.validate(productReqDTO); 
            
            // if (!violations.isEmpty()) {
            //     throw new ConstraintViolationException(violations);
            // }

            Number userIdClaim = jwt.getClaim("userId");
            Long sellerId = userIdClaim.longValue();

            ProductResponseDTO responseDTO = productService.addProductWithImage(
                productReqDTO, image1, image2, image3, sellerId);
            
            return ResponseEntity.status(HttpStatus.CREATED).body(responseDTO);
    }
    
    @GetMapping("/my-products/count")
    public ResponseEntity<Long> getMyProductsCount(@AuthenticationPrincipal Jwt jwt) {

        Number userIdClaim = jwt.getClaim("userId");
        Long sellerId = userIdClaim.longValue();
        Long totalProducts = productService.getTotalProducts(sellerId);
        return ResponseEntity.ok(totalProducts);
    }
}
