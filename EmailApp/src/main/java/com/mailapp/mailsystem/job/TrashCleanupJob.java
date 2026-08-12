package com.mailapp.mailsystem.job;

import com.mailapp.mailsystem.policy.CleanupPolicy;
import org.springframework.stereotype.Component;

@Component
public class TrashCleanupJob implements Job {

    private final CleanupPolicy cleanupPolicy;

    public TrashCleanupJob(CleanupPolicy cleanupPolicy) {
        this.cleanupPolicy = cleanupPolicy;
    }

    @Override
    public void execute() {
        cleanupPolicy.cleanup();
    }
}
