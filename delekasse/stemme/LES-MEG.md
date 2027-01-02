# Stemmedel 1.44.0

ElevenLabs sin nettpakke (`js_sdk` 1.44.0), uendret. Lar spilleren snakke med en ElevenLabs-agent.

## Ta den i bruk

Last fila først når spilleren åpner samtalen. Den er 1,3 MB.

```js
const s = document.createElement('script');
s.src = '../delekasse/stemme/el-client-1.44.0.js';   // ../../ fra undermapper
s.onload = () => { const { Conversation } = window.ElevenLabsClient; /* Conversation.startSession({...}) */ };
document.head.appendChild(s);
```

Ferdige eksempler: `lensLib()` i `kanalen/index.html` og `libEL()` i `skyggefronten/index.html`.

## Godt å vite

- Agent-ID ligger i hver app, ikke her.
- Samtaler bruker ElevenLabs-kreditter og trenger nett.
- Ny versjon fra ElevenLabs legges som ny fil med nytt nummer.
