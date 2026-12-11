package io.eventcraft.config;

import io.eventcraft.model.*;
import io.eventcraft.repository.EventRepository;
import io.eventcraft.repository.OrganizationRepository;
import io.eventcraft.repository.RegistrationRepository;
import io.eventcraft.repository.TicketCategoryRepository;
import io.eventcraft.util.DefaultConfigs;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;

@Component
@Order(2)
@RequiredArgsConstructor
@Slf4j
public class DataSeeder implements CommandLineRunner {
    
    private final OrganizationRepository organizationRepository;
    private final EventRepository eventRepository;
    private final TicketCategoryRepository ticketCategoryRepository;
    private final RegistrationRepository registrationRepository;
    private final PasswordEncoder passwordEncoder;
    
    @Override
    @Transactional
    public void run(String... args) {
        log.info("Starting data seed...");
        
        seedDemoOrganization();
        seedAdminAccount();
        seedPublishedEvent();
        
        log.info("Data seed completed successfully!");
    }
    
    private void seedDemoOrganization() {
        if (organizationRepository.findByEmail("demo@novatech.org").isEmpty()) {
            Organization org = new Organization();
            org.setName("NovaTech Solutions");
            org.setEmail("demo@novatech.org");
            org.setPhone("+1-555-0123");
            org.setPasswordHash(passwordEncoder.encode("Demo@1234"));
            org.setDescription("Leading technology education and community events organization");
            org.setRole(UserRole.ORG);
            org.setIsActive(true);
            
            organizationRepository.save(org);
            log.info("Created Demo Organization: demo@novatech.org");
        }
    }
    
    private void seedAdminAccount() {
        if (organizationRepository.findByEmail("admin@eventcraft.io").isEmpty()) {
            Organization admin = new Organization();
            admin.setName("Platform Admin");
            admin.setEmail("admin@eventcraft.io");
            admin.setPhone("+1-555-9999");
            admin.setPasswordHash(passwordEncoder.encode("Admin@1234"));
            admin.setDescription("Platform Administrator");
            admin.setRole(UserRole.ADMIN);
            admin.setIsActive(true);
            
            organizationRepository.save(admin);
            log.info("Created Admin Account: admin@eventcraft.io");
        }
    }
    
    private void seedPublishedEvent() {
        if (eventRepository.findBySlug("novatech-summit-2026").isEmpty()) {
            Organization demoOrg = organizationRepository.findByEmail("demo@novatech.org")
                    .orElseThrow(() -> new RuntimeException("Demo organization not found"));
            
            Event event = new Event();
            event.setSlug("novatech-summit-2026");
            event.setName("NovaTech Summit 2026");
            event.setDescription("Join us for the most anticipated technology conference of the year. Connect with industry leaders, explore cutting-edge innovations, and shape the future of technology.");
            event.setCategory("Technology Conference");
            event.setEventDate(LocalDateTime.of(2026, 3, 15, 0, 0));
            event.setStartTime("09:00");
            event.setEndTime("18:00");
            event.setMode(EventMode.OFFLINE);
            event.setVenue("Grand Convention Center, 123 Tech Boulevard, San Francisco, CA 94105");
            event.setOrganizerName("NovaTech Solutions");
            event.setContactEmail("events@novatech.org");
            event.setContactPhone("+1-555-0123");
            event.setBannerUrl("/uploads/banner-summit.jpg");
            event.setLogoUrl("/uploads/logo-novatech.png");
            event.setPromoVideoUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ");
            event.setGalleryUrls(Arrays.asList("/uploads/gallery1.jpg", "/uploads/gallery2.jpg"));
            event.setMaxCapacity(500);
            event.setRegStartDate(LocalDateTime.of(2026, 1, 1, 0, 0));
            event.setRegEndDate(LocalDateTime.of(2026, 3, 10, 23, 59, 59));
            event.setStatus(EventStatus.PUBLISHED);
            event.setOrganizationId(demoOrg.getId());
            event.setLandingConfig(getFullLandingConfig());
            event.setFormSchema(getFullFormSchema());
            
            event = eventRepository.save(event);
            log.info("Created Published Event: novatech-summit-2026");
            
            seedTicketCategories(event.getId());
            seedSampleRegistrations(event.getId());
        }
    }
    
    private void seedTicketCategories(String eventId) {
        List<TicketCategory> categories = new ArrayList<>();
        
        TicketCategory general = new TicketCategory();
        general.setEventId(eventId);
        general.setName("General Admission");
        general.setDescription("Standard access to all sessions and networking areas");
        general.setQuantity(300);
        general.setRegisteredCount(0);
        general.setSortOrder(0);
        categories.add(general);
        
        TicketCategory student = new TicketCategory();
        student.setEventId(eventId);
        student.setName("Student Pass");
        student.setDescription("For students with valid ID");
        student.setQuantity(150);
        student.setRegisteredCount(0);
        student.setSortOrder(1);
        categories.add(student);
        
        TicketCategory vip = new TicketCategory();
        vip.setEventId(eventId);
        vip.setName("VIP Access");
        vip.setDescription("Premium seating, exclusive lounge, and speaker meet & greet");
        vip.setQuantity(50);
        vip.setRegisteredCount(0);
        vip.setSortOrder(2);
        categories.add(vip);
        
        ticketCategoryRepository.saveAll(categories);
        log.info("Created 3 Ticket Categories");
    }
    
    private void seedSampleRegistrations(String eventId) {
        List<TicketCategory> categories = ticketCategoryRepository.findByEventIdOrderBySortOrder(eventId);
        if (categories.isEmpty()) return;
        
        String[] names = {"Alice Johnson", "Bob Smith", "Carol Davis", "David Lee", "Emma Wilson"};
        
        for (int i = 0; i < names.length; i++) {
            Registration reg = new Registration();
            reg.setRegistrationCode("EVT-2026-" + String.format("%06d", 100000 + i));
            reg.setParticipantName(names[i]);
            reg.setParticipantEmail(names[i].toLowerCase().replace(" ", ".") + "@example.com");
            reg.setParticipantPhone("+1-555-100" + i);
            reg.setEventId(eventId);
            reg.setTicketCategoryId(categories.get(i % categories.size()).getId());
            
            Map<String, Object> responses = new HashMap<>();
            responses.put("fullName", names[i]);
            responses.put("email", names[i].toLowerCase().replace(" ", ".") + "@example.com");
            responses.put("phone", "+1-555-100" + i);
            responses.put("organization", "Sample Corp");
            responses.put("interests", Arrays.asList("AI & Machine Learning"));
            reg.setResponses(responses);
            
            registrationRepository.save(reg);
            
            TicketCategory category = categories.get(i % categories.size());
            category.setRegisteredCount(category.getRegisteredCount() + 1);
            ticketCategoryRepository.save(category);
        }
        
        log.info("Created 5 Sample Registrations");
    }
    
    private Map<String, Object> getFullLandingConfig() {
        return DefaultConfigs.getDefaultLandingConfig();
    }
    
    private List<Map<String, Object>> getFullFormSchema() {
        return Arrays.asList(
            Map.of(
                "id", "fullName",
                "type", "short_text",
                "label", "Full Name",
                "placeholder", "Enter your full name",
                "required", true,
                "order", 0,
                "validation", Map.of("minLength", 2)
            ),
            Map.of(
                "id", "email",
                "type", "email",
                "label", "Email Address",
                "placeholder", "your.email@example.com",
                "required", true,
                "order", 1
            ),
            Map.of(
                "id", "phone",
                "type", "phone",
                "label", "Phone Number",
                "placeholder", "+1-555-0000",
                "required", true,
                "order", 2
            ),
            Map.of(
                "id", "organization",
                "type", "short_text",
                "label", "Company/Organization",
                "placeholder", "Your company name",
                "required", false,
                "order", 3
            ),
            Map.of(
                "id", "interests",
                "type", "checkbox",
                "label", "Topics of Interest",
                "required", false,
                "order", 4,
                "options", Arrays.asList("AI & Machine Learning", "Web3 & Blockchain", "Cloud Computing")
            )
        );
    }
}
