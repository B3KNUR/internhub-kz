package kz.internhub.service;

import kz.internhub.exception.ConflictException;
import kz.internhub.exception.UnauthorizedException;
import kz.internhub.model.Major;
import kz.internhub.model.Role;
import kz.internhub.model.User;
import kz.internhub.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;
import java.util.Optional;

@Service
public class UserService {

    private static final Logger log = LoggerFactory.getLogger(UserService.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(readOnly = true)
    public Optional<User> findByEmail(String email) {
        return userRepository.findByEmail(normalizeEmail(email));
    }

    /** Returns the account behind a valid token. The account may be gone, for example after a data reset. */
    @Transactional(readOnly = true)
    public User getAuthenticatedUser(String email) {
        return findByEmail(email)
                .orElseThrow(() -> new UnauthorizedException("Account no longer exists"));
    }

    @Transactional
    public User createStudent(String fullName, String email, String password, Major major) {
        String normalizedEmail = normalizeEmail(email);
        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new ConflictException("Email is already registered");
        }
        return userRepository.save(new User(
                fullName, normalizedEmail, passwordEncoder.encode(password), major, Role.STUDENT));
    }

    @Transactional
    public void createAdminIfMissing(String fullName, String email, String password) {
        String normalizedEmail = normalizeEmail(email);
        Optional<User> existing = userRepository.findByEmail(normalizedEmail);
        if (existing.isPresent()) {
            if (existing.get().getRole() != Role.ADMIN) {
                log.warn("ADMIN_EMAIL belongs to a non-admin account, so no admin was created");
            }
            return;
        }
        userRepository.save(new User(
                fullName, normalizedEmail, passwordEncoder.encode(password), null, Role.ADMIN));
        log.info("Created the admin account");
    }

    private static String normalizeEmail(String email) {
        return email.strip().toLowerCase(Locale.ROOT);
    }
}
