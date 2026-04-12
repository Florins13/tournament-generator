package com.tournament.user;

import com.tournament.base.BaseRepository;

import java.util.Optional;


public interface UserRepository extends BaseRepository<User> {
    Optional<User> findByUserName(String name);
    Optional<User> findByEmail(String email);
}
