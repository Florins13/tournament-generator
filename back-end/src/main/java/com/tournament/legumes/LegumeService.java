package com.tournament.legumes;

import com.tournament.base.BaseRepository;
import com.tournament.base.BaseService;
import com.tournament.legumes.payload.LegumeRequest;
import com.tournament.legumes.payload.LegumeResponse;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class LegumeService extends BaseService<Legume>  {
    private final LegumeRepository legumeRepository;

    public LegumeService(LegumeRepository legumeRepository) {
        this.legumeRepository = legumeRepository;
    }
    @Override
    public BaseRepository<Legume> getRepository() {
        return legumeRepository;
    }


    public List<Legume> getAllLegumes() {
        return super.getAll();
    }

    public List<Legume> getAllLegumesRepo(){
        return legumeRepository.findAll();
    }

    public LegumeResponse createLegume(LegumeRequest legume) {
        Legume legumeEntity = new Legume(legume.name(), legume.description(), legume.price(), legume.legumeType());
        return toResponse(this.legumeRepository.save(legumeEntity));
    }

    public LegumeResponse toResponse(Legume legume) {
        return new LegumeResponse(legume.getId(), legume.getName(), legume.getDescription(), legume.getPrice(), legume.getLegumeType());
    }


    public LegumeResponse update(Long id, LegumeRequest legumeRequest) {
        Legume legume = legumeRepository.findById(id).orElseThrow(() -> new RuntimeException("Legume not found with id: " + legumeRequest.id()));
        legume.setName(legumeRequest.name());
        legume.setDescription(legumeRequest.description());
        legume.setPrice(legumeRequest.price());
        legume.setLegumeType(legumeRequest.legumeType());

        return toResponse(this.legumeRepository.save(legume));
    }
}
