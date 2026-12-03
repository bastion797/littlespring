package app.littlespring;

import android.content.Context;
import androidx.annotation.NonNull;
import androidx.work.ExistingPeriodicWorkPolicy;
import androidx.work.PeriodicWorkRequest;
import androidx.work.WorkManager;
import androidx.work.Worker;
import androidx.work.WorkerParameters;
import java.util.concurrent.TimeUnit;

/** Runs about every 15 minutes in the background (Android decides the exact timing) to save step counts. */
public class StepWorker extends Worker {
    public StepWorker(@NonNull Context ctx, @NonNull WorkerParameters params) {
        super(ctx, params);
    }

    @NonNull
    @Override
    public Result doWork() {
        Float c = StepStore.readOnce(getApplicationContext(), 8000);
        if (c != null) StepStore.record(getApplicationContext(), c);
        LsWidget.refresh(getApplicationContext());
        return Result.success();
    }

    public static void schedule(Context ctx) {
        PeriodicWorkRequest req = new PeriodicWorkRequest.Builder(StepWorker.class, 15, TimeUnit.MINUTES).build();
        WorkManager.getInstance(ctx).enqueueUniquePeriodicWork("ls-steps", ExistingPeriodicWorkPolicy.KEEP, req);
    }
}
