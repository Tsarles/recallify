import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

const EXAMPLE = `1. What is the capital of France?
A. London
B. Berlin
C. Paris
D. Rome
// correct answer C`;
const IDENTIFICATION_EXAMPLE = `1. What organelle produces energy for the cell?
Answer: Mitochondria`;

export default function DeckGuideModal({ onClose }) {
  const [copyStatus, setCopyStatus] = useState('');
  const copyExample = async (example) => {
    try { await navigator.clipboard.writeText(example); setCopyStatus('Copied to clipboard'); }
    catch { setCopyStatus('Could not copy. Select the example text instead.'); }
  };
  useEffect(() => {
    const closeOnEscape = (event) => event.key === 'Escape' && onClose();
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [onClose]);

  return createPortal(
    <div className="modal-overlay guide-overlay" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="deck-guide sketch-card" role="dialog" aria-modal="true" aria-labelledby="deck-guide-title">
        <header className="deck-guide-header">
          <div><span className="guide-eyebrow">Formatting guide</span><h2 id="deck-guide-title">Write questions Recallify can read</h2><span className="guide-copy-status" role="status">{copyStatus}</span></div>
          <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Close formatting guide"><i className="bx bx-x" /></button>
        </header>
        <nav className="guide-jumps" aria-label="Guide sections">
          <a href="#guide-copy">Start</a><a href="#guide-format">Multiple choice</a><a href="#guide-identification">Identification</a><a href="#guide-ready">Before saving</a>
        </nav>
        <div className="deck-guide-scroll">
          <section id="guide-copy" className="guide-section"><span className="guide-number">1</span><div><h3>Start with a question</h3><p>Put each question on its own line. Numbering helps keep a long paste easy to check; leave a blank line between questions.</p></div></section>
          <section id="guide-format" className="guide-section"><span className="guide-number">2</span><div><h3>Multiple choice</h3><p>List at least two options, then write the correct letter on its own line. The letter must match an option.</p><pre>{EXAMPLE}</pre><button type="button" className="guide-copy" onClick={() => copyExample(EXAMPLE)}><i className="bx bx-copy" /> Copy multiple-choice example</button></div></section>
          <section id="guide-identification" className="guide-section"><span className="guide-number">3</span><div><h3>Identification</h3><p>Leave out the options. Put <code>Answer:</code> directly below the question. During practice, type the answer or reveal it and rate yourself.</p><pre>{IDENTIFICATION_EXAMPLE}</pre><button type="button" className="guide-copy" onClick={() => copyExample(IDENTIFICATION_EXAMPLE)}><i className="bx bx-copy" /> Copy identification example</button></div></section>
          <section id="guide-ready" className="guide-section guide-finish"><span className="guide-number">4</span><div><h3>Check the preview</h3><p>Make sure every answer appears on the right card before saving. If a question needs work, edit the pasted text and preview it again.</p><button type="button" className="btn-sketch primary" onClick={onClose}>Back to my deck</button></div></section>
        </div>
        <style>{`
          .guide-overlay { position:fixed; inset:0; display:flex; align-items:center; justify-content:center; overflow-y:auto; padding:16px; }
          .deck-guide { width:min(720px,100%); max-height:calc(100dvh - 32px); min-height:0; margin:auto; display:flex; flex-direction:column; overflow:hidden; background:#fff; }
          .deck-guide-header { position:relative; padding:24px 56px 18px 24px; border-bottom:2px solid var(--ink); background:var(--paper); }
          .deck-guide-header h2 { margin-top:3px; font-size:clamp(1.35rem,4vw,1.8rem); }
          .guide-eyebrow { color:var(--purple); font:700 .78rem var(--font-display); text-transform:uppercase; letter-spacing:.08em; }
          .guide-jumps { display:flex; gap:7px; padding:11px 18px; overflow-x:auto; border-bottom:1px dashed var(--border); background:#fff; }
          .guide-jumps a { flex:0 0 auto; padding:5px 10px; border:1px solid var(--border); border-radius:99px; font-size:.8rem; }
          .deck-guide-scroll { min-height:0; overflow-y:auto; overscroll-behavior:contain; scroll-behavior:smooth; padding:8px 24px 24px; }
          .guide-section { scroll-margin-top:10px; display:grid; grid-template-columns:38px 1fr; gap:14px; padding:22px 0; border-bottom:1.5px dashed var(--border); }
          .guide-number { width:34px; height:34px; display:grid; place-items:center; border:2px solid var(--ink); border-radius:50%; background:var(--yellow); box-shadow:2px 2px 0 var(--ink); font:700 .9rem var(--font-display); }
          .guide-section h3 { margin:3px 0 7px; font-size:1.1rem; }
          .guide-section p,.guide-section li { color:var(--ink-light); font-size:.93rem; }
          .guide-section ul { display:grid; gap:7px; list-style:none; }
          .guide-section li { display:flex; align-items:flex-start; gap:7px; }
          .guide-section li i { margin-top:4px; color:var(--correct); }
          .guide-section li .bx-x { color:var(--wrong); }
          .guide-section pre { margin:12px 0; padding:14px; overflow-x:auto; border:1.5px solid var(--border); border-radius:9px; background:var(--paper); font:.82rem/1.55 monospace; white-space:pre-wrap; }
          .guide-copy { display:inline-flex; align-items:center; gap:6px; padding:6px 10px; border:1.5px solid var(--ink); border-radius:7px; background:#fff; cursor:pointer; font:600 .82rem var(--font-body); }
          .guide-copy-status:not(:empty) { display:inline-block; margin-top:6px; font-size:.8rem; color:var(--ink-light); }
          .guide-finish { border-bottom:0; }
          .guide-finish .btn-sketch { margin-top:14px; }
          @media (max-width:520px) { .guide-overlay { padding:8px; } .deck-guide { max-height:calc(100dvh - 16px); } .deck-guide-header { padding:20px 50px 14px 18px; } .deck-guide-scroll { padding:4px 18px 18px; } .guide-section { grid-template-columns:32px 1fr; gap:10px; } .guide-number { width:30px; height:30px; } }
        `}</style>
      </section>
    </div>,
    document.body
  );
}
