// src/components/CookieBanner.jsx
import { useEffect, useState } from 'react';
import { getConsent, initPixel, setConsent } from '../utils/pixel';

const button = {
  flex: 1, padding: '10px 16px', borderRadius: 8, cursor: 'pointer',
  border: '2px solid #002664', fontWeight: 700,
};

export default function CookieBanner() {
  const [open, setOpen] = useState(!getConsent());

  useEffect(() => { initPixel(); }, []);

  const choose = (value) => { setConsent(value); setOpen(false); };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        style={{ position: 'fixed', left: 8, bottom: 8, zIndex: 1000, fontSize: 11,
          background: '#fff', color: '#002664', border: '1px solid #cbd5e1',
          borderRadius: 6, padding: '4px 8px', cursor: 'pointer' }}
      >
        Cookie settings
      </button>
    );
  }

  return (
    <div role="dialog" aria-label="Cookie consent"
      style={{ position: 'fixed', left: 12, right: 12, bottom: 12, zIndex: 1000,
        maxWidth: 460, margin: '0 auto', background: '#fff', color: '#0f172a',
        padding: 16, borderRadius: 12, boxShadow: '0 8px 30px rgba(0,38,100,.25)' }}>
      <p style={{ margin: '0 0 12px', fontSize: 14 }}>
        We use Meta cookies to see how well our ads work. Is that OK?
      </p>
      <div style={{ display: 'flex', gap: 8 }}>
        <button type="button" onClick={() => choose('denied')}
          style={{ ...button, background: '#fff', color: '#002664' }}>Reject</button>
        <button type="button" onClick={() => choose('granted')}
          style={{ ...button, background: '#002664', color: '#fff' }}>Accept</button>
      </div>
    </div>
  );
}
