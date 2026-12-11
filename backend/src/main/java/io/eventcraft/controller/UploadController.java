package io.eventcraft.controller;

import io.eventcraft.dto.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.*;

@RestController
@RequiredArgsConstructor
public class UploadController {
    
    private static final long MAX_FILE_SIZE = 2 * 1024 * 1024;
    private static final Set<String> ALLOWED_TYPES = Set.of(
        "image/jpeg", "image/png", "image/webp", "application/pdf"
    );
    
    @PostMapping("/api/upload")
    public ResponseEntity<ApiResponse<Map<String, Object>>> uploadFile(
            @RequestParam("file") MultipartFile file) {
        return handleUpload(file);
    }
    
    @PostMapping("/api/public/upload")
    public ResponseEntity<ApiResponse<Map<String, Object>>> publicUploadFile(
            @RequestParam("file") MultipartFile file) {
        return handleUpload(file);
    }
    
    private ResponseEntity<ApiResponse<Map<String, Object>>> handleUpload(MultipartFile file) {
        try {
            if (file.isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error("No file uploaded"));
            }
            
            if (file.getSize() > MAX_FILE_SIZE) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error("File size exceeds 2MB limit"));
            }
            
            String contentType = file.getContentType();
            if (contentType == null || !ALLOWED_TYPES.contains(contentType)) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error("File type not allowed. Only images (JPEG, PNG, WebP) and PDFs are supported."));
            }
            
            byte[] fileBytes = file.getBytes();
            String base64 = Base64.getEncoder().encodeToString(fileBytes);
            String dataUrl = "data:" + contentType + ";base64," + base64;
            
            Map<String, Object> response = new HashMap<>();
            response.put("url", dataUrl);
            response.put("filename", file.getOriginalFilename());
            response.put("size", file.getSize());
            response.put("type", contentType);
            
            return ResponseEntity.ok(ApiResponse.success(response, "File uploaded successfully"));
            
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("File upload failed: " + e.getMessage()));
        }
    }
}
