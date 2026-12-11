package io.eventcraft.service;

import io.eventcraft.dto.RegisterRequest;
import io.eventcraft.model.*;
import io.eventcraft.repository.EventRepository;
import io.eventcraft.repository.RegistrationRepository;
import io.eventcraft.repository.TicketCategoryRepository;
import io.eventcraft.util.DefaultConfigs;
import io.eventcraft.util.RegistrationCodeGenerator;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PublicEventService {
    
    private final EventRepository eventRepository;
    private final TicketCategoryRepository ticketCategoryRepository;
    private final RegistrationRepository registrationRepository;
    private final RegistrationCodeGenerator codeGenerator;
    private final EmailService emailService;
    
    public Map<String, Object> getPublicEventBySlug(String slug) {
        Event event = eventRepository.findBySlug(slug)
                .orElseThrow(() -> new IllegalArgumentException("Event not found"));
        
        if (event.getOrganization() == null || !event.getOrganization().getIsActive()) {
            throw new SecurityException("Event is not accessible");
        }
        
        if (event.getStatus() == EventStatus.DRAFT || 
            event.getStatus() == EventStatus.CANCELLED || 
            event.getStatus() == EventStatus.TAKEN_DOWN) {
            throw new SecurityException("Event is not accessible");
        }
        
        Map<String, Object> eventData = toPublicEventDTO(event);
        
        List<TicketCategory> categories = ticketCategoryRepository.findByEventIdOrderBySortOrder(event.getId());
        eventData.put("ticketCategories", categories.stream().map(this::toTicketCategoryDTO).collect(Collectors.toList()));
        
        Long totalReg = registrationRepository.countByEventId(event.getId());
        int remainingCapacity = event.getMaxCapacity() - totalReg.intValue();
        
        eventData.put("remainingCapacity", remainingCapacity);
        eventData.put("totalRegistrations", totalReg);
        eventData.put("registrationOpen", isRegistrationOpen(event, remainingCapacity, categories));
        eventData.put("_count", Map.of("registrations", totalReg));
        
        if (event.getLandingConfig() == null) {
            eventData.put("landingConfig", DefaultConfigs.getDefaultLandingConfig());
        }
        
        if (event.getFormSchema() == null) {
            eventData.put("formSchema", DefaultConfigs.getDefaultFormSchema());
        }
        
        return Map.of("event", eventData);
    }
    
    @Transactional
    public Map<String, Object> registerForEvent(String slug, RegisterRequest request) {
        Event event = eventRepository.findBySlug(slug)
                .orElseThrow(() -> new IllegalArgumentException("Event not found"));
        
        if (event.getStatus() != EventStatus.PUBLISHED) {
            throw new IllegalArgumentException("Event is not accepting registrations");
        }
        
        if (event.getOrganization() == null || !event.getOrganization().getIsActive()) {
            throw new IllegalArgumentException("Event is not accessible");
        }
        
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime regEnd = event.getRegEndDate();
        
        if (regEnd.getHour() == 0 && regEnd.getMinute() == 0 && regEnd.getSecond() == 0) {
            regEnd = regEnd.withHour(23).withMinute(59).withSecond(59);
        }
        
        if (now.isBefore(event.getRegStartDate()) || now.isAfter(regEnd)) {
            throw new IllegalArgumentException("Registration window is closed");
        }
        
        int reserved = ticketCategoryRepository.reserveSeat(request.getTicketCategoryId());
        
        if (reserved == 0) {
            throw new IllegalArgumentException("Selected ticket category just sold out. Please try another category.");
        }
        
        try {
            Registration registration = new Registration();
            registration.setRegistrationCode(codeGenerator.generateUniqueCode());
            registration.setParticipantName(request.getParticipantName());
            registration.setParticipantEmail(request.getParticipantEmail());
            registration.setParticipantPhone(request.getParticipantPhone());
            registration.setResponses(request.getResponses());
            registration.setEventId(event.getId());
            registration.setTicketCategoryId(request.getTicketCategoryId());
            
            registration = registrationRepository.save(registration);
            
            try {
                emailService.sendConfirmationEmailAsync(registration, event);
            } catch (Exception e) {
            }
            
            return Map.of(
                "registrationId", registration.getId(),
                "registrationCode", registration.getRegistrationCode(),
                "confirmationUrl", "/event/" + slug + "/confirmation/" + registration.getRegistrationCode()
            );
            
        } catch (Exception e) {
            ticketCategoryRepository.releaseSeat(request.getTicketCategoryId());
            throw new RuntimeException("Registration failed: " + e.getMessage());
        }
    }
    
    public Map<String, Object> getRegistrationByCode(String code) {
        Registration registration = registrationRepository.findByRegistrationCode(code)
                .orElseThrow(() -> new IllegalArgumentException("Registration not found"));
        
        Map<String, Object> regData = new HashMap<>();
        regData.put("id", registration.getId());
        regData.put("registrationCode", registration.getRegistrationCode());
        regData.put("participantName", registration.getParticipantName());
        regData.put("participantEmail", registration.getParticipantEmail());
        regData.put("participantPhone", registration.getParticipantPhone());
        regData.put("responses", registration.getResponses());
        regData.put("createdAt", registration.getCreatedAt());
        
        Event event = registration.getEvent();
        if (event != null) {
            Map<String, Object> eventData = new HashMap<>();
            eventData.put("id", event.getId());
            eventData.put("slug", event.getSlug());
            eventData.put("name", event.getName());
            eventData.put("description", event.getDescription());
            eventData.put("eventDate", event.getEventDate());
            eventData.put("startTime", event.getStartTime());
            eventData.put("endTime", event.getEndTime());
            eventData.put("mode", event.getMode().name());
            eventData.put("venue", event.getVenue());
            eventData.put("bannerUrl", event.getBannerUrl());
            eventData.put("logoUrl", event.getLogoUrl());
            eventData.put("organizerName", event.getOrganizerName());
            eventData.put("contactEmail", event.getContactEmail());
            eventData.put("contactPhone", event.getContactPhone());
            eventData.put("formSchema", event.getFormSchema());
            regData.put("event", eventData);
        }
        
        TicketCategory category = registration.getTicketCategory();
        if (category != null) {
            regData.put("ticketCategory", Map.of(
                "id", category.getId(),
                "name", category.getName(),
                "description", category.getDescription() != null ? category.getDescription() : ""
            ));
        }
        
        return Map.of("registration", regData);
    }
    
    private Map<String, Object> toPublicEventDTO(Event event) {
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
        
        if (event.getOrganization() != null) {
            map.put("organization", Map.of(
                "id", event.getOrganization().getId(),
                "name", event.getOrganization().getName(),
                "email", event.getOrganization().getEmail(),
                "isActive", event.getOrganization().getIsActive()
            ));
        }
        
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
    
    private boolean isRegistrationOpen(Event event, int remainingCapacity, List<TicketCategory> categories) {
        if (event.getStatus() != EventStatus.PUBLISHED) return false;
        
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime regEnd = event.getRegEndDate();
        
        if (regEnd.getHour() == 0 && regEnd.getMinute() == 0 && regEnd.getSecond() == 0) {
            regEnd = regEnd.withHour(23).withMinute(59).withSecond(59);
        }
        
        boolean inWindow = now.isAfter(event.getRegStartDate()) && now.isBefore(regEnd);
        boolean hasSeats = remainingCapacity > 0 && categories.stream()
                .anyMatch(c -> c.getRegisteredCount() < c.getQuantity());
        
        return inWindow && hasSeats;
    }
}
