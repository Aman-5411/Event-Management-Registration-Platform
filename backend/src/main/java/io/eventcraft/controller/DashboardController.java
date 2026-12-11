package io.eventcraft.controller;

import io.eventcraft.dto.ApiResponse;
import io.eventcraft.security.UserPrincipal;
import io.eventcraft.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {
    
    private final DashboardService dashboardService;
    
    @GetMapping
    public ResponseEntity<ApiResponse<Map<String, Object>>> getDashboard(
            @AuthenticationPrincipal UserPrincipal principal) {
        Map<String, Object> dashboard = dashboardService.getDashboardData(principal.getUserId());
        return ResponseEntity.ok(ApiResponse.success(dashboard));
    }
}
