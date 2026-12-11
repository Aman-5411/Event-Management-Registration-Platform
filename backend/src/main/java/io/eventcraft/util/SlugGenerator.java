package io.eventcraft.util;

import io.eventcraft.repository.EventRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.text.Normalizer;
import java.util.Locale;
import java.util.regex.Pattern;

@Component
@RequiredArgsConstructor
public class SlugGenerator {
    
    private final EventRepository eventRepository;
    private static final Pattern NON_LATIN = Pattern.compile("[^\\w-]");
    private static final Pattern WHITESPACE = Pattern.compile("[\\s]");
    
    public String generateUniqueSlug(String input) {
        String baseSlug = toSlug(input);
        
        if (eventRepository.findBySlug(baseSlug).isEmpty()) {
            return baseSlug;
        }
        
        Long count = eventRepository.countBySlugPattern(baseSlug + "%");
        return baseSlug + "-" + (count + 1);
    }
    
    private String toSlug(String input) {
        String noWhitespace = WHITESPACE.matcher(input).replaceAll("-");
        String normalized = Normalizer.normalize(noWhitespace, Normalizer.Form.NFD);
        String slug = NON_LATIN.matcher(normalized).replaceAll("");
        return slug.toLowerCase(Locale.ENGLISH)
                .replaceAll("^-+|-+$", "")
                .replaceAll("-+", "-");
    }
}
