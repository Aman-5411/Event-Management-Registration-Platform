package io.eventcraft;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
public class EventBackendApplication {
    public static void main(String[] args) {
        SpringApplication.run(EventBackendApplication.class, args);
    }
}
