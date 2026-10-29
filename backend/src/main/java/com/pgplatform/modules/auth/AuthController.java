package com.pgplatform.modules.auth;

import com.pgplatform.common.api.ApiResponse;
import com.pgplatform.modules.auth.dto.AuthResponse;
import com.pgplatform.modules.auth.dto.LoginRequest;
import com.pgplatform.modules.auth.dto.RegisterOwnerRequest;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register-owner")
    public ResponseEntity<ApiResponse<AuthResponse>> registerOwner(@Valid @RequestBody RegisterOwnerRequest request) {
        AuthResponse response = authService.registerOwner(request);
        return ResponseEntity.ok(ApiResponse.success("Organization and Owner registered successfully", response));
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<AuthResponse>> login(@Valid @RequestBody LoginRequest request) {
        AuthResponse response = authService.login(request);
        return ResponseEntity.ok(ApiResponse.success("Login successful", response));
    }
}
