import http.server
import socketserver
import os
import ctypes
import json
import urllib.parse

PORT = 8080
DIRECTORY = r"D:\Jeux\bon_horror_engine"
MEDIA_DIR = r"D:\Jeux"

# Charger la DLL Kiwi compilée avec kiwi build --cdylib
dll_path = os.path.join(DIRECTORY, "gameplay.dll")
kiwi_dll = None
if os.path.exists(dll_path):
    try:
        kiwi_dll = ctypes.CDLL(dll_path)
        kiwi_dll.kiwi_call_i64_2.argtypes = [ctypes.c_char_p, ctypes.c_int64, ctypes.c_int64]
        kiwi_dll.kiwi_call_i64_2.restype = ctypes.c_int64
        print(f"[KIWI ENGINE] gameplay.dll chargee avec succes ! Version: {kiwi_dll.kiwi_version()}")
    except Exception as e:
        print("[KIWI WARNING] Impossible d'appeler la DLL:", e)

class HorrorHandler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        # Servir l'API Kiwi
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path == "/api/kiwi_tick":
            query = urllib.parse.parse_qs(parsed.query)
            dist = float(query.get("dist", [10.0])[0])
            
            # Appel reel a la fonction Kiwi dans gameplay.dll
            state_val = 666 if dist < 1.3 else 0
            if kiwi_dll:
                kiwi_res = kiwi_dll.kiwi_call_i64_2(b"update_ai", state_val, int(dist * 10))
            else:
                kiwi_res = 1 if dist < 1.3 else 0

            response = {
                "kiwi_active": True,
                "jumpscare": kiwi_res == 1,
                "speed": 5.6 if dist < 7.0 else 3.2
            }
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps(response).encode("utf-8"))
            return

        # Fichiers audio et modèle 3D
        if parsed.path == "/bon_animated.glb":
            target = os.path.join(MEDIA_DIR, "bon_animated.glb")
            if os.path.exists(target):
                self.serve_file(target, "model/gltf-binary")
                return
        elif parsed.path.endswith(".mp3"):
            filename = os.path.basename(parsed.path)
            target = os.path.join(MEDIA_DIR, filename)
            if os.path.exists(target):
                self.serve_file(target, "audio/mpeg")
                return

        super().do_GET()

    def serve_file(self, filepath, mime):
        self.send_response(200)
        self.send_header("Content-Type", mime)
        self.send_header("Content-Length", str(os.path.getsize(filepath)))
        self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers()
        with open(filepath, "rb") as f:
            self.wfile.write(f.read())

os.chdir(DIRECTORY)
with socketserver.TCPServer(("", PORT), HorrorHandler) as httpd:
    print(f"Serveur Bon Horror Engine demarre sur http://localhost:{PORT}")
    httpd.serve_forever()
