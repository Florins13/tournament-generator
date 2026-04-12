package com.tournament.match;

import com.tournament.base.BaseRepository;
import com.tournament.base.BaseService;
import com.tournament.match.payload.CreateMatchPayload;
import org.springframework.stereotype.Service;

@Service
public class MatchService extends BaseService<Match> {

    private final MatchRepository repository;

    public MatchService(MatchRepository repository) {
        this.repository = repository;
    }

    @Override
    public BaseRepository<Match> getRepository() {
        return repository;
    }

    public Match createMatch(CreateMatchPayload newMatch) {
        Match match = new Match(newMatch);
        return repository.save(match);
    }

}
