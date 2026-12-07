package com.pgplatform.modules.staff.dto;

import jakarta.validation.constraints.NotBlank;

public class UpdateStaffStatusRequest {

    @NotBlank(message = "Status is required")
    private String status;

    public UpdateStaffStatusRequest() {}

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
