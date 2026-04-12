package com.tournament.legumes;

import com.tournament.legumes.payload.LegumeRequest;
import com.tournament.legumes.payload.LegumeResponse;
import com.tournament.user.payload.UserResponse;
import jakarta.websocket.server.PathParam;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Controller
@RequestMapping("/legumes")
public class LegumeController {
    @Autowired
    private LegumeService legumeService;

    @GetMapping
    public ResponseEntity<List<Legume>> getAllLegumes(){
        return ResponseEntity.ok(legumeService.getAllLegumes());
    }

    @PostMapping
    public ResponseEntity<LegumeResponse> createLegume(@RequestBody LegumeRequest legume){
        return ResponseEntity.ok(legumeService.createLegume(legume));
    }

    @PatchMapping("/{id}")
    public ResponseEntity<LegumeResponse> updateLegume(@PathVariable Long id, @RequestBody LegumeRequest legume){
        return ResponseEntity.ok(legumeService.update(id, legume));
    }
}
