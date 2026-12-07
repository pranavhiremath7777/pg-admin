package com.pgplatform.modules.complaint.dto;

public class UpdateComplaintStatusRequest {

    private String status;
    private String assignedTo;
    private String resolutionNotes;

    public UpdateComplaintStatusRequest() {}

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getAssignedTo() { return assignedTo; }
    public void setAssignedTo(String assignedTo) { this.assignedTo = assignedTo; }

    public String getResolutionNotes() { return resolutionNotes; }
    public void setResolutionNotes(String resolutionNotes) { this.resolutionNotes = resolutionNotes; }
}
