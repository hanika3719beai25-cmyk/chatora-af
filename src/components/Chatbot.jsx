import { useEffect, useRef, useState } from 'react';
import FormattedText from './FormattedText';
import { askGemini, hasGeminiKey } from '../utils/gemini';
import { localFallback } from '../utils/chatbotLogic';

const GREETING = "Hi! I'm ChatoraBot 🍔 Ask me anything about our food, delivery, tiffin plans, diet, or restaurants!";
const CHIPS = [
  { label: '🍱 Tiffin Plans', ask: 'What tiffin plans do you have?' },
  { label: '🍽️ Restaurants', ask: 'What are the best restaurants?' },
  { label: '🥗 Diet Plans', ask: 'Tell me about diet plans' },
  { label: '🔥 Offers', ask: 'Any offers or discounts?' },
];

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([{ sender: 'bot', text: GREETING }]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [showChips, setShowChips] = useState(true);
  const history = useRef([]); // multi-turn memory sent to Gemini
  const listRef = useRef(null);
  const inputRef = useRef(null);

  // Keep the newest message in view (DOM manipulation via ref).
  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages, typing, open]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  const send = async (raw) => {
    const message = raw.trim();
    if (!message || typing) return;
    setShowChips(false);
    setMessages((m) => [...m, { sender: 'user', text: message }]);
    setInput('');
    setTyping(true);
    history.current.push({ role: 'user', parts: [{ text: message }] });

    let reply;
    try {
      if (!hasGeminiKey()) throw new Error('No Gemini API key configured');
      reply = await askGemini(history.current);
    } catch (error) {
      reply = localFallback(message); // offline fallback keeps the bot useful
      if (hasGeminiKey()) console.error('ChatoraBot API error (using offline fallback):', error.message);
    }
    history.current.push({ role: 'model', parts: [{ text: reply }] });
    setMessages((m) => [...m, { sender: 'bot', text: reply }]);
    setTyping(false);
  };

  const clearChat = () => {
    history.current = [];
    setMessages([{ sender: 'bot', text: GREETING }]);
    setShowChips(true);
  };

  return (
    <>
      <div
        id="chat-bubble"
        role="button"
        tabIndex={0}
        aria-label="Chat with ChatoraBot"
        title="Chat with ChatoraBot"
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setOpen((o) => !o)}
      >
        💬
      </div>

      <div id="chat-window" className={open ? 'open' : ''} role="dialog" aria-label="ChatoraBot" aria-hidden={!open}>
        <div id="chat-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>🤖</div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 15 }}>ChatoraBot</div>
              <div style={{ fontSize: 11, opacity: 0.8 }}>🟢 Online - Food & Delivery Help</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <span role="button" tabIndex={0} onClick={clearChat} onKeyDown={(e) => e.key === 'Enter' && clearChat()} title="Clear chat" aria-label="Clear chat" style={{ cursor: 'pointer', opacity: 0.7, fontSize: 13 }}>🗑️</span>
            <span role="button" tabIndex={0} onClick={() => setOpen(false)} onKeyDown={(e) => e.key === 'Enter' && setOpen(false)} aria-label="Close chat" style={{ cursor: 'pointer', fontSize: 18, opacity: 0.8 }}>✕</span>
          </div>
        </div>

        <div id="chat-messages" ref={listRef}>
          {messages.map((m, i) => (
            <div key={i} className={`chat-msg ${m.sender}`}>
              <FormattedText text={m.text} />
            </div>
          ))}
          {showChips && (
            <div id="chat-chips">
              {CHIPS.map((c) => (
                <button key={c.label} type="button" className="chip" onClick={() => send(c.ask)}>
                  {c.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {typing && (
          <div style={{ display: 'flex', padding: '8px 16px', alignItems: 'center', gap: 8, color: '#888', fontSize: 13 }} aria-live="polite">
            <div style={{ display: 'flex', gap: 4 }}>
              {[0, 0.2, 0.4].map((d) => (
                <span key={d} style={{ animation: `blink 1.2s infinite ${d}s` }}>●</span>
              ))}
            </div>
            ChatoraBot is typing...
          </div>
        )}

        <form
          id="chat-footer"
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
        >
          <input
            id="chat-input"
            ref={inputRef}
            type="text"
            placeholder="Ask about food, delivery..."
            autoComplete="off"
            value={input}
            disabled={typing}
            onChange={(e) => setInput(e.target.value)}
            aria-label="Message ChatoraBot"
          />
          <button id="chat-send-btn" type="submit" disabled={typing} aria-label="Send message">
            ➤
          </button>
        </form>
      </div>
    </>
  );
}
