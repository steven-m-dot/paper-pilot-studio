# Paper Pilot Studio

A standalone, local-first writing workspace inspired by Paper Pilot. It has a guided manuscript outline based on the supplied master template, editable sections, browser-local drafts, Markdown export, and an AI drafting button.

## Run

Requires Python 3.10+ and no third-party packages:

```bash
python server.py
```

Open [http://127.0.0.1:8000](http://127.0.0.1:8000). Stop it with `Ctrl+C`.

## AI setup

Open **AI settings**, choose an OpenAI-compatible provider, enter its model ID and API key, and save. Supported providers are OpenAI, OpenRouter, Groq, DeepSeek, and Google Gemini. Keys and manuscripts are saved in this browser's local storage; generation requests go through the local server to the selected provider. The server does not persist or log API keys or manuscript request bodies.

This app does not have a way to invoke the live assistant in the current chat as an API. It uses a provider API key configured by you. AI drafts are unverified and should be checked before use.

## Features

- Abstract, keywords/codes, introduction, background and hypotheses, data and context, methodology, results, robustness, discussion, conclusion, declarations, references, and appendix.
- Every section can be edited directly and is saved automatically in the current browser.
- Per-section drafting prompts emphasize the manuscript template and prohibit invented sources, statistics, results, or analyses.
- Export the active manuscript as Markdown.
- No dependencies or build step.

This is a prototype. It does not retrieve or verify literature, verify statistics or citations, create Word documents, or sync manuscripts across devices.