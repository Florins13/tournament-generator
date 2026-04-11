package com.ctw.ffn131330.scoreStats;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/scoreStats")
public class ScoreStatsController {

    private final ScoreStatsService scoreStatsService;

    public ScoreStatsController(ScoreStatsService scoreStatsService) {
        this.scoreStatsService = scoreStatsService;
    }
}
