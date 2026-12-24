package app.sidebyside;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.File;
import java.io.FileNotFoundException;

/** Lends one file at a time to the app you pick when sharing, or to the camera when taking a photo. */
public final class Files extends ContentProvider {
    static Uri uri(File f) { return new Uri.Builder().scheme("content").authority("app.sidebyside.files").appendPath(f.getName()).build(); }
    private File file(Uri u) { return Store.out(getContext(), u.getLastPathSegment()); }
    @Override public boolean onCreate() { return true; }
    @Override public ParcelFileDescriptor openFile(Uri u, String mode) throws FileNotFoundException { return ParcelFileDescriptor.open(file(u), ParcelFileDescriptor.parseMode(mode)); }
    @Override public String getType(Uri u) { String n = file(u).getName(); return n.endsWith(".pdf") ? "application/pdf" : n.endsWith(".jpg") ? "image/jpeg" : n.endsWith(".json") ? "application/json" : "application/octet-stream"; }
    @Override public Cursor query(Uri u, String[] cols, String s, String[] a, String o) {
        File f = file(u); if (cols == null) cols = new String[] {OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE};
        MatrixCursor m = new MatrixCursor(cols, 1); Object[] row = new Object[cols.length];
        for (int i = 0; i < cols.length; i++) row[i] = OpenableColumns.DISPLAY_NAME.equals(cols[i]) ? f.getName() : OpenableColumns.SIZE.equals(cols[i]) ? (Object) f.length() : null;
        m.addRow(row); return m;
    }
    @Override public Uri insert(Uri u, ContentValues v) { return null; }
    @Override public int delete(Uri u, String s, String[] a) { return 0; }
    @Override public int update(Uri u, ContentValues v, String s, String[] a) { return 0; }
}
