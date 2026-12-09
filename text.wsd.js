import { registerTextFormat } from '../../../../grafjs/packages/text/src/index.js';
import { isSequenceGraf, parseLines, registerLineParser, sequenceLabel, writeSequence } from './text.js';

// WebSequenceDiagrams syntax; only forms not already covered by the PlantUML/Mermaid parsers.
export const isWsdIgnored = (line) => /^(?:@(start|end)uml|title|activate|deactivate|destroy|autonumber|note|participantspacing)\b/i.test(line);

const unquote = (s) => s.trim().replace(/^"(.*)"$/, '$1');

export function stringifyWsd(graf) {
  if (!isSequenceGraf(graf)) throw new Error('WSD only supports sequence grafs');
  return writeSequence(graf, {
    participantLine: ({ id, label }) => `  participant "${sequenceLabel(label).replace(/"/g, "'")}" as ${id}`,
    message: (from, to, edge, label) => `${from}${edge.style === 'dashed' ? '-->>' : '->'}${to}: ${label}`,
  });
}

export function parseWsdLine(line, unescapeLabel) {
  let match = line.match(/^box\s+(?:"([^"]+)"|(.+))$/i);
  if (match) return { type: 'sequence-group-start', label: (match[1] || match[2]).trim() };
  if (/^end\s+box$/i.test(line)) return { type: 'group-end' };

  match = line.match(/^(?:participant|actor)\s+(?:"([^"]+)"|([^\s]+))(?:\s+as\s+(.+))?$/i);
  if (match) {
    const first = (match[1] || match[2]).trim();
    const second = unquote(match[3] || '').trim();
    const displayNameFirst = Boolean(match[1]);
    const id = displayNameFirst ? second || first : second ? first : first;
    const label = displayNameFirst ? first : second || first;
    return { type: 'sequence-participant', id: /^\w+$/.test(id) ? id : label, label };
  }

  match = line.match(/^(.+?)\s*(--?>>?|\.{2,}>?|--?x)\s*[+*!-]?\s*(.+?)\s*:\s*(.*)$/);
  if (match) {
    return {
      type: 'sequence-message',
      from: unquote(match[1]),
      to: unquote(match[3]),
      label: unescapeLabel(match[4].trim()),
      style: match[2].startsWith('--') || match[2].startsWith('.') ? 'dashed' : 'solid',
      arrow: true,
    };
  }
  return null;
}

export function parseWsd(text) {
  return parseLines(text, [{ parse: parseWsdLine, isIgnored: isWsdIgnored }]);
}

registerLineParser('wsd', parseWsdLine, isWsdIgnored);

registerTextFormat('wsd', {
  parse: parseWsd,
  stringify: stringifyWsd,
  validate: (graf) => isSequenceGraf(graf) ? '' : 'WSD format supports sequence grafs only.',
});
