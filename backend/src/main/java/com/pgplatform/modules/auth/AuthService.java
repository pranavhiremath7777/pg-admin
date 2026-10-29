package com.pgplatform.modules.auth;

import com.pgplatform.common.exception.BadRequestException;
import com.pgplatform.modules.auth.dto.AuthResponse;
import com.pgplatform.modules.auth.dto.LoginRequest;
import com.pgplatform.modules.auth.dto.RegisterOwnerRequest;
import com.pgplatform.modules.property.Organization;
import com.pgplatform.modules.property.OrganizationRepository;
import com.pgplatform.modules.user.AppUser;
import com.pgplatform.modules.user.Role;
import com.pgplatform.modules.user.UserRepository;
import com.pgplatform.security.JwtTokenProvider;
import com.pgplatform.security.UserPrincipal;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final OrganizationRepository organizationRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;

    public AuthService(AuthenticationManager authenticationManager,
                       UserRepository userRepository,
                       OrganizationRepository organizationRepository,
                       PasswordEncoder passwordEncoder,
                       JwtTokenProvider tokenProvider) {
        this.authenticationManager = authenticationManager;
        this.userRepository = userRepository;
        this.organizationRepository = organizationRepository;
        this.passwordEncoder = passwordEncoder;
        this.tokenProvider = tokenProvider;
    }

    @Transactional
    public AuthResponse registerOwner(RegisterOwnerRequest request) {
        if (userRepository.existsByPhone(request.getPhone())) {
            throw new BadRequestException("Phone number is already registered: " + request.getPhone());
        }
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("Email is already registered: " + request.getEmail());
        }

        // 1. Create Organization
        Organization organization = new Organization(
                request.getOrganizationName(),
                request.getEmail(),
                request.getPhone()
        );
        organization = organizationRepository.save(organization);

        // 2. Create Owner User
        AppUser owner = new AppUser(
                request.getFullName(),
                request.getEmail(),
                request.getPhone(),
                passwordEncoder.encode(request.getPassword()),
                Role.ORG_OWNER,
                organization
        );
        owner = userRepository.save(owner);

        // 3. Authenticate and Generate JWT
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getPhone(), request.getPassword())
        );
        SecurityContextHolder.getContext().setAuthentication(authentication);

        String jwt = tokenProvider.generateToken(authentication);

        return new AuthResponse(
                jwt,
                owner.getId(),
                owner.getFullName(),
                owner.getPhone(),
                owner.getEmail(),
                owner.getRole(),
                organization.getId()
        );
    }

    public AuthResponse login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getPhoneOrEmail(), request.getPassword())
        );
        SecurityContextHolder.getContext().setAuthentication(authentication);

        String jwt = tokenProvider.generateToken(authentication);
        UserPrincipal userPrincipal = (UserPrincipal) authentication.getPrincipal();

        return new AuthResponse(
                jwt,
                userPrincipal.getId(),
                userPrincipal.getFullName(),
                userPrincipal.getPhone(),
                userPrincipal.getEmail(),
                userPrincipal.getRole(),
                userPrincipal.getOrganizationId()
        );
    }
}
