package io.eventcraft.service;

import io.eventcraft.model.Event;
import io.eventcraft.model.Registration;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.time.format.DateTimeFormatter;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {
    
    private final JavaMailSender mailSender;
    
    @Value("${app.smtp.from}")
    private String fromEmail;
    
    @Value("${app.url}")
    private String appUrl;
    
    @Async
    public void sendConfirmationEmailAsync(Registration registration, Event event) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(registration.getParticipantEmail());
            message.setSubject("Registration Confirmed - " + event.getName());
            
            String eventDate = event.getEventDate().format(DateTimeFormatter.ofPattern("MMMM dd, yyyy"));
            String confirmationUrl = appUrl + "/event/" + event.getSlug() + "/confirmation/" + registration.getRegistrationCode();
            
            String body = String.format(
                "Hi %s,\n\n" +
                "Thank you for registering for %s!\n\n" +
                "Event Details:\n" +
                "Date: %s\n" +
                "Time: %s - %s\n" +
                "Location: %s\n\n" +
                "Your Registration Code: %s\n\n" +
                "View your ticket: %s\n\n" +
                "If you have any questions, please contact us at %s\n\n" +
                "See you at the event!\n\n" +
                "Best regards,\n" +
                "%s",
                registration.getParticipantName(),
                event.getName(),
                eventDate,
                event.getStartTime(),
                event.getEndTime(),
                event.getVenue() != null ? event.getVenue() : "Online",
                registration.getRegistrationCode(),
                confirmationUrl,
                event.getContactEmail(),
                event.getOrganizerName()
            );
            
            message.setText(body);
            
            mailSender.send(message);
            log.info("Confirmation email sent to {}", registration.getParticipantEmail());
            
        } catch (Exception e) {
            log.error("Failed to send confirmation email: {}", e.getMessage());
        }
    }
}
