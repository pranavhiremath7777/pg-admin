package com.pgplatform.security;

import com.pgplatform.modules.user.AppUser;
import com.pgplatform.modules.user.UserRepository;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
public class CustomUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;

    public CustomUserDetailsService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Override
    public UserDetails loadUserByUsername(String phoneOrEmail) throws UsernameNotFoundException {
        AppUser user = userRepository.findByPhoneOrEmail(phoneOrEmail, phoneOrEmail)
                .orElseThrow(() -> new UsernameNotFoundException("User not found with phone/email: " + phoneOrEmail));

        return UserPrincipal.create(user);
    }

    public UserDetails loadUserById(UUID id) {
        UUID nonNullId = java.util.Objects.requireNonNull(id);
        AppUser user = userRepository.findById(nonNullId)
                .orElseThrow(() -> new UsernameNotFoundException("User not found with ID: " + id));

        return UserPrincipal.create(user);
    }
}
