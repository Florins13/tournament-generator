package com.ctw.ffn131330.tournament;

import com.ctw.ffn131330.base.BaseRepository;
import com.ctw.ffn131330.base.BaseService;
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
