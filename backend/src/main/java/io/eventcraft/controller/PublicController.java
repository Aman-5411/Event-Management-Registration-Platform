package io.eventcraft.controller;

import io.eventcraft.dto.ApiResponse;
import io.eventcraft.dto.RegisterRequest;
import io.eventcraft.service.PublicEventService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/public")
@RequiredArgsConstructor
public class PublicController {
    
    private final PublicEventService publicEventService;
    
    @GetMapping("/events/{slug}")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getPublicEvent(@PathVariable String slug) {
        try {
            Map<String, Object> event = publicEventService.getPublicEventBySlug(slug);
            return ResponseEntity.ok(ApiResponse.success(event));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ApiResponse.error(e.getMessage()));
        } catch (SecurityException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(ApiResponse.error(e.getMessage()));
        }
    }
    
    @PostMapping("/events/{slug}/register")
    public ResponseEntity<ApiResponse<Map<String, Object>>> registerForEvent(
            @PathVariable String slug,
            @Valid @RequestBody RegisterRequest request) {
        try {
            Map<String, Object> result = publicEventService.registerForEvent(slug, request);
            return ResponseEntity.ok(ApiResponse.success(result, "Registration successful! Check your email for confirmation."));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Registration failed. Please try again."));
        }
    }
    
    @GetMapping("/registrations/{code}")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getRegistration(@PathVariable String code) {
        try {
            Map<String, Object> registration = publicEventService.getRegistrationByCode(code);
            return ResponseEntity.ok(ApiResponse.success(registration));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ApiResponse.error(e.getMessage()));
        }
    }
}
