package app.sidebyside;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Phones forget alarms when they restart, so set them again. */
public final class Boot extends BroadcastReceiver {
    @Override public void onReceive(Context c, Intent i) {
        String a = i.getAction();
        if (Intent.ACTION_BOOT_COMPLETED.equals(a) || Intent.ACTION_MY_PACKAGE_REPLACED.equals(a) || Intent.ACTION_TIME_CHANGED.equals(a) || Intent.ACTION_TIMEZONE_CHANGED.equals(a) || "android.app.action.SCHEDULE_EXACT_ALARM_PERMISSION_STATE_CHANGED".equals(a)) { if (Intent.ACTION_MY_PACKAGE_REPLACED.equals(a)) SelfUpdate.replaced(c); Alarms.arm(c); Widget.refresh(c); }
    }
}
