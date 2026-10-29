package com.pgplatform.security;

import com.pgplatform.modules.user.AppUser;
import com.pgplatform.modules.user.Role;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.Collections;
import java.util.UUID;

public class UserPrincipal implements UserDetails {

    private final UUID id;
    private final String fullName;
    private final String phone;
    private final String email;
    private final String password;
    private final Role role;
    private final UUID organizationId;
    private final Collection<? extends GrantedAuthority> authorities;

    public UserPrincipal(UUID id, String fullName, String phone, String email, String password,
                         Role role, UUID organizationId, Collection<? extends GrantedAuthority> authorities) {
        this.id = id;
        this.fullName = fullName;
        this.phone = phone;
        this.email = email;
        this.password = password;
        this.role = role;
        this.organizationId = organizationId;
        this.authorities = authorities;
    }

    public static UserPrincipal create(AppUser user) {
        GrantedAuthority authority = new SimpleGrantedAuthority("ROLE_" + user.getRole().name());
        UUID orgId = user.getOrganization() != null ? user.getOrganization().getId() : null;

        return new UserPrincipal(
                user.getId(),
                user.getFullName(),
                user.getPhone(),
                user.getEmail(),
                user.getPasswordHash(),
                user.getRole(),
                orgId,
                Collections.singletonList(authority)
        );
    }

    public UUID getId() {
        return id;
    }

    public String getFullName() {
        return fullName;
    }

    public String getPhone() {
        return phone;
    }

    public String getEmail() {
        return email;
    }

    public Role getRole() {
        return role;
    }

    public UUID getOrganizationId() {
        return organizationId;
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return authorities;
    }

    @Override
    public String getPassword() {
        return password;
    }

    @Override
    public String getUsername() {
        return phone; // Primary username is phone number
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return true;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return true;
    }
}
