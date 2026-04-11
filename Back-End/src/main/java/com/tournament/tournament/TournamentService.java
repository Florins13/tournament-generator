package com.tournament.tournament;

import com.tournament.base.BaseRepository;
import com.tournament.base.BaseService;
import org.springframework.stereotype.Service;

@Service
public class TournamentService extends BaseService<Tournament> {

    private final TournamentRepository repository;

    public TournamentService(TournamentRepository repository) {
        this.repository = repository;
    }

    @Override
    public BaseRepository<Tournament> getRepository() {
        return repository;
    }

    public Tournament createTournament() {
        // TODO{create tournament}
        return null;
    }

}
