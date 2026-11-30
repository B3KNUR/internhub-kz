package kz.internhub.service;

import kz.internhub.dto.AuthResponse;
import kz.internhub.dto.LoginRequest;
import kz.internhub.dto.RegisterRequest;
import kz.internhub.exception.UnauthorizedException;
import kz.internhub.model.User;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final UserService userService;
    private final TokenService tokenService;
    private final PasswordEncoder passwordEncoder;

    public AuthService(UserService userService, TokenService tokenService, PasswordEncoder passwordEncoder) {
        this.userService = userService;
        this.tokenService = tokenService;
        this.passwordEncoder = passwordEncoder;
    }

    public AuthResponse register(RegisterRequest request) {
        User user = userService.createStudent(
                request.fullName(), request.email(), request.password(), request.major());
        return toResponse(user);
    }

    public AuthResponse login(LoginRequest request) {
        // The same message for an unknown email and a wrong password, so accounts cannot be probed
        User user = userService.findByEmail(request.email())
                .filter(found -> passwordEncoder.matches(request.password(), found.getPasswordHash()))
                .orElseThrow(() -> new UnauthorizedException("Invalid email or password"));
        return toResponse(user);
    }

    private AuthResponse toResponse(User user) {
        return new AuthResponse(tokenService.createToken(user), user.getRole(), user.getFullName());
    }
}
