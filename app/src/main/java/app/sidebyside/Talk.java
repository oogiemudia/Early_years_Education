package app.sidebyside;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/**
 * Counts back-and-forth and pauses in a conversation from loudness and pitch alone.
 * Sound goes in a twentieth of a second at a time and is thrown away. No words are understood.
 * Plain Java with no Android in it, so it can be tested on a computer.
 */
public final class Talk {
    static final int HOP = 20, MIN_UTT = 240, JOIN = 350, WAIT = 3000, REPLY = 5000;

    static final class Utt { long from, to; double pitch; boolean child; }

    private final int rate, hop, win;
    private final short[] buf;
    private int have;
    private long ms;
    private double floor = -1;
    private final List<Utt> utts = new ArrayList<Utt>();
    private final List<Double> pitches = new ArrayList<Double>();
    private long start = -1, lastVoice = -1;

    public Talk(int sampleRate) { rate = sampleRate; hop = rate * HOP / 1000; win = hop * 2; buf = new short[win]; }

    public void feed(short[] in, int n) {
        for (int i = 0; i < n; i++) {
            buf[have++] = in[i];
            if (have == win) { frame(); System.arraycopy(buf, hop, buf, 0, win - hop); have = win - hop; }
        }
    }

    private void frame() {
        ms += HOP;
        double e = 0;
        for (int i = 0; i < win; i++) e += (double) buf[i] * buf[i];
        double db = 10 * Math.log10(e / win + 1);
        if (floor < 0) floor = db;
        // follow quiet quickly and noise slowly, so a fan or a road becomes the background
        floor += (db < floor ? 0.2 : 0.004) * (db - floor);
        double p = db > Math.max(floor + 9, 28) ? pitch() : 0;
        if (p > 0) {
            if (start < 0) start = ms - HOP;
            lastVoice = ms; pitches.add(p);
        } else if (start >= 0 && ms - lastVoice > JOIN) close();
    }

    private void close() {
        if (start >= 0 && lastVoice - start >= MIN_UTT && pitches.size() >= 6) {
            Collections.sort(pitches);
            Utt u = new Utt(); u.from = start; u.to = lastVoice; u.pitch = pitches.get(pitches.size() / 2); utts.add(u);
        }
        start = -1; pitches.clear();
    }

    /** Voice pitch in hertz from autocorrelation, or 0 when this isn't a voice. */
    private double pitch() {
        int lo = rate / 520, hi = Math.min(rate / 75, hop);
        double[] r = new double[hi + 2]; double best = 0;
        double e0 = 0; for (int i = 0; i < hop; i++) e0 += (double) buf[i] * buf[i];
        for (int lag = lo - 1; lag <= hi; lag++) {
            double s = 0, e1 = 0;
            for (int i = 0; i < hop; i++) { double b = buf[i + lag]; s += buf[i] * b; e1 += b * b; }
            r[lag] = s / Math.sqrt(e0 * e1 + 1); if (lag >= lo && r[lag] > best) best = r[lag];
        }
        if (best < 0.6) return 0;
        for (int lag = lo; lag < hi; lag++)
            if (r[lag] >= 0.88 * best && r[lag] >= r[lag - 1] && r[lag] >= r[lag + 1]) return (double) rate / lag;
        return 0;
    }

    public static final class Result { public int seconds, turns, longWaits, you, child; /** False when only one kind of voice was heard, so turns can't be counted. */ public boolean apart; }

    public Result finish() {
        close(); split();
        Result out = new Result(); out.seconds = (int) (ms / 1000);
        for (int i = 0; i < utts.size(); i++) {
            Utt u = utts.get(i); if (u.child) out.child++; else out.you++;
            if (i + 1 < utts.size()) {
                Utt n = utts.get(i + 1); long gap = n.from - u.to;
                if (n.child != u.child && gap <= REPLY) out.turns++;
                if (!u.child && gap >= WAIT) out.longWaits++;
            }
        }
        out.apart = out.you > 0 && out.child > 0;
        return out;
    }

    /** Two groups by pitch when the voices are clearly apart, otherwise a fixed line. */
    private void split() {
        double lo = Double.MAX_VALUE, hi = 0;
        for (Utt u : utts) { double l = Math.log(u.pitch); lo = Math.min(lo, l); hi = Math.max(hi, l); }
        double a = lo, b = hi;
        for (int k = 0; k < 20; k++) {
            double sa = 0, sb = 0; int na = 0, nb = 0;
            for (Utt u : utts) { double l = Math.log(u.pitch); if (Math.abs(l - a) <= Math.abs(l - b)) { sa += l; na++; } else { sb += l; nb++; } }
            if (na > 0) a = sa / na; if (nb > 0) b = sb / nb;
        }
        double line = b - a > Math.log(1.22) && Math.exp(b) > 235 ? (a + b) / 2 : Math.log(275);
        for (Utt u : utts) u.child = Math.log(u.pitch) > line;
    }
}
