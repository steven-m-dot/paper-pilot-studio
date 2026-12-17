#!/usr/bin/env python3
"""Local web server and OpenAI-compatible provider proxy for Paper Pilot Studio."""

from __future__ import annotations

import json
import mimetypes
import os
from pathlib import Path
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen


ROOT = Path(__file__).resolve().parent
PROVIDERS = {
    "openai": ("OpenAI", "https://api.openai.com/v1/chat/completions"),
    "openrouter": ("OpenRouter", "https://openrouter.ai/api/v1/chat/completions"),
    "groq": ("Groq", "https://api.groq.com/openai/v1/chat/completions"),
    "deepseek": ("DeepSeek", "https://api.deepseek.com/chat/completions"),
    "gemini": ("Google Gemini", "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions"),
}
MAX_BODY = 350_000


class Handler(BaseHTTPRequestHandler):
    server_version = "PaperPilotStudio/1.0"

    def do_GET(self) -> None:
        if self.path == "/api/providers":
            self._json(200, [{"id": key, "name": value[0]} for key, value in PROVIDERS.items()])
            return

        path = "/index.html" if self.path in ("", "/") else self.path.split("?", 1)[0]
        requested = (ROOT / path.lstrip("/")).resolve()
        if ROOT not in requested.parents or not requested.is_file():
            self._json(404, {"detail": "Not found"})
            return
        content_type = mimetypes.guess_type(requested.name)[0] or "application/octet-stream"
        data = requested.read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        self.wfile.write(data)

    def do_POST(self) -> None:
        if self.path != "/api/generate":
            self._json(404, {"detail": "Not found"})
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if length <= 0 or length > MAX_BODY:
                self._json(400, {"detail": "Request must be between 1 byte and 350 KB."})
                return
            body = json.loads(self.rfile.read(length))
            provider = body.get("provider")
            model = str(body.get("model", "")).strip()
            key = str(body.get("key", "")).strip()
            system = str(body.get("system", "")).strip()
            prompt = str(body.get("prompt", "")).strip()
            if provider not in PROVIDERS:
                self._json(400, {"detail": "Choose a supported provider."})
                return
            if not model or not key or not prompt:
                self._json(400, {"detail": "Provider, model, API key, and prompt are required."})
                return

            payload = json.dumps({
                "model": model,
                "messages": [
                    {"role": "system", "content": system},
                    {"role": "user", "content": prompt},
                ],
                "temperature": 0.4,
            }).encode("utf-8")
            request = Request(
                PROVIDERS[provider][1],
                data=payload,
                headers={
                    "Authorization": f"Bearer {key}",
                    "Content-Type": "application/json",
                    "User-Agent": "PaperPilotStudio/1.0",
                },
                method="POST",
            )
            try:
                with urlopen(request, timeout=120) as response:
                    result = json.loads(response.read().decode("utf-8"))
            except HTTPError as error:
                detail = error.read(4000).decode("utf-8", errors="replace")
                self._json(error.code if 400 <= error.code < 500 else 502, {
                    "detail": f"Provider returned an error ({error.code}): {detail}"
                })
                return
            except (URLError, TimeoutError) as error:
                self._json(502, {"detail": f"Could not reach the provider: {error}"})
                return

            text = (result.get("choices") or [{}])[0].get("message", {}).get("content")
            if isinstance(text, list):
                text = "\n".join(
                    item.get("text", "") for item in text if isinstance(item, dict)
                )
            if not isinstance(text, str) or not text.strip():
                self._json(502, {"detail": "The provider returned no text."})
                return
            self._json(200, {"text": text.strip()})
        except (json.JSONDecodeError, UnicodeDecodeError):
            self._json(400, {"detail": "Request body must be valid JSON."})
        except Exception as error:
            self._json(500, {"detail": f"Generation failed: {error}"})

    def _json(self, status: int, value: object) -> None:
        data = json.dumps(value).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        self.wfile.write(data)

    def log_message(self, format: str, *args: object) -> None:
        # Do not log request bodies, which may contain manuscript content or credentials.
        super().log_message(format, *args)


if __name__ == "__main__":
    host = os.environ.get("PAPER_PILOT_HOST", "127.0.0.1")
    port = int(os.environ.get("PAPER_PILOT_PORT", "8000"))
    print(f"Paper Pilot Studio running at http://{host}:{port}")
    ThreadingHTTPServer((host, port), Handler).serve_forever()