---
name: blender-setup-pc
description: Blender on this PC runs only headless (Intel HD 4400 too old for GUI); MCP connector patched to work in CLI mode
metadata:
  type: project
---
Blender 5.3 portable: C:\Users\SaidiFamily\AppData\Local\Programs\BlenderPortable\blender-5.3.0-windows-x64\blender.exe (installed 2026-11-10). GUI crashes ("Platform Unsupported", Intel HD 4400), so only the `*_for_cli` Blender MCP tools work; render with Cycles CPU (EEVEE needs GPU).
Extension blender_cli.py (Claude Extensions\ant.dir.gh.blender.blender-mcp\blmcp\tools_helpers and Local MCP\BlenderLab-1.0.1\build\lib\...) was patched: hardcoded BLENDER_PATH fallback + stdin=subprocess.DEVNULL (otherwise calls time out). An extension update may undo it.
Test scene: Desktop\Armes du site ultime\Blender\kami_test.blend.
**Why:** env vars didn't reach Claude Desktop; subprocess hung on inherited stdin.
**How to apply:** if "Blender executable not found" or timeouts return, reapply the patch and have the user restart Claude Desktop fully.
