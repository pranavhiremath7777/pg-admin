package com.pgplatform.modules.auth.dto;

import com.pgplatform.modules.user.Role;
import java.util.UUID;

public class AuthResponse {

    private String accessToken;
    private String tokenType = "Bearer";
    private UUID userId;
    private String fullName;
    private String phone;
    private String email;
    private Role role;
    private UUID organizationId;

    public AuthResponse() {}

    public AuthResponse(String accessToken, UUID userId, String fullName, String phone, String email, Role role, UUID organizationId) {
        this.accessToken = accessToken;
        this.userId = userId;
        this.fullName = fullName;
        this.phone = phone;
        this.email = email;
        this.role = role;
        this.organizationId = organizationId;
    }

    public String getAccessToken() { return accessToken; }
    public void setAccessToken(String accessToken) { this.accessToken = accessToken; }

    public String getTokenType() { return tokenType; }
    public void setTokenType(String tokenType) { this.tokenType = tokenType; }

    public UUID getUserId() { return userId; }
    public void setUserId(UUID userId) { this.userId = userId; }

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public Role getRole() { return role; }
    public void setRole(Role role) { this.role = role; }

    public UUID getOrganizationId() { return organizationId; }
    public void setOrganizationId(UUID organizationId) { this.organizationId = organizationId; }
}
