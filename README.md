# Request Dumper

A simple web service that catches all HTTP requests and dumps them to individual JSON files.

## Features

- 🎯 Catch all HTTP requests (any method, any path)
- 📁 Save each request to a separate JSON file
- 📝 Capture full request details: timestamp, method, path, URL, headers, body
- 🔧 Support various content types: JSON, text, form data, XML, etc.
- ⚙️ Configurable port and dump directory via environment variables

## Installation

```bash
bun install
```

## Usage

```bash
bun run index.ts
```

With custom configuration:

```bash
PORT=8080 DUMP_DIR=./my-dumps bun run index.ts
```

## Configuration

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3000` | Server port |
| `DUMP_DIR` | `./dumps` | Directory to store dump files |

## Output Format

Each request is saved as a JSON file with the naming pattern:
```
{timestamp}_{method}_{path}_{uniqueId}.json
```

Example file content:
```json
{
  "timestamp": "2026-01-14T05:04:35.893Z",
  "method": "POST",
  "path": "/webhook",
  "url": "http://localhost:3000/webhook",
  "headers": {
    "content-type": "application/json",
    "host": "localhost:3000"
  },
  "body": "{\"event\":\"test\"}"
}
```

## License

MIT
