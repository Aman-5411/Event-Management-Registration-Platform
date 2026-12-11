package io.eventcraft.controller;

import io.eventcraft.dto.ApiResponse;
import io.eventcraft.dto.CreateEventRequest;
import io.eventcraft.dto.UpdateEventRequest;
import io.eventcraft.security.UserPrincipal;
import io.eventcraft.service.CSVExportService;
import io.eventcraft.service.EventService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/events")
@RequiredArgsConstructor
public class EventController {
    
    private final EventService eventService;
    private final CSVExportService csvExportService;
    
    @GetMapping
    public ResponseEntity<ApiResponse<Map<String, List<Map<String, Object>>>>> getEvents(
            @AuthenticationPrincipal UserPrincipal principal) {
        List<Map<String, Object>> events = eventService.getEventsByOrganization(principal.getUserId());
        return ResponseEntity.ok(ApiResponse.success(Map.of("events", events)));
    }
    
    @PostMapping
    public ResponseEntity<ApiResponse<Map<String, Object>>> createEvent(
            @Valid @RequestBody CreateEventRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        try {
            Map<String, Object> result = eventService.createEvent(request, principal.getUserId());
            String status = request.getStatus();
            String message = "PUBLISHED".equals(status) ? 
                "Event published successfully" : "Event saved as draft successfully";
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success(result, message));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getEvent(
            @PathVariable String id,
            @AuthenticationPrincipal UserPrincipal principal) {
        try {
            Map<String, Object> event = eventService.getEventById(id, principal.getUserId(), principal.getRole());
            return ResponseEntity.ok(ApiResponse.success(event));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ApiResponse.error(e.getMessage()));
        } catch (SecurityException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(ApiResponse.error(e.getMessage()));
        }
    }
    
    @PatchMapping("/{id}")
    public ResponseEntity<ApiResponse<Map<String, Object>>> updateEvent(
            @PathVariable String id,
            @RequestBody UpdateEventRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        try {
            Map<String, Object> result = eventService.updateEvent(id, request, principal.getUserId(), principal.getRole());
            return ResponseEntity.ok(ApiResponse.success(result, "Event updated successfully"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        } catch (SecurityException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(ApiResponse.error(e.getMessage()));
        }
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteEvent(
            @PathVariable String id,
            @AuthenticationPrincipal UserPrincipal principal) {
        try {
            eventService.deleteEvent(id, principal.getUserId(), principal.getRole());
            return ResponseEntity.ok(ApiResponse.success(null, "Event deleted successfully"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ApiResponse.error(e.getMessage()));
        } catch (SecurityException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(ApiResponse.error(e.getMessage()));
        }
    }
    
    @GetMapping("/{id}/registrations")
    public ResponseEntity<ApiResponse<Map<String, List<Map<String, Object>>>>> getRegistrations(
            @PathVariable String id,
            @AuthenticationPrincipal UserPrincipal principal) {
        try {
            List<Map<String, Object>> registrations = eventService.getEventRegistrations(id, principal.getUserId(), principal.getRole());
            return ResponseEntity.ok(ApiResponse.success(Map.of("registrations", registrations)));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ApiResponse.error(e.getMessage()));
        } catch (SecurityException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(ApiResponse.error(e.getMessage()));
        }
    }
    
    @GetMapping("/{id}/export")
    public ResponseEntity<?> exportRegistrations(
            @PathVariable String id,
            @AuthenticationPrincipal UserPrincipal principal) {
        try {
            byte[] csvData = csvExportService.exportEventRegistrations(id, principal.getUserId(), principal.getRole());
            
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(new MediaType("text", "csv"));
            headers.setContentDispositionFormData("attachment", csvExportService.getFilename(id));
            
            return ResponseEntity.ok()
                    .headers(headers)
                    .body(csvData);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ApiResponse.error(e.getMessage()));
        } catch (SecurityException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(ApiResponse.error(e.getMessage()));
        }
    }
}
