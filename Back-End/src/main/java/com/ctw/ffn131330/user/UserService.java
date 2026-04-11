package com.ctw.ffn131330.user;

import com.ctw.ffn131330.base.BaseRepository;
import com.ctw.ffn131330.base.BaseService;
import com.ctw.ffn131330.exceptions.GenericException;
import com.ctw.ffn131330.login.Login;
import com.ctw.ffn131330.match.Match;
import com.ctw.ffn131330.scoreStats.ScoreStats;
import com.ctw.ffn131330.user.payload.CreateUserRequest;
import com.ctw.ffn131330.user.payload.MatchSummaryResponse;
import com.ctw.ffn131330.user.payload.UpdateUserRequest;
import com.ctw.ffn131330.user.payload.UserResponse;
import com.ctw.ffn131330.utils.UserAuthDetails;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.CriteriaQuery;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import jakarta.transaction.Transactional;
import java.util.Arrays;
import java.util.List;

@Service
public class UserService extends BaseService<User> implements UserDetailsService {

    private static final String USER_NOT_FOUND = "username %s not found!";

    private final PasswordEncoder passwordEncoder;
    private final UserRepository userRepository;

    @PersistenceContext
    private EntityManager em;

    public UserService(PasswordEncoder passwordEncoder, UserRepository userRepository) {
        this.passwordEncoder = passwordEncoder;
        this.userRepository = userRepository;
    }

    @Override
    public BaseRepository<User> getRepository() {
        return userRepository;
    }

    // ---- DTO-returning methods for the controller ----

    public List<UserResponse> getAllUsers() {
        return super.getAll().stream().map(this::toResponse).toList();
    }

    public UserResponse getUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new GenericException.UserExceptions("User with id " + id + " not found"));
        return toResponse(user);
    }

    @Transactional
    public UserResponse createUser(CreateUserRequest request) {
        User user = new User();
        user.setName(request.name());
        user.setUserName(request.username());
        user.setPassword(passwordEncoder.encode(request.password()));
        user.setEmail(request.email());
        user.setUserRole(request.userRole());
        return toResponse(userRepository.save(user));
    }

    @Transactional
    public UserResponse updateUser(Long id, UpdateUserRequest request) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new GenericException.UserExceptions("User with id " + id + " not found"));
        user.setName(request.name());
        user.setEmail(request.email());
        return toResponse(userRepository.save(user));
    }

    public List<MatchSummaryResponse> getUserMatches(Long userId) {
        return getMatchByUsrId(userId).stream()
                .map(m -> new MatchSummaryResponse(
                        m.getId(), m.getGameType(), m.getMatchStatus(),
                        m.getScheduledDate(), m.getScoreTeamOne(), m.getScoreTeamTwo()))
                .toList();
    }

    private UserResponse toResponse(User user) {
        return new UserResponse(user.getId(), user.getName(), user.getUsername(), user.getEmail(), user.getUserRole());
    }

    // ---- Internal / security methods ----

    public List<Match> getMatchByUsrId(Long userId) {
        CriteriaBuilder cb = em.getCriteriaBuilder();
        CriteriaQuery<Match> queryMatches = cb.createQuery(Match.class);
        Root<ScoreStats> c = queryMatches.from(ScoreStats.class);
        Predicate user = cb.equal(c.get("user"), userId);
        queryMatches.select(c.get("match")).where(user);
        return em.createQuery(queryMatches).getResultList();
    }

    public void saveDefault() {
        User a = new User();
        a.setName("fatih");
        a.setUserName("fatihM");
        User b = new User();
        b.setName("nuno");
        b.setUserName("nunoR");
        User c = new User();
        c.setName("johny");
        c.setUserName("johnyB");
        c.setPassword(passwordEncoder.encode("randomPassword"));
        c.setUserRole(UserRole.ADMIN);
        User d = new User();
        d.setName("florin");
        d.setUserName("florinS");
        userRepository.saveAll(Arrays.asList(a, b, c, d));
    }

    public User check5chars(User usr) {
        if (usr.getName().length() < 5) {
            return userRepository.save(usr);
        } else if (usr.getName().length() < 6) {
            throw new GenericException.UserExceptions("USer lower then 5 char");
        } else if (usr.getName().length() == 7) {
            throw new RuntimeException("This is runtime");
        } else throw new GenericException.TestException("Test exception message");
    }

    public User getUserByUserName(String username) {
        return userRepository.findByUserName(username)
                .orElseThrow(() -> new UsernameNotFoundException(String.format(USER_NOT_FOUND, username)));
    }

    public User checkPassword(String username, String password) {
        User user = userRepository.findByUserName(username)
                .orElseThrow(() -> new UsernameNotFoundException(String.format(USER_NOT_FOUND, username)));
        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new GenericException.UserExceptions("password not correct");
        }
        return user;
    }

    public UserAuthDetails getAuthenticatedUser(Login loginCredentials, String token) {
        User user = checkPassword(loginCredentials.getUsername(), loginCredentials.getPassword());
        return new UserAuthDetails(user, SecurityContextHolder.getContext().getAuthentication().isAuthenticated(), token);
    }

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        return userRepository.findByUserName(username)
                .orElseThrow(() -> new UsernameNotFoundException(String.format(USER_NOT_FOUND, username)));
    }

    public void singUpUser(User user) {
        boolean userEmailExists = userRepository.findByEmail(user.getEmail()).isPresent();
        boolean userNameExists = userRepository.findByUserName(user.getUsername()).isPresent();
        if (userEmailExists || userNameExists) throw new IllegalStateException("Username or email already exists.");
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        userRepository.save(user);
    }
}
