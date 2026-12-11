package io.eventcraft.util;

import java.util.List;
import java.util.Map;

public class DefaultConfigs {
    
    public static Map<String, Object> getDefaultLandingConfig() {
        return Map.of(
            "template", "editorial-classic",
            "theme", Map.of(
                "primaryColor", "#0F5132",
                "secondaryColor", "#C8553D",
                "fontHeading", "Plus Jakarta Sans",
                "fontBody", "Inter"
            ),
            "hero", Map.of(
                "heading", "Your Event Name",
                "subtitle", "Join us for an unforgettable experience",
                "description", "Discover, learn, and connect with industry leaders.",
                "highlights", List.of("Expert Speakers", "Networking", "Hands-on Workshops")
            ),
            "sections", List.of(
                Map.of(
                    "id", "about-1",
                    "type", "about",
                    "title", "About the Event",
                    "visible", true,
                    "order", 0,
                    "content", Map.of("text", "Learn more about this amazing event.")
                ),
                Map.of(
                    "id", "venue-1",
                    "type", "venue",
                    "title", "Venue Details",
                    "visible", true,
                    "order", 1,
                    "content", Map.of("address", "Event Venue")
                ),
                Map.of(
                    "id", "contact-1",
                    "type", "contact",
                    "title", "Contact Information",
                    "visible", true,
                    "order", 2,
                    "content", Map.of("email", "contact@event.com", "phone", "+1 (555) 000-0000")
                )
            )
        );
    }
    
    public static List<Map<String, Object>> getDefaultFormSchema() {
        return List.of(
            Map.of(
                "id", "name",
                "type", "short_text",
                "label", "Full Name",
                "placeholder", "Enter your full name",
                "required", true,
                "order", 0,
                "validation", Map.of("required", true, "minLength", 2)
            ),
            Map.of(
                "id", "email",
                "type", "email",
                "label", "Email Address",
                "placeholder", "you@example.com",
                "required", true,
                "order", 1,
                "validation", Map.of("required", true)
            ),
            Map.of(
                "id", "phone",
                "type", "phone",
                "label", "Phone Number",
                "placeholder", "+1 (555) 000-0000",
                "required", true,
                "order", 2,
                "validation", Map.of("required", true)
            )
        );
    }
}
