package art.kamicastle.kami;

import android.app.Activity;
import android.graphics.Color;
import android.os.Bundle;
import android.webkit.WebSettings;
import android.webkit.WebView;

/** Kami hors-ligne : le site complet (médias compris) est embarqué dans l'application. */
public class MainActivity extends Activity {
  private WebView vue;

  @Override protected void onCreate(Bundle etat) {
    super.onCreate(etat);
    getWindow().setStatusBarColor(Color.parseColor("#100a1d"));
    vue = new WebView(this);
    vue.setBackgroundColor(Color.parseColor("#07061A"));
    WebSettings r = vue.getSettings();
    r.setJavaScriptEnabled(true);
    r.setDomStorageEnabled(true);
    r.setAllowFileAccess(true);
    r.setMediaPlaybackRequiresUserGesture(false);
    setContentView(vue);
    if (etat != null) vue.restoreState(etat); else vue.loadUrl("file:///android_asset/index.html");
  }

  @Override protected void onSaveInstanceState(Bundle etat) { super.onSaveInstanceState(etat); vue.saveState(etat); }

  @Override public void onBackPressed() { if (vue.canGoBack()) vue.goBack(); else super.onBackPressed(); }
}
