# wsd.js

wsd.js is WebSequenceDiagrams (WSD) format parser and serializer. It builds on the `@umljs\text` parser and registers itself as the `wsd` text format in `@grafjs\text`.

## Usage

Import the module as a side effect to register the format:

```js
import './text.wsd.js';
```

Or use the exports directly:

```js
import { parseWsd, stringifyWsd } from './text.wsd.js';

const graf = parseWsd(`
participant "Web App" as App
participant API
App->API: GET /items
API-->>App: 200 OK
`);

console.log(stringifyWsd(graf));
```

Import paths in `text.wsd.js` are relative to the sibling `grafjs` and `umljs` repositories; adjust them to your layout.

## Supported syntax

| Construct | Example |
|-----------|---------|
| Participant / actor | `participant "Display Name" as id`, `actor User` |
| Solid message | `A->B: label` |
| Dashed message | `A-->>B: label`, `A--B: label` |
| Cross arrow | `A-xB: label` |
| Group | `box "Title"` ... `end box` |

Ignored lines: `@startuml`, `@enduml`, `title`, `activate`, `deactivate`, `destroy`, `autonumber`, `note`, `participantspacing`.

Only forms not already handled by the PlantUML and Mermaid parsers are covered.

## API

- `parseWsd(text)`: parses WSD text into a sequence graf.
- `parseWsdLine(line, unescapeLabel)`: parses a single line; returns a parsed item or `null`.
- `isWsdIgnored(line)`: true for lines that are skipped.
- `stringifyWsd(graf)`: serializes a sequence graf to WSD text; throws for non-sequence grafs.

## Registration

On import the module calls `registerLineParser('wsd', ...)` and `registerTextFormat('wsd', { parse, stringify, validate })`. Validation returns `WSD format supports sequence grafs only.` for non-sequence grafs.

## License

See [LICENSE](LICENSE).
