package com.mailapp.mailsystem.scheduler;

import com.mailapp.mailsystem.job.Job;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class TrashCleanupScheduler {

    private final Job cleanupJob;

    public TrashCleanupScheduler(Job cleanupJob) {
        this.cleanupJob = cleanupJob;
    }

    @Scheduled(cron = "0 * * * * ?")
    public void runDailyCleanup() {
        cleanupJob.execute();
    }
}
