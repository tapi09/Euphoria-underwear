package com.euphoria;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
public class EuphoriaUnderwearApplication {
    
    public static void main(String[] args) {
        SpringApplication.run(EuphoriaUnderwearApplication.class, args);
    }
}
