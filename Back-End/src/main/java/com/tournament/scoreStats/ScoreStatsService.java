package com.tournament.scoreStats;

import com.tournament.base.BaseRepository;
import com.tournament.base.BaseService;
import org.springframework.stereotype.Service;

@Service
public class ScoreStatsService extends BaseService<ScoreStats> {

    private final ScoreStatsRepository repository;

    public ScoreStatsService(ScoreStatsRepository repository) {
        this.repository = repository;
    }

    @Override
    public BaseRepository<ScoreStats> getRepository() {
        return null;
    }
}
