package app.sidebyside;

import static org.junit.Assert.*;
import org.junit.Test;

public class TalkTest {
    private static final int R = 16000;
    private static void voice(Talk t, double hz, double secs) { short[] b = new short[(int) (R * secs)]; for (int i = 0; i < b.length; i++) { double x = 0; for (int h = 1; h < 8; h++) x += Math.sin(2 * Math.PI * hz * h * i / R) / h; b[i] = (short) (x * 5000); } t.feed(b, b.length); }
    private static void quiet(Talk t, double secs) { short[] b = new short[(int) (R * secs)]; java.util.Random r = new java.util.Random(3); for (int i = 0; i < b.length; i++) b[i] = (short) (r.nextGaussian() * 15); t.feed(b, b.length); }

    @Test public void countsTurnsAndPauses() {
        Talk t = new Talk(R); quiet(t, 1);
        for (int k = 0; k < 4; k++) { voice(t, 200, 1); quiet(t, k == 1 ? 3.6 : 1); voice(t, 330, .7); quiet(t, 1); }
        Talk.Result r = t.finish(); assertEquals(7, r.turns); assertEquals(1, r.longWaits); assertTrue(r.apart);
    }
    @Test public void saysWhenItHeardOneVoice() {
        Talk t = new Talk(R); quiet(t, 1); for (int k = 0; k < 5; k++) { voice(t, 190 + k, 1); quiet(t, 1); }
        Talk.Result r = t.finish(); assertEquals(0, r.turns); assertFalse(r.apart);
    }
    @Test public void silenceIsNothing() { Talk t = new Talk(R); quiet(t, 5); Talk.Result r = t.finish(); assertEquals(0, r.you + r.child); }
}
