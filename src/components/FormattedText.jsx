import { Fragment } from 'react';

// Renders **bold** and line breaks as real React elements - never innerHTML,
// so text coming back from an AI model can't inject markup.
export default function FormattedText({ text }) {
  return text.split('\n').map((line, i, lines) => (
    <Fragment key={i}>
      {line.split(/(\*\*[^*]+\*\*)/g).map((part, j) =>
        part.startsWith('**') && part.endsWith('**') ? <strong key={j}>{part.slice(2, -2)}</strong> : part
      )}
      {i < lines.length - 1 && <br />}
    </Fragment>
  ));
}
