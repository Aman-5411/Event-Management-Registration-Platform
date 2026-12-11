package io.eventcraft.dto;

import lombok.Data;

import java.util.List;
import java.util.Map;

@Data
public class UpdateEventRequest {
    private String name;
    private String description;
    private String category;
    private String eventDate;
    private String startTime;
    private String endTime;
    private String mode;
    private String venue;
    private String organizerName;
    private String contactEmail;
    private String contactPhone;
    private Integer maxCapacity;
    private String regStartDate;
    private String regEndDate;
    private String bannerUrl;
    private String logoUrl;
    private String promoVideoUrl;
    private List<String> galleryUrls;
    private String status;
    private Map<String, Object> landingConfig;
    private List<Map<String, Object>> formSchema;
    private List<TicketCategoryUpdate> ticketCategories;
    
    @Data
    public static class TicketCategoryUpdate {
        private String name;
        private String description;
        private Integer quantity;
        private Integer sortOrder;
    }
}
