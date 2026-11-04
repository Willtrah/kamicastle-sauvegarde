package art.kamicastle.kami;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import androidx.webkit.WebViewAssetLoader;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;

/**
 * Kami hors-ligne (version 2). Le site complet, médias compris, est embarqué dans l'application et servi
 * comme un vrai site (https://appassets.androidplatform.net) : chaque page, script et image est chargé à la
 * demande, sans gros fichier unique à décoder au démarrage.
 * Annonces : la veille en ligne quand il y a du réseau (copie gardée sur le téléphone), sinon la dernière
 * copie, sinon celle embarquée le jour de la construction. La chambre et la planète restent en ligne sur le site.
 */
public class MainActivity extends Activity {
  private static final String HOTE = "appassets.androidplatform.net";
  private WebView vue;
  private WebViewAssetLoader chargeur;

  @Override protected void onCreate(Bundle etat) {
    super.onCreate(etat);
    getWindow().setStatusBarColor(Color.parseColor("#100a1d"));
    getWindow().setNavigationBarColor(Color.parseColor("#07061A"));
    chargeur = new WebViewAssetLoader.Builder()
        .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
        .build();
    vue = new WebView(this);
    vue.setBackgroundColor(Color.parseColor("#07061A"));
    WebSettings r = vue.getSettings();
    r.setJavaScriptEnabled(true);
    r.setDomStorageEnabled(true);
    r.setMediaPlaybackRequiresUserGesture(false);
    r.setAllowFileAccess(false);
    r.setAllowContentAccess(false);
    vue.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest req) {
        Uri u = req.getUrl();
        if (!HOTE.equals(u.getHost())) return null;
        String chemin = u.getPath() == null ? "" : u.getPath();
        if (chemin.endsWith("/veille/veille.php")) return veille(u, req.getMethod());
        if (chemin.endsWith(".php") || chemin.endsWith("/sw.js")) return json(503, "{\"ok\":false,\"err\":\"hors_ligne\"}");
        return chargeur.shouldInterceptRequest(u);
      }

      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest req) {
        Uri u = req.getUrl();
        if (HOTE.equals(u.getHost())) return false;
        // Annonces et liens externes : dans le navigateur du téléphone.
        try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception ignore) { /* aucun navigateur */ }
        return true;
      }
    });
    setContentView(vue);
    if (etat != null) vue.restoreState(etat);
    else vue.loadUrl("https://" + HOTE + "/assets/site/index.html");
  }

  private WebResourceResponse veille(Uri u, String methode) {
    File copie = new File(getFilesDir(), "veille.json");
    String requete = u.getEncodedQuery();
    boolean etat = requete == null || requete.contains("a=etat") || !requete.contains("a=");
    if ("GET".equalsIgnoreCase(methode)) {
      try {
        HttpURLConnection c = (HttpURLConnection) new URL("https://kamicastle.art/veille/veille.php" + (requete != null ? "?" + requete : "")).openConnection();
        c.setConnectTimeout(3500);
        c.setReadTimeout(8000);
        if (c.getResponseCode() == 200) {
          byte[] donnees = lire(c.getInputStream());
          if (etat) { try (FileOutputStream o = new FileOutputStream(copie)) { o.write(donnees); } }
          return reponse(200, donnees);
        }
      } catch (Exception horsLigne) { /* pas de réseau : copies locales */ }
    }
    if (etat) {
      try { if (copie.exists()) return reponse(200, lire(new FileInputStream(copie))); } catch (IOException ignore) { }
      try { return reponse(200, lire(getAssets().open("veille-du-jour.json"))); } catch (IOException ignore) { }
    }
    return json(503, "{\"ok\":false,\"err\":\"hors_ligne\"}");
  }

  private static byte[] lire(InputStream in) throws IOException {
    try (InputStream i = in; ByteArrayOutputStream o = new ByteArrayOutputStream()) {
      byte[] b = new byte[16384];
      int n;
      while ((n = i.read(b)) > 0) o.write(b, 0, n);
      return o.toByteArray();
    }
  }

  private static WebResourceResponse reponse(int code, byte[] donnees) {
    Map<String, String> entetes = new HashMap<>();
    entetes.put("Cache-Control", "no-store");
    return new WebResourceResponse("application/json", "utf-8", code, code == 200 ? "OK" : "Service Unavailable", entetes, new ByteArrayInputStream(donnees));
  }

  private static WebResourceResponse json(int code, String texte) {
    return reponse(code, texte.getBytes(StandardCharsets.UTF_8));
  }

  @Override protected void onSaveInstanceState(Bundle etat) { super.onSaveInstanceState(etat); vue.saveState(etat); }

  @Override public void onBackPressed() { if (vue.canGoBack()) vue.goBack(); else super.onBackPressed(); }
}
