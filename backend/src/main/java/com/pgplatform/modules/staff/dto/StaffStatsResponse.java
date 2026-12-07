package com.pgplatform.modules.staff.dto;

public class StaffStatsResponse {

    private long total;
    private long maintenance;
    private long housekeeping;
    private long security;
    private long cookMess;
    private long other;
    private long available;
    private long working;
    private long onDuty;
    private long onLeave;

    public StaffStatsResponse() {}

    public StaffStatsResponse(long total, long maintenance, long housekeeping, long security, long cookMess,
                              long other, long available, long working, long onDuty, long onLeave) {
        this.total = total;
        this.maintenance = maintenance;
        this.housekeeping = housekeeping;
        this.security = security;
        this.cookMess = cookMess;
        this.other = other;
        this.available = available;
        this.working = working;
        this.onDuty = onDuty;
        this.onLeave = onLeave;
    }

    public long getTotal() { return total; }
    public void setTotal(long total) { this.total = total; }

    public long getMaintenance() { return maintenance; }
    public void setMaintenance(long maintenance) { this.maintenance = maintenance; }

    public long getHousekeeping() { return housekeeping; }
    public void setHousekeeping(long housekeeping) { this.housekeeping = housekeeping; }

    public long getSecurity() { return security; }
    public void setSecurity(long security) { this.security = security; }

    public long getCookMess() { return cookMess; }
    public void setCookMess(long cookMess) { this.cookMess = cookMess; }

    public long getOther() { return other; }
    public void setOther(long other) { this.other = other; }

    public long getAvailable() { return available; }
    public void setAvailable(long available) { this.available = available; }

    public long getWorking() { return working; }
    public void setWorking(long working) { this.working = working; }

    public long getOnDuty() { return onDuty; }
    public void setOnDuty(long onDuty) { this.onDuty = onDuty; }

    public long getOnLeave() { return onLeave; }
    public void setOnLeave(long onLeave) { this.onLeave = onLeave; }
}
