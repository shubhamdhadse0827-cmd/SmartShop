package com.smartshop.service;
import java.time.Instant;
import java.util.Base64;
import java.util.Map;
import java.util.Random;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

import javax.imageio.ImageIO;

import java.awt.Color;
import java.awt.Font;
import java.awt.Graphics2D;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;

import org.springframework.stereotype.Service;

@Service 
public class CaptchaService {
    private final Map<String, CaptchaData> captchaStore = new ConcurrentHashMap<>();
    private final Random random = new Random(); 

    private static class CaptchaData {
        String code;
        Instant expiry;

        CaptchaData(String code, Instant expiry) {
            this.code = code;
            this.expiry = expiry;
        }        
    }    

    public Map<String, String> generateCaptcha() throws Exception {
        String characters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
        StringBuilder captchaCode = new StringBuilder();

        for(int i=0; i<6; i++) {
            captchaCode.append(characters.charAt(random.nextInt(characters.length())));
        }
        
        String captchaId = UUID.randomUUID().toString();
        captchaStore.put(
            captchaId, new CaptchaData(
                captchaCode.toString(), 
                Instant.now().plusSeconds(120)
            )
        );

        BufferedImage image = new BufferedImage(180, 60, BufferedImage.TYPE_INT_RGB);
        Graphics2D graphics = image.createGraphics();
        graphics.setColor(Color.WHITE);
        graphics.fillRect(0, 0, 180, 60);
        graphics.setFont(new Font("Arial", Font.BOLD, 28));
        graphics.setColor(Color.BLACK);
        graphics.drawString(captchaCode.toString(), 25, 40);
        graphics.dispose();

        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        ImageIO.write(image, "png", outputStream);
        String base64Iamge = Base64.getEncoder().encodeToString(outputStream.toByteArray());

        return Map.of(
            "captchaId", captchaId, "captchaImage", "data:image/png;base64," + base64Iamge);
    }

    public boolean validateCaptcha(String captchaId, String enteredCode) {

        if(captchaId == null || enteredCode == null || enteredCode.isBlank()) {
            return false;
        }

        // Get and remove CAPTCHA from memory
        CaptchaData captchaData = captchaStore.remove(enteredCode);

        // Check CAPTCHA ID
        if(captchaData == null) {
            return false;
        }

        // Check CAPTCHA expiry
        if(!Instant.now().isBefore(captchaData.expiry)) {
            return false;
        }

        // Compare entered CAPTCHA
        return captchaData.code.equalsIgnoreCase(enteredCode.trim());
    }
}