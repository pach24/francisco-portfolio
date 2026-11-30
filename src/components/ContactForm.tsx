import { useState, type FormEvent } from 'react';
import { useApp } from '../context/AppContext';

/**
 * Web3Forms forwards each message to my inbox. The access key is meant to be public
 * (it can only send to the address it was created for), so it lives in the code.
 * Until it's set, the form falls back to opening the visitor's mail app.
 */
const WEB3FORMS_KEY = 'ef8e71e5-8e26-4a64-ba71-46b3d67a6e3d';
const EMAIL = 'franciscopachecojob@gmail.com';

type Status = 'idle' | 'sending' | 'sent' | 'error';

export default function ContactForm() {
  const { lang } = useApp();
  const es = lang === 'es';
  const [status, setStatus] = useState<Status>('idle');
  const L = es
    ? { note: 'Llega directamente a mi correo.', label: 'O déjame un mensaje aquí', name: 'Nombre', email: 'Tu correo', msg: 'Mensaje', send: 'Enviar', sending: 'Enviando…', sent: 'Mensaje enviado. Te respondo pronto.', again: 'Enviar otro', error: 'No se ha podido enviar. Prueba de nuevo o escríbeme al correo.', subject: 'Nuevo mensaje desde el portfolio' }
    : { note: 'It goes straight to my inbox.', label: 'Or leave me a message here', name: 'Name', email: 'Your email', msg: 'Message', send: 'Send', sending: 'Sending…', sent: 'Message sent. I’ll get back to you soon.', again: 'Send another', error: 'It couldn’t be sent. Try again or email me directly.', subject: 'New message from the portfolio' };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    if (data.get('botcheck')) return; // honeypot: only bots fill it

    if (!WEB3FORMS_KEY) {
      const body = `${data.get('message')}\n\n— ${data.get('name')} (${data.get('email')})`;
      window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(L.subject)}&body=${encodeURIComponent(body)}`;
      return;
    }

    setStatus('sending');
    data.append('access_key', WEB3FORMS_KEY);
    data.append('subject', `${L.subject} · ${data.get('name')}`);
    data.append('from_name', 'francisco-pacheco.com');
    try {
      const res = await fetch('https://api.web3forms.com/submit', { method: 'POST', body: data });
      const json = await res.json();
      if (!json.success) throw new Error(json.message);
      setStatus('sent');
      form.reset();
    } catch {
      setStatus('error');
    }
  };

  if (status === 'sent') {
    return (
      <div className="cf cf-done" role="status">
        <svg className="cf-check" width="56" height="56" viewBox="0 0 56 56" aria-hidden="true">
          <circle cx="28" cy="28" r="26" />
          <path d="M17 28.5l7.5 7.5L39 21" />
        </svg>
        <p className="cf-done-h">{es ? 'Mensaje enviado' : 'Message sent'}</p>
        <p className="cf-done-s">{es ? 'Te respondo pronto, normalmente en menos de un día.' : 'I’ll reply soon, usually within a day.'}</p>
        <button type="button" className="cf-again" onClick={() => setStatus('idle')}>{L.again}</button>
      </div>
    );
  }

  return (
    <form className="cf" onSubmit={submit}>
      <span className="ct-label mono">{L.label}</span>
      {/* One grouped card, hairlines between fields: an iOS-style inset list */}
      <div className="cf-group">
        <label className="cf-field">
          <input name="name" type="text" required autoComplete="name" placeholder=" " maxLength={80} />
          <span>{L.name}</span>
        </label>
        <label className="cf-field">
          <input name="email" type="email" required autoComplete="email" placeholder=" " maxLength={120} />
          <span>{L.email}</span>
        </label>
        <label className="cf-field">
          <textarea name="message" required rows={4} placeholder=" " maxLength={3000} />
          <span>{L.msg}</span>
        </label>
      </div>
      <input type="checkbox" name="botcheck" className="cf-hp" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <div className="cf-foot">
        <button type="submit" className={`cf-send${status === 'sending' ? ' is-sending' : ''}`} disabled={status === 'sending'}>
          <span className="cf-send-label">{status === 'sending' ? L.sending : L.send}</span>
          <span className="cf-spin" aria-hidden="true" />
        </button>
        <span className="cf-note">{L.note}</span>
      </div>
      {status === 'error' && <p className="cf-error" role="alert">{L.error}</p>}
    </form>
  );
}
