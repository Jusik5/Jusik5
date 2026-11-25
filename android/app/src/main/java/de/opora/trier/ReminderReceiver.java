package de.opora.trier;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;

import org.json.JSONArray;
import org.json.JSONObject;

import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.Date;
import java.util.List;
import java.util.Locale;

/**
 * Раз в день (около 9:30) проверяет список дел, который приложение сохранило в настройках,
 * и показывает уведомление, если подошёл срок. Работает и когда приложение закрыто.
 */
public class ReminderReceiver extends BroadcastReceiver {
    static final String PREFS = "opora_reminders";
    static final String KEY = "data";
    private static final String CHANNEL = "deadlines";

    @Override
    public void onReceive(Context ctx, Intent intent) {
        if (Intent.ACTION_BOOT_COMPLETED.equals(intent.getAction())) {
            schedule(ctx);
            return;
        }
        show(ctx);
    }

    /** Поставить ежедневную проверку. Повторный вызов заменяет прежнюю. */
    static void schedule(Context ctx) {
        AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        Calendar c = Calendar.getInstance();
        c.set(Calendar.HOUR_OF_DAY, 9);
        c.set(Calendar.MINUTE, 30);
        c.set(Calendar.SECOND, 0);
        if (c.getTimeInMillis() <= System.currentTimeMillis()) c.add(Calendar.DAY_OF_YEAR, 1);
        PendingIntent pi = PendingIntent.getBroadcast(ctx, 1, new Intent(ctx, ReminderReceiver.class),
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        am.setInexactRepeating(AlarmManager.RTC_WAKEUP, c.getTimeInMillis(), AlarmManager.INTERVAL_DAY, pi);
    }

    private static void show(Context ctx) {
        SharedPreferences sp = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        String raw = sp.getString(KEY, null);
        if (raw == null) return;
        try {
            JSONObject data = new JSONObject(raw);
            JSONArray items = data.getJSONArray("items");
            String today = new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date());
            List<String> due = new ArrayList<>();
            for (int i = 0; i < items.length(); i++) {
                JSONObject it = items.getJSONObject(i);
                if (it.optString("from", "9999").compareTo(today) <= 0) due.add(it.getString("t"));
            }
            if (due.isEmpty()) return;

            NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm == null) return;
            if (Build.VERSION.SDK_INT >= 26) {
                nm.createNotificationChannel(new NotificationChannel(CHANNEL, "Сроки и напоминания", NotificationManager.IMPORTANCE_DEFAULT));
            }
            StringBuilder text = new StringBuilder(due.get(0));
            if (due.size() > 1) text.append(" · ").append(data.optString("more", "+")).append(" ").append(due.size() - 1);
            StringBuilder big = new StringBuilder();
            for (String t : due) big.append("• ").append(t).append("\n");

            Intent open = new Intent(ctx, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
            PendingIntent pi = PendingIntent.getActivity(ctx, 2, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(ctx, CHANNEL) : new Notification.Builder(ctx);
            b.setSmallIcon(R.drawable.ic_stat)
                    .setContentTitle(data.optString("title", "Опора"))
                    .setContentText(text.toString())
                    .setStyle(new Notification.BigTextStyle().bigText(big.toString().trim()))
                    .setContentIntent(pi)
                    .setAutoCancel(true);
            nm.notify(1, b.build());
        } catch (Exception ignored) {
            // повреждённые данные — просто не показываем уведомление
        }
    }
}
