package io.eventcraft.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Data
public class CreateEventRequest {
    @NotBlank(message = "Name is required")
    @Size(min = 3, message = "Name must be at least 3 characters")
    private String name;
    
    @NotBlank(message = "Description is required")
    @Size(min = 10, message = "Description must be at least 10 characters")
    private String description;
    
    @NotBlank(message = "Category is required")
    private String category;
    
    @NotNull(message = "Event date is required")
    private String eventDate;
    
    @NotBlank(message = "Start time is required")
    private String startTime;
    
    @NotBlank(message = "End time is required")
    private String endTime;
    
    @NotBlank(message = "Mode is required")
    private String mode;
    
    private String venue;
    
    @NotBlank(message = "Organizer name is required")
    private String organizerName;
    
    @NotBlank(message = "Contact email is required")
    @Email(message = "Invalid email format")
    private String contactEmail;
    
    @NotBlank(message = "Contact phone is required")
    private String contactPhone;
    
    @NotNull(message = "Max capacity is required")
    @Min(value = 1, message = "Max capacity must be at least 1")
    private Integer maxCapacity;
    
    @NotNull(message = "Registration start date is required")
    private String regStartDate;
    
    @NotNull(message = "Registration end date is required")
    private String regEndDate;
    
    private String bannerUrl;
    private String logoUrl;
    private String promoVideoUrl;
    private List<String> galleryUrls;
    
    @NotNull(message = "At least one ticket category is required")
    @Size(min = 1, message = "At least one ticket category is required")
    private List<TicketCategoryRequest> ticketCategories;
    
    private String status;
    
    @Data
    public static class TicketCategoryRequest {
        @NotBlank(message = "Ticket category name is required")
        private String name;
        
        private String description;
        
        @NotNull(message = "Ticket quantity is required")
        @Min(value = 1, message = "Quantity must be at least 1")
        private Integer quantity;
        
        private Integer sortOrder;
    }
}
