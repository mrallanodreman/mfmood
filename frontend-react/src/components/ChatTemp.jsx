import { useCallback, useRef, useState } from 'react';
import { Icon } from './Icons.jsx';

const REPLIES = [
  'Recibido.',
  'Está claro.',
  'Ya lo tengo anotado (en esta sesión nomás).',
  'Ok, lo leí.',
  'Mensaje recibido.',
  'Copiado.',
];

function pickReply() {
  return REPLIES[Math.floor(Math.random() * REPLIES.length)];
}

export function ChatTemp() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const listRef = useRef(null);

  const scroll = () => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  };

  const add = useCallback((text, who) => {
    setMessages((prev) => {
      const next = [...prev, { id: Date.now() + Math.random(), text, who }];
      return next;
    });
    scroll();
  }, []);

  const send = useCallback((e) => {
    e.preventDefault();
    const text = input.trim();
    if (!text) return;
    add(text, 'me');
    setInput('');
    // Respuesta simulada efímera: no hay backend, no se guarda nada.
    setTimeout(() => add(pickReply(), 'mood'), 400);
  }, [input, add]);

  const clear = useCallback(() => {
    setMessages([]);
    scroll();
  }, []);

  return (
    <section className="chat panel reveal" id="chat-temporal" aria-labelledby="chat-title">
      <div className="section-head chat__head">
        <h2 id="chat-title">CHAT TEMPORAL</h2>
        <span className="section-head__hint">no se guarda nada · se borra al salir</span>
        <button
          type="button"
          className="chat__clear"
          onClick={clear}
          aria-label="Vaciar el chat"
        >
          <Icon name="x" />
        </button>
      </div>
      <div className="chat__wrap">
        <div className="chat__list" ref={listRef}>
          {messages.length === 0 ? (
            <p className="chat__empty" role="status">
              <Icon name="mic" className="chat__empty-icon" aria-hidden="true" />
              Escribe algo… este chat no deja rastro.
            </p>
          ) : (
            messages.map((m) => (
              <div
                key={m.id}
                className={`chat__bubble ${m.who === 'me' ? 'chat__bubble--me' : 'chat__bubble--mood'}`}
              >
                {m.who === 'mood' ? <span className="chat__who">MfMood</span> : null}
                {m.text}
              </div>
            ))
          )}
        </div>
      </div>
      <form className="chat__form" onSubmit={send}>
        <input
          className="chat__input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Escribe y presiona Enter…"
          autoFocus
        />
        <button type="submit" className="chat__send" disabled={!input.trim()}>
          <Icon name="arrow-up-right" />
        </button>
      </form>
      <p className="chat__note" role="status">
        Este chat vive solo en esta sesión. Al recargar o cerrar, todo desaparece.
      </p>
    </section>
  );
}
