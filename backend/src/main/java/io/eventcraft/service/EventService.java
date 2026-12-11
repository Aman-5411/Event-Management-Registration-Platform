package io.eventcraft.service;

import io.eventcraft.dto.CreateEventRequest;
import io.eventcraft.dto.UpdateEventRequest;
import io.eventcraft.model.*;
import io.eventcraft.repository.EventRepository;
import io.eventcraft.repository.OrganizationRepository;
import io.eventcraft.repository.RegistrationRepository;
import io.eventcraft.repository.TicketCategoryRepository;
import io.eventcraft.util.DefaultConfigs;
import io.eventcraft.util.SlugGenerator;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class EventService {
    
    private final EventRepository eventRepository;
    private final TicketCategoryRepository ticketCategoryRepository;
    private final RegistrationRepository registrationRepository;
    private final OrganizationRepository organizationRepository;
    private final SlugGenerator slugGenerator;
    
    public List<Map<String, Object>> getEventsByOrganization(String organizationId) {
        List<Event> events = eventRepository.findByOrganizationIdOrderByCreatedAtDesc(organizationId);
        return events.stream().map(this::toEventDTO).collect(Collectors.toList());
    }
    
    @Transactional
    public Map<String, Object> createEvent(CreateEventRequest request, String organizationId) {
        int totalTickets = request.getTicketCategories().stream()
                .mapToInt(CreateEventRequest.TicketCategoryRequest::getQuantity)
                .sum();
        
        if (totalTickets > request.getMaxCapacity()) {
            throw new IllegalArgumentException("Total ticket capacity exceeds event max capacity");
        }
        
        Event event = new Event();
        event.setSlug(slugGenerator.generateUniqueSlug(request.getName()));
        event.setName(request.getName());
        event.setDescription(request.getDescription());
        event.setCategory(request.getCategory());
        event.setEventDate(parseDateTime(request.getEventDate()));
        event.setStartTime(request.getStartTime());
        event.setEndTime(request.getEndTime());
        event.setMode(EventMode.valueOf(request.getMode()));
        event.setVenue(request.getVenue());
        event.setOrganizerName(request.getOrganizerName());
        event.setContactEmail(request.getContactEmail());
        event.setContactPhone(request.getContactPhone());
        event.setBannerUrl(request.getBannerUrl());
        event.setLogoUrl(request.getLogoUrl());
        event.setPromoVideoUrl(request.getPromoVideoUrl());
        event.setGalleryUrls(request.getGalleryUrls());
        event.setMaxCapacity(request.getMaxCapacity());
        event.setRegStartDate(parseDateTime(request.getRegStartDate()));
        event.setRegEndDate(parseDateTime(request.getRegEndDate()));
        event.setStatus(request.getStatus() != null ? EventStatus.valueOf(request.getStatus()) : EventStatus.DRAFT);
        event.setOrganizationId(organizationId);
        event.setLandingConfig(DefaultConfigs.getDefaultLandingConfig());
        event.setFormSchema(DefaultConfigs.getDefaultFormSchema());
        
        event = eventRepository.save(event);
        
        List<TicketCategory> categories = new ArrayList<>();
        for (int i = 0; i < request.getTicketCategories().size(); i++) {
            CreateEventRequest.TicketCategoryRequest tcReq = request.getTicketCategories().get(i);
            TicketCategory category = new TicketCategory();
            category.setEventId(event.getId());
            category.setName(tcReq.getName());
            category.setDescription(tcReq.getDescription());
            category.setQuantity(tcReq.getQuantity());
            category.setRegisteredCount(0);
            category.setSortOrder(tcReq.getSortOrder() != null ? tcReq.getSortOrder() : i);
            categories.add(category);
        }
        
        ticketCategoryRepository.saveAll(categories);
        event.setTicketCategories(categories);
        
        return Map.of("event", toEventDTO(event));
    }
    
    public Map<String, Object> getEventById(String eventId, String userId, String role) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new IllegalArgumentException("Event not found"));
        
        if (!"ADMIN".equals(role) && !event.getOrganizationId().equals(userId)) {
            throw new SecurityException("Access denied");
        }
        
        return Map.of("event", toEventDTO(event));
    }
    
    @Transactional
    public Map<String, Object> updateEvent(String eventId, UpdateEventRequest request, String userId, String role) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new IllegalArgumentException("Event not found"));
        
        if (!"ADMIN".equals(role) && !event.getOrganizationId().equals(userId)) {
            throw new SecurityException("Access denied");
        }
        
        if (request.getName() != null) event.setName(request.getName());
        if (request.getDescription() != null) event.setDescription(request.getDescription());
        if (request.getCategory() != null) event.setCategory(request.getCategory());
        if (request.getEventDate() != null) event.setEventDate(parseDateTime(request.getEventDate()));
        if (request.getStartTime() != null) event.setStartTime(request.getStartTime());
        if (request.getEndTime() != null) event.setEndTime(request.getEndTime());
        if (request.getMode() != null) event.setMode(EventMode.valueOf(request.getMode()));
        if (request.getVenue() != null) event.setVenue(request.getVenue());
        if (request.getOrganizerName() != null) event.setOrganizerName(request.getOrganizerName());
        if (request.getContactEmail() != null) event.setContactEmail(request.getContactEmail());
        if (request.getContactPhone() != null) event.setContactPhone(request.getContactPhone());
        if (request.getMaxCapacity() != null) event.setMaxCapacity(request.getMaxCapacity());
        if (request.getRegStartDate() != null) event.setRegStartDate(parseDateTime(request.getRegStartDate()));
        if (request.getRegEndDate() != null) event.setRegEndDate(parseDateTime(request.getRegEndDate()));
        if (request.getBannerUrl() != null) event.setBannerUrl(request.getBannerUrl());
        if (request.getLogoUrl() != null) event.setLogoUrl(request.getLogoUrl());
        if (request.getPromoVideoUrl() != null) event.setPromoVideoUrl(request.getPromoVideoUrl());
        if (request.getGalleryUrls() != null) event.setGalleryUrls(request.getGalleryUrls());
        if (request.getStatus() != null) event.setStatus(EventStatus.valueOf(request.getStatus()));
        if (request.getLandingConfig() != null) event.setLandingConfig(request.getLandingConfig());
        if (request.getFormSchema() != null) event.setFormSchema(request.getFormSchema());
        
        if (request.getTicketCategories() != null) {
            ticketCategoryRepository.deleteByEventId(eventId);
            
            List<TicketCategory> categories = new ArrayList<>();
            for (int i = 0; i < request.getTicketCategories().size(); i++) {
                UpdateEventRequest.TicketCategoryUpdate tcReq = request.getTicketCategories().get(i);
                TicketCategory category = new TicketCategory();
                category.setEventId(eventId);
                category.setName(tcReq.getName());
                category.setDescription(tcReq.getDescription());
                category.setQuantity(tcReq.getQuantity());
                category.setRegisteredCount(0);
                category.setSortOrder(tcReq.getSortOrder() != null ? tcReq.getSortOrder() : i);
                categories.add(category);
            }
            
            ticketCategoryRepository.saveAll(categories);
        }
        
        event = eventRepository.save(event);
        
        return Map.of("event", toEventDTO(event));
    }
    
    @Transactional
    public void deleteEvent(String eventId, String userId, String role) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new IllegalArgumentException("Event not found"));
        
        if (!"ADMIN".equals(role) && !event.getOrganizationId().equals(userId)) {
            throw new SecurityException("Access denied");
        }
        
        eventRepository.delete(event);
    }
    
    public List<Map<String, Object>> getEventRegistrations(String eventId, String userId, String role) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new IllegalArgumentException("Event not found"));
        
        if (!"ADMIN".equals(role) && !event.getOrganizationId().equals(userId)) {
            throw new SecurityException("Access denied");
        }
        
        List<Registration> registrations = registrationRepository.findByEventIdOrderByCreatedAtDesc(eventId);
        return registrations.stream().map(this::toRegistrationDTO).collect(Collectors.toList());
    }
    
    private Map<String, Object> toEventDTO(Event event) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", event.getId());
        map.put("slug", event.getSlug());
        map.put("name", event.getName());
        map.put("description", event.getDescription());
        map.put("category", event.getCategory());
        map.put("eventDate", event.getEventDate());
        map.put("startTime", event.getStartTime());
        map.put("endTime", event.getEndTime());
        map.put("mode", event.getMode().name());
        map.put("venue", event.getVenue());
        map.put("organizerName", event.getOrganizerName());
        map.put("contactEmail", event.getContactEmail());
        map.put("contactPhone", event.getContactPhone());
        map.put("bannerUrl", event.getBannerUrl());
        map.put("logoUrl", event.getLogoUrl());
        map.put("promoVideoUrl", event.getPromoVideoUrl());
        map.put("galleryUrls", event.getGalleryUrls());
        map.put("maxCapacity", event.getMaxCapacity());
        map.put("regStartDate", event.getRegStartDate());
        map.put("regEndDate", event.getRegEndDate());
        map.put("status", event.getStatus().name());
        map.put("landingConfig", event.getLandingConfig());
        map.put("formSchema", event.getFormSchema());
        map.put("createdAt", event.getCreatedAt());
        map.put("updatedAt", event.getUpdatedAt());
        
        if (event.getOrganization() != null) {
            map.put("organization", Map.of(
                "id", event.getOrganization().getId(),
                "name", event.getOrganization().getName(),
                "email", event.getOrganization().getEmail()
            ));
        }
        
        List<TicketCategory> categories = ticketCategoryRepository.findByEventIdOrderBySortOrder(event.getId());
        map.put("ticketCategories", categories.stream().map(this::toTicketCategoryDTO).collect(Collectors.toList()));
        
        Long regCount = registrationRepository.countByEventId(event.getId());
        map.put("_count", Map.of("registrations", regCount));
        
        return map;
    }
    
    private Map<String, Object> toTicketCategoryDTO(TicketCategory category) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", category.getId());
        map.put("name", category.getName());
        map.put("description", category.getDescription());
        map.put("quantity", category.getQuantity());
        map.put("registeredCount", category.getRegisteredCount());
        map.put("sortOrder", category.getSortOrder());
        map.put("remainingSeats", category.getQuantity() - category.getRegisteredCount());
        return map;
    }
    
    private Map<String, Object> toRegistrationDTO(Registration reg) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", reg.getId());
        map.put("registrationCode", reg.getRegistrationCode());
        map.put("participantName", reg.getParticipantName());
        map.put("participantEmail", reg.getParticipantEmail());
        map.put("participantPhone", reg.getParticipantPhone());
        map.put("responses", reg.getResponses());
        map.put("eventId", reg.getEventId());
        map.put("ticketCategoryId", reg.getTicketCategoryId());
        map.put("createdAt", reg.getCreatedAt());
        
        if (reg.getTicketCategory() != null) {
            map.put("ticketCategory", Map.of(
                "id", reg.getTicketCategory().getId(),
                "name", reg.getTicketCategory().getName(),
                "description", reg.getTicketCategory().getDescription() != null ? reg.getTicketCategory().getDescription() : ""
            ));
        }
        
        return map;
    }
    
    private LocalDateTime parseDateTime(String dateStr) {
        try {
            return LocalDateTime.parse(dateStr + "T00:00:00");
        } catch (Exception e) {
            return LocalDateTime.parse(dateStr);
        }
    }
}
