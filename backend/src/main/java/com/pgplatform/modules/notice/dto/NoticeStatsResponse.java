package com.pgplatform.modules.notice.dto;

public class NoticeStatsResponse {

    private long totalNotices;
    private long pinnedNotices;
    private long urgentNotices;

    public NoticeStatsResponse() {}

    public NoticeStatsResponse(long totalNotices, long pinnedNotices, long urgentNotices) {
        this.totalNotices = totalNotices;
        this.pinnedNotices = pinnedNotices;
        this.urgentNotices = urgentNotices;
    }

    public long getTotalNotices() { return totalNotices; }
    public void setTotalNotices(long totalNotices) { this.totalNotices = totalNotices; }

    public long getPinnedNotices() { return pinnedNotices; }
    public void setPinnedNotices(long pinnedNotices) { this.pinnedNotices = pinnedNotices; }

    public long getUrgentNotices() { return urgentNotices; }
    public void setUrgentNotices(long urgentNotices) { this.urgentNotices = urgentNotices; }
}
