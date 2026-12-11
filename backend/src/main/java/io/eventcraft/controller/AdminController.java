package io.eventcraft.controller;

import io.eventcraft.dto.ApiResponse;
import io.eventcraft.service.AdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {
    
    private final AdminService adminService;
    
    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getAdminDashboard() {
        Map<String, Object> dashboard = adminService.getAdminDashboard();
        return ResponseEntity.ok(ApiResponse.success(dashboard));
    }
    
    @PatchMapping("/organizations/{id}")
    public ResponseEntity<ApiResponse<Map<String, Object>>> updateOrganization(
            @PathVariable String id,
            @RequestBody Map<String, Boolean> request) {
        try {
            Boolean isActive = request.get("isActive");
            Map<String, Object> result = adminService.updateOrganizationStatus(id, isActive);
            return ResponseEntity.ok(ApiResponse.success(
                    Map.of("organization", result.get("organization")),
                    (String) result.get("message")
            ));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ApiResponse.error(e.getMessage()));
        }
    }
    
    @PatchMapping("/events/{id}")
    public ResponseEntity<ApiResponse<Map<String, Object>>> updateEvent(
            @PathVariable String id,
            @RequestBody Map<String, String> request) {
        try {
            String status = request.get("status");
            Map<String, Object> result = adminService.updateEventStatus(id, status);
            return ResponseEntity.ok(ApiResponse.success(
                    Map.of("event", result.get("event")),
                    (String) result.get("message")
            ));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }
}
