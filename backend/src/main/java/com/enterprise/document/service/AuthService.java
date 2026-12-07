package com.enterprise.document.service;

import com.enterprise.document.config.JwtService;
import com.enterprise.document.dto.ChangePasswordRequest;
import com.enterprise.document.dto.LoginRequest;
import com.enterprise.document.dto.LoginResponse;
import com.enterprise.document.entity.User;
import com.enterprise.document.exception.BadRequestException;
import com.enterprise.document.exception.ResourceNotFoundException;
import com.enterprise.document.exception.UnauthorizedException;
import com.enterprise.document.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.Map;
import java.util.Collections;
import java.util.UUID;

import com.enterprise.document.dto.GoogleLoginRequest;
import com.enterprise.document.entity.Role;
import com.enterprise.document.entity.Department;
import com.enterprise.document.repository.DepartmentRepository;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier;
import com.google.api.client.http.javanet.NetHttpTransport;
import com.google.api.client.json.gson.GsonFactory;
import org.springframework.beans.factory.annotation.Value;


@Service
@RequiredArgsConstructor
public class AuthService {

    @Value("${app.google.client-id}")
    private String googleClientId;

    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final PasswordEncoder passwordEncoder;
    private final AuditLogService auditLogService;

    private final Map<String, String> resetTokens = new HashMap<>();

    public LoginResponse authenticate(LoginRequest request) {
        try {
            Authentication auth = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            request.getUsername(),
                            request.getPassword()
                    )
            );
            
            User user = (User) auth.getPrincipal();
            if (!user.isActive()) {
                throw new UnauthorizedException("User account is inactive. Please contact the administrator.");
            }
            
            String token = jwtService.generateToken(user);
            
            auditLogService.log(user, "LOGIN", "Successfully logged in from application");

            return LoginResponse.builder()
                    .token(token)
                    .id(user.getId())
                    .username(user.getUsername())
                    .email(user.getEmail())
                    .fullName(user.getFullName())
                    .role(user.getRole().name())
                    .departmentId(user.getDepartment() != null ? user.getDepartment().getId() : null)
                    .departmentName(user.getDepartment() != null ? user.getDepartment().getName() : "None")
                    .build();
        } catch (Exception e) {
            throw new UnauthorizedException("Invalid username or password");
        }
    }

    @Transactional
    public LoginResponse authenticateGoogleUser(GoogleLoginRequest request) {
        try {
            GoogleIdTokenVerifier verifier = new GoogleIdTokenVerifier.Builder(new NetHttpTransport(), new GsonFactory())
                    .setAudience(Collections.singletonList(googleClientId))
                    .build();

            GoogleIdToken idToken = verifier.verify(request.getIdToken());
            if (idToken == null) {
                throw new UnauthorizedException("Invalid Google ID Token");
            }

            GoogleIdToken.Payload payload = idToken.getPayload();
            String email = payload.getEmail();
            String fullName = (String) payload.get("name");

            if (email == null) {
                throw new UnauthorizedException("Google ID Token does not contain an email address");
            }

            User user = userRepository.findByEmail(email).orElseGet(() -> {
                // Auto-create user
                String username = email.contains("@") ? email.substring(0, email.indexOf("@")) : email;
                if (userRepository.findByUsername(username).isPresent()) {
                    username = username + "_" + UUID.randomUUID().toString().substring(0, 4);
                }

                // Default department: Administration or Engineering or first available
                Department defaultDept = departmentRepository.findAll().stream()
                        .filter(d -> d.getName().equalsIgnoreCase("Engineering") || d.getName().equalsIgnoreCase("Administration"))
                        .findFirst()
                        .orElseGet(() -> departmentRepository.findAll().stream().findFirst()
                                .orElseThrow(() -> new ResourceNotFoundException("No departments available in the system")));

                User newUser = User.builder()
                        .username(username)
                        .password(passwordEncoder.encode(UUID.randomUUID().toString()))
                        .email(email)
                        .fullName(fullName != null ? fullName : username)
                        .role(Role.EMPLOYEE)
                        .department(defaultDept)
                        .active(true)
                        .build();

                User savedUser = userRepository.save(newUser);
                auditLogService.log(savedUser, "AUTO_REGISTER", "Auto-created user via Google OAuth2");
                return savedUser;
            });

            if (!user.isActive()) {
                throw new UnauthorizedException("User account is inactive. Please contact the administrator.");
            }

            String token = jwtService.generateToken(user);
            auditLogService.log(user, "LOGIN", "Successfully logged in via Google OAuth2");

            return LoginResponse.builder()
                    .token(token)
                    .id(user.getId())
                    .username(user.getUsername())
                    .email(user.getEmail())
                    .fullName(user.getFullName())
                    .role(user.getRole().name())
                    .departmentId(user.getDepartment() != null ? user.getDepartment().getId() : null)
                    .departmentName(user.getDepartment() != null ? user.getDepartment().getName() : "None")
                    .build();

        } catch (UnauthorizedException e) {
            throw e;
        } catch (Exception e) {
            throw new UnauthorizedException("Google login failed: " + e.getMessage());
        }
    }

    @Transactional
    public void changePassword(User user, ChangePasswordRequest request) {
        if (!passwordEncoder.matches(request.getOldPassword(), user.getPassword())) {
            throw new BadRequestException("Current password does not match");
        }
        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
        auditLogService.log(user, "CHANGE_PASSWORD", "Successfully changed own password");
    }

    public String generateResetToken(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("No user found with email: " + email));
        
        String code = String.format("%08d", (int) (Math.random() * 100000000));
        resetTokens.put(email, code);
        
        auditLogService.log(user, "FORGOT_PASSWORD_REQUEST", "Requested temporary password reset token");
        System.out.println(">>> PASSWORD RESET TOKEN FOR " + email + " IS: " + code);
        return code;
    }

    @Transactional
    public void resetPassword(String email, String tempToken, String newPassword) {
        String savedToken = resetTokens.get(email);
        if (savedToken == null || !savedToken.equals(tempToken)) {
            throw new BadRequestException("Invalid or expired password reset token.");
        }
        
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("No user found with email: " + email));
        
        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);
        
        resetTokens.remove(email);
        auditLogService.log(user, "RESET_PASSWORD_COMPLETE", "Successfully reset password using token");
    }
}
