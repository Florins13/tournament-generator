package com.tournament;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication(scanBasePackages = "com.tournament")
public class TournamentGeneratorApplication {

    public static void main(String[] args) {
        SpringApplication.run(TournamentGeneratorApplication.class, args);
    }
}
