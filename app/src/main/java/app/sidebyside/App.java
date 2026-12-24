package app.sidebyside;

import android.app.Activity;
import android.app.Application;
import android.os.Bundle;
import android.os.SystemClock;

/** Knows whether any of the app's screens are in use, so an update never closes the app under your fingers. */
public final class App extends Application implements Application.ActivityLifecycleCallbacks {
    static volatile int showing; static volatile long left;

    @Override public void onCreate() { super.onCreate(); registerActivityLifecycleCallbacks(this); SelfUpdate.schedule(this); }
    @Override public void onActivityStarted(Activity a) { showing++; }
    @Override public void onActivityStopped(Activity a) { showing--; left = SystemClock.elapsedRealtime(); }
    @Override public void onActivityCreated(Activity a, Bundle b) { }
    @Override public void onActivityResumed(Activity a) { }
    @Override public void onActivityPaused(Activity a) { }
    @Override public void onActivitySaveInstanceState(Activity a, Bundle b) { }
    @Override public void onActivityDestroyed(Activity a) { }
    /** Ten minutes since the last screen closed. Less than that and you may only be in the camera or a file list. */
    static boolean idle() { return showing <= 0 && (left == 0 || SystemClock.elapsedRealtime() - left > 600000L); }
}
