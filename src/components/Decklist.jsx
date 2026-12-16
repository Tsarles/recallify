import { archiveDeck, getShareUrl, listDecks, removeDeck, updateDeck } from '../utils/decks';
import { useState, useRef, useEffect } from 'react';
import gsap from 'gsap';
import { shuffleCopy } from '../utils/shuffle';

const DECK_COLORS = [
  { bg: 'var(--yellow-bg)', border: 'var(--yellow)', icon: 'bxs-book' },
  { bg: 'var(--blue-bg)',   border: 'var(--blue)',   icon: 'bxs-book-alt' },
  { bg: 'var(--green-bg)',  border: 'var(--green)',  icon: 'bxs-bookmarks' },
  { bg: 'var(--pink-bg)',   border: 'var(--pink)',   icon: 'bxs-book-bookmark' },
  { bg: 'var(--purple-bg)', border: 'var(--purple)', icon: 'bxs-bookmark-star' },
];

const TIMER_PRESETS = [
  { label: '10s', value: 10 },
  { label: '15s', value: 15 },
  { label: '20s', value: 20 },
  { label: '30s', value: 30 },
  { label: '45s', value: 45 },
  { label: '60s', value: 60 },
];

// ── Settings Modal ────────────────────────────────────────────
function SettingsModal({ deck, onClose, onSave }) {
  const [timer, setTimer] = useState(deck.timerSeconds || 20);
  const [showAnswerLabels, setShowAnswerLabels] = useState(Boolean(deck.showAnswerLabels));
  const [custom, setCustom] = useState('');
  const [useCustom, setUseCustom] = useState(false);
  const overlayRef = useRef(null);
  const cardRef    = useRef(null);

  useEffect(() => {
    gsap.fromTo(overlayRef.current, { opacity: 0 }, { opacity: 1, duration: 0.22 });
    gsap.fromTo(cardRef.current,
      { opacity: 0, scale: 0.85, y: 20 },
      { opacity: 1, scale: 1, y: 0, duration: 0.35, ease: 'back.out(1.5)' }
    );
  }, []);

  const handleSave = () => {
    const val = useCustom ? parseInt(custom, 10) : timer;
    if (!val || val < 5 || val > 300) return;
    onSave({ timerSeconds: val, showAnswerLabels });
    handleClose();
  };

  const handleClose = () => {
    gsap.to(cardRef.current, { opacity: 0, scale: 0.88, y: 12, duration: 0.18, ease: 'power2.in' });
    gsap.to(overlayRef.current, { opacity: 0, duration: 0.2, onComplete: onClose });
  };

  return (
    <div ref={overlayRef} className="modal-overlay" onClick={e => e.target === overlayRef.current && handleClose()}>
      <div ref={cardRef} className="settings-modal sketch-card">
        <button type="button" className="modal-close-btn" onClick={handleClose} aria-label="Close deck settings"><i className="bx bx-x" /></button>
        <i className="bx bx-cog settings-pin" />
        <h3 className="settings-title">Deck Settings</h3>
        <p className="settings-deck-name">{deck.title}</p>

        <div className="settings-section">
          <label className="settings-label">
            <i className="bx bx-time" /> Timer per card
          </label>
          <div className="timer-presets">
            {TIMER_PRESETS.map(p => (
              <button
                key={p.value}
                className={`timer-preset-btn ${!useCustom && timer === p.value ? 'active' : ''}`}
                onClick={() => { setTimer(p.value); setUseCustom(false); }}
              >
                {p.label}
              </button>
            ))}
          </div>
          <div className="custom-timer-row">
            <input
              type="checkbox"
              id="custom-timer-check"
              checked={useCustom}
              onChange={e => setUseCustom(e.target.checked)}
            />
            <label htmlFor="custom-timer-check" className="custom-timer-label">Custom (5–300s):</label>
            <input
              type="number"
              className="sketch-input custom-timer-input"
              min={5} max={300}
              placeholder="e.g. 25"
              value={custom}
              disabled={!useCustom}
              onChange={e => setCustom(e.target.value)}
            />
          </div>
        </div>

        <label className="settings-toggle" htmlFor="settings-answer-labels">
          <input id="settings-answer-labels" type="checkbox" checked={showAnswerLabels} onChange={(event) => setShowAnswerLabels(event.target.checked)} />
          <span><strong>Show A/B/C/D in quizzes</strong><small>Off keeps the quiz focused on answer text.</small></span>
        </label>

        <div className="settings-actions">
          <button className="btn-sketch primary" onClick={handleSave}>
            <i className="bx bxs-save" /> Save Settings
          </button>
          <button className="btn-sketch" onClick={handleClose}>Cancel</button>
        </div>
      </div>

      <style>{`
        .settings-modal {
          width: min(420px, 92vw);
          padding: 40px 28px 28px;
          position: relative;
          animation: bounceIn 0.35s ease;
          background: var(--yellow-bg);
        }
        .settings-pin {
          position: absolute;
          top: -14px; left: 50%;
          transform: translateX(-50%);
          font-size: 1.5rem;
          filter: drop-shadow(0 2px 4px rgba(0,0,0,0.2));
        }
        .settings-title {
          font-size: 1.4rem;
          margin-bottom: 4px;
        }
        .settings-deck-name {
          font-size: 0.9rem;
          color: var(--ink-faded);
          margin-bottom: 20px;
        }
        .settings-section { margin-bottom: 20px; }
        .settings-label {
          font-family: var(--font-display);
          font-size: 1rem;
          font-weight: 600;
          display: flex;
          align-items: center;
          gap: 6px;
          margin-bottom: 12px;
          color: var(--ink);
        }
        .timer-presets {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-bottom: 12px;
        }
        .timer-preset-btn {
          font-family: var(--font-display);
          font-size: 0.9rem;
          font-weight: 600;
          padding: 6px 14px;
          border: 2px solid var(--ink);
          border-radius: 99px;
          background: #fff;
          cursor: pointer;
          box-shadow: 2px 2px 0 var(--ink);
          transition: background 0.12s, transform 0.08s;
        }
        .timer-preset-btn:hover { transform: translate(-1px,-1px); box-shadow: 3px 3px 0 var(--ink); }
        .timer-preset-btn.active { background: var(--yellow); font-weight: 700; }
        .custom-timer-row {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }
        .custom-timer-label {
          font-family: var(--font-display);
          font-size: 0.9rem;
          font-weight: 600;
          cursor: pointer;
        }
        .custom-timer-input {
          width: 90px !important;
          padding: 7px 10px;
          font-size: 0.9rem;
        }
        .settings-actions {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
          margin-top: 4px;
        }
        .settings-toggle { display:flex; gap:10px; align-items:flex-start; margin-bottom:20px; cursor:pointer; font-family:var(--font-display); }
        .settings-toggle input { margin-top:4px; }
        .settings-toggle span { display:grid; gap:2px; }
        .settings-toggle small { color:var(--ink-faded); font-family:var(--font-body); }
      `}</style>
    </div>
  );
}

// ── Edit Modal ────────────────────────────────────────────────
function EditModal({ deck, onClose, onSave }) {
  const [title,   setTitle]   = useState(deck.title);
  const [subject, setSubject] = useState(deck.subject || '');
  const [notes, setNotes] = useState(deck.notes || '');
  const [cards, setCards] = useState(() => deck.cards.map((card) => ({ ...card, options: (card.options || []).map((option) => ({ ...option })) })));
  const [error, setError] = useState('');
  const overlayRef = useRef(null);
  const cardRef    = useRef(null);

  useEffect(() => {
    gsap.fromTo(overlayRef.current, { opacity: 0 }, { opacity: 1, duration: 0.22 });
    gsap.fromTo(cardRef.current,
      { opacity: 0, scale: 0.85, y: 20 },
      { opacity: 1, scale: 1, y: 0, duration: 0.35, ease: 'back.out(1.5)' }
    );
  }, []);

  const handleSave = () => {
    if (!title.trim()) return;
    if (cards.length === 0) return setError('A deck needs at least one question.');
    if (cards.some((card) => !card.question.trim() || !card.answerId || (card.type === 'multiple-choice' && card.options.some((option) => !option.text.trim())))) {
      setError('Every question, answer, and option needs text before saving.');
      return;
    }
    onSave({ title: title.trim(), subject: subject.trim(), notes: notes.trim(), cards });
    handleClose();
  };

  const updateCard = (index, patch) => setCards((current) => current.map((card, cardIndex) => cardIndex === index ? { ...card, ...patch } : card));
  const updateOption = (cardIndex, optionIndex, text) => setCards((current) => current.map((card, index) => index === cardIndex ? {
    ...card,
    options: card.options.map((option, currentOptionIndex) => currentOptionIndex === optionIndex ? { ...option, text } : option),
  } : card));
  const removeCard = (cardIndex) => setCards((current) => current.filter((_, index) => index !== cardIndex));
  const addQuestion = () => setCards((current) => [...current, {
    type: 'multiple-choice',
    question: 'New question?',
    options: ['A', 'B', 'C', 'D'].map((id) => ({ id, text: '' })),
    answerId: 'A',
  }]);
  const addIdentification = () => setCards((current) => [...current, {
    type: 'identification', question: 'New identification question?', options: [], answerId: '', tag: '',
  }]);

  const handleClose = () => {
    gsap.to(cardRef.current, { opacity: 0, scale: 0.88, y: 12, duration: 0.18, ease: 'power2.in' });
    gsap.to(overlayRef.current, { opacity: 0, duration: 0.2, onComplete: onClose });
  };

  return (
    <div ref={overlayRef} className="modal-overlay" onClick={e => e.target === overlayRef.current && handleClose()}>
      <div ref={cardRef} className="edit-modal sketch-card">
        <button type="button" className="modal-close-btn" onClick={handleClose} aria-label="Close deck editor"><i className="bx bx-x" /></button>
        <i className="bx bx-pencil settings-pin" />
        <h3 className="settings-title">Edit Deck</h3>

        <div className="edit-form">
          <div className="form-group-row">
            <label className="settings-label">Deck Title</label>
            <input
              className="sketch-input"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Deck title"
            />
          </div>
          <div className="form-group-row">
            <label className="settings-label">Subject / Tag</label>
            <input
              className="sketch-input"
              value={subject}
              onChange={e => setSubject(e.target.value)}
              placeholder="e.g. Chemistry, History…"
            />
          </div>
          <div className="form-group-row">
            <label className="settings-label">Shared deck notes</label>
            <textarea className="sketch-textarea" rows={3} maxLength={1000} value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Context or study instructions for anyone opening the shared deck." />
            <span className="edit-count">{notes.length}/1000</span>
          </div>

          <div className="question-editor-list">
            <h4><i className="bx bx-edit" /> Quiz questions</h4>
            {cards.map((card, cardIndex) => (
              <section className="question-editor" key={`${cardIndex}-${card.type}`}>
                <div className="question-editor-heading"><label className="settings-label">Question {cardIndex + 1}</label><button type="button" className="question-remove" onClick={() => removeCard(cardIndex)}><i className="bx bx-trash" /> Remove</button></div>
                <textarea className="sketch-textarea" rows={2} value={card.question} onChange={(event) => updateCard(cardIndex, { question: event.target.value })} />
                <label className="correct-answer-field">Card tag (optional)<input className="sketch-input" maxLength={40} value={card.tag || ''} onChange={(event) => updateCard(cardIndex, { tag: event.target.value })} placeholder="e.g. Cell biology" /></label>
                {card.type === 'multiple-choice' ? (
                  <>
                    <div className="option-editor-grid">
                      {card.options.map((option, optionIndex) => (
                        <label key={option.id}><span>{option.id}</span><input className="sketch-input" value={option.text} onChange={(event) => updateOption(cardIndex, optionIndex, event.target.value)} /></label>
                      ))}
                    </div>
                    <label className="correct-answer-field">Correct answer<select className="sketch-input" value={card.answerId} onChange={(event) => updateCard(cardIndex, { answerId: event.target.value })}>{card.options.map((option) => <option key={option.id} value={option.id}>{option.id}. {option.text || 'Untitled option'}</option>)}</select></label>
                  </>
                ) : (
                  <label className="correct-answer-field">Answer<input className="sketch-input" value={card.answerId || ''} onChange={(event) => updateCard(cardIndex, { answerId: event.target.value })} /></label>
                )}
              </section>
            ))}
            <button type="button" className="btn-sketch" onClick={addQuestion}><i className="bx bx-plus" /> Add Question</button>
            <button type="button" className="btn-sketch" onClick={addIdentification}><i className="bx bx-pencil" /> Add Identification</button>
          </div>
        </div>

        {error && <p className="edit-error" role="alert">{error}</p>}

        <div className="settings-actions" style={{ marginTop: 20 }}>
          <button className="btn-sketch primary" onClick={handleSave} disabled={!title.trim()}>
            <i className="bx bxs-save" /> Save Changes
          </button>
          <button className="btn-sketch" onClick={handleClose}>Cancel</button>
        </div>
      </div>

      <style>{`
        .edit-modal {
          width: min(760px, 94vw);
          padding: 40px 28px 28px;
          position: relative;
          background: var(--green-bg);
          max-height: 90vh;
          overflow-y: auto;
        }
        .edit-form { display: flex; flex-direction: column; gap: 14px; }
        .form-group-row { display: flex; flex-direction: column; gap: 6px; }
        .edit-count { align-self:flex-end; color:var(--ink-faded); font-size:.8rem; }
        .question-editor-list { display:grid; gap:14px; margin-top:8px; }
        .question-editor-list h4 { font-size:1.05rem; }
        .question-editor { display:grid; gap:10px; padding:16px; background:#fff; border:2px dashed var(--border); border-radius:12px; }
        .question-editor-heading { display:flex; align-items:center; justify-content:space-between; gap:10px; }
        .question-remove { border:0; background:transparent; color:var(--wrong); cursor:pointer; font:600 .82rem var(--font-display); }
        .option-editor-grid { display:grid; grid-template-columns:1fr 1fr; gap:10px; }
        .option-editor-grid label { display:flex; gap:8px; align-items:center; font:700 .9rem var(--font-display); }
        .option-editor-grid label span { width:20px; }
        .correct-answer-field { display:grid; gap:6px; font:700 .9rem var(--font-display); }
        .edit-error { color:var(--wrong); background:var(--wrong-bg); border:1px solid var(--wrong); border-radius:8px; padding:9px 11px; margin-top:14px; }
        @media (max-width:600px) { .edit-modal { padding:36px 16px 20px; } .option-editor-grid { grid-template-columns:1fr; } }
      `}</style>
    </div>
  );
}

// ── Main Decklist ─────────────────────────────────────────────
export default function Decklist({ onSelectDeck, onAddDeck, onShowToast, userId, refreshKey }) {
  const [decks,       setDecks]      = useState([]);
  const [confirmDel,  setConfirm]    = useState(null);
  const [settingsDeck, setSettingsDeck] = useState(null);
  const [editDeck,    setEditDeck]   = useState(null);
  const gridRef = useRef(null);

  const refresh = async () => {
    try {
      setDecks(await listDecks(userId));
    } catch (error) {
      onShowToast?.(`Error: ${error.message}`);
    }
  };

  useEffect(() => {
    let active = true;
    listDecks(userId)
      .then((nextDecks) => active && setDecks(nextDecks))
      .catch((error) => active && onShowToast?.(`Error: ${error.message}`));
    return () => { active = false; };
  }, [onShowToast, userId, refreshKey]);

  useEffect(() => {
    if (gridRef.current) {
      const cards = gridRef.current.querySelectorAll('.deck-card');
      gsap.fromTo(cards,
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, stagger: 0.07, duration: 0.4, ease: 'power3.out' }
      );
    }
  }, []);

  const handleDelete = async (id) => {
    try {
      await removeDeck(id, userId);
      await refresh();
      setConfirm(null);
    } catch (error) {
      onShowToast?.(`Error: ${error.message}`);
    }
  };

  const handleArchive = async (id, title) => {
    try {
      await archiveDeck(id, userId);
      await refresh();
      onShowToast?.(`"${title}" archived — deletes in 30 days.`);
    } catch (error) {
      onShowToast?.(`Error: ${error.message}`);
    }
  };

  const handleSaveSettings = async (deckId, updates) => {
    await updateDeck(deckId, updates, userId);
    await refresh();
    onShowToast?.('Settings saved!');
    setSettingsDeck(null);
  };

  const handleSaveEdit = async (deckId, updates) => {
    await updateDeck(deckId, updates, userId);
    await refresh();
    onShowToast?.('Deck updated!');
    setEditDeck(null);
  };

  // Shuffle cards before starting quiz
  const handlePlay = (deck) => {
    const shuffled = { ...deck, cards: shuffleCopy(deck.cards) };
    onSelectDeck(shuffled, 'quiz');
  };

  const handleShare = async (deck) => {
    if (!userId) return onShowToast?.('Error: Sign in to create a shareable cloud link.');
    try {
      const shared = await updateDeck(deck.id, { isPublic: !deck.isPublic }, userId);
      await refresh();
      if (shared.isPublic) {
        await navigator.clipboard.writeText(getShareUrl(deck.id));
        onShowToast?.('Share link copied. Anyone with it can study this deck.');
      } else {
        onShowToast?.('Sharing turned off for this deck.');
      }
    } catch (error) {
      onShowToast?.(`Error: ${error.message}`);
    }
  };

  return (
    <div className="decklist-page inner-page-wrap">
      <div className="decklist-header">
        <div>
          <h2 className="decklist-title">
            <i className="bx bx-collection" /> My Decks
          </h2>
          <p className="decklist-sub">
            {decks.length} / 7 decks used
          </p>
        </div>
        {decks.length < 7 && (
          <button id="btn-add-deck" className="btn-sketch primary" onClick={onAddDeck}>
            <i className="bx bx-plus" /> New Deck
          </button>
        )}
      </div>

      {decks.length === 0 ? (
        <div className="decklist-empty sketch-card">
          <i className="bx bx-book-open empty-icon" />
          <h3>No decks yet!</h3>
          <p>Create your first deck by pasting quiz questions from AI.</p>
          <button id="btn-create-first" className="btn-sketch primary" onClick={onAddDeck}>
            <i className="bx bx-plus" /> Create First Deck
          </button>
        </div>
      ) : (
        <div ref={gridRef} className="deck-grid">
          {decks.map((deck, i) => {
            const color = DECK_COLORS[i % DECK_COLORS.length];
            const lastRun = deck.history?.[deck.history.length - 1];
            return (
              <div
                key={deck.id}
                className="deck-card sketch-card"
                style={{ '--deck-bg': color.bg, '--deck-border': color.border }}
              >
                {/* Delete confirm overlay */}
                {confirmDel === deck.id && (
                  <div className="delete-overlay">
                    <p>Delete <strong>{deck.title}</strong>?</p>
                    <div className="delete-actions">
                      <button className="btn-sketch danger" onClick={() => handleDelete(deck.id)}>
                        <i className="bx bx-trash" /> Yes, delete
                      </button>
                      <button className="btn-sketch" onClick={() => setConfirm(null)}>
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                <div className="deck-card-top">
                  <div className="deck-type"><span className="deck-icon-wrap"><i className={`bx ${color.icon} deck-icon`} /></span><span>{deck.sharedBy ? 'Saved deck' : 'My deck'}</span></div>
                  <details className="deck-menu">
                    <summary aria-label={`More actions for ${deck.title}`}><i className="bx bx-dots-horizontal-rounded" /></summary>
                    <div className="deck-menu-panel">
                      <button onClick={() => setEditDeck(deck)}><i className="bx bx-edit-alt" /> Edit deck</button>
                      <button onClick={() => setSettingsDeck(deck)}><i className="bx bx-slider-alt" /> Quiz settings</button>
                      <button onClick={() => handleShare(deck)}><i className={`bx ${deck.isPublic ? 'bx-lock' : 'bx-share-alt'}`} /> {deck.isPublic ? 'Stop sharing' : 'Share deck'}</button>
                      <button onClick={() => handleArchive(deck.id, deck.title)}><i className="bx bx-archive" /> Archive</button>
                      <button className="danger" onClick={(event) => { event.currentTarget.closest('details').open = false; setConfirm(deck.id); }}><i className="bx bx-trash" /> Delete</button>
                    </div>
                  </details>
                </div>

                <div className="deck-info">
                  <h3 className="deck-name">{deck.title}</h3>
                  {deck.subject && (
                    <span className="deck-subject">
                      <i className="bx bx-tag" /> {deck.subject}
                    </span>
                  )}
                  {deck.sharedBy && <div className="deck-shared-by"><i className="bx bx-user-pin" /><span>Shared by <strong>{deck.sharedBy.displayName || `@${deck.sharedBy.username}`}</strong>{deck.sharedBy.username && <small>@{deck.sharedBy.username}</small>}</span></div>}
                  <div className="deck-meta"><span><i className="bx bx-card" /> {deck.cards.length} cards</span><span><i className="bx bx-time" /> {deck.timerSeconds || 20}s</span>{deck.isPublic && <span className="deck-public"><i className="bx bx-link" /> Shared</span>}</div>
                  {deck.notes && <p className="deck-notes-preview"><i className="bx bx-note" /> {deck.notes}</p>}
                  {lastRun && (
                    <p className="deck-last-score">
                      Last: {lastRun.score}/{lastRun.total} (
                      {Math.round((lastRun.score / lastRun.total) * 100)}%)
                    </p>
                  )}
                </div>

                <div className="deck-actions">
                  <button
                    id={`btn-play-${deck.id}`}
                    className="btn-sketch primary"
                    onClick={() => handlePlay(deck)}
                  >
                    <i className="bx bx-shuffle" /> Shuffle & Play
                  </button>
                  {lastRun?.wrongIds?.length > 0 && (
                    <button
                      id={`btn-review-${deck.id}`}
                      className="btn-sketch"
                      onClick={() => onSelectDeck(deck, 'review')}
                    >
                      <i className="bx bx-history" /> Review Wrong
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          {decks.length < 7 && (
            <button type="button" className="deck-card deck-card--empty" onClick={onAddDeck}>
              <i className="bx bx-plus-circle empty-slot-icon" />
              <span>Create another deck</span>
              <small>{7 - decks.length} slot{7 - decks.length === 1 ? '' : 's'} remaining</small>
            </button>
          )}
        </div>
      )}

      {/* Settings Modal */}
      {settingsDeck && (
        <SettingsModal
          deck={settingsDeck}
          onClose={() => setSettingsDeck(null)}
          onSave={(updates) => handleSaveSettings(settingsDeck.id, updates)}
        />
      )}

      {/* Edit Modal */}
      {editDeck && (
        <EditModal
          deck={editDeck}
          onClose={() => setEditDeck(null)}
          onSave={(updates) => handleSaveEdit(editDeck.id, updates)}
        />
      )}

      <style>{`
        .decklist-page {
          max-width: 900px;
          margin: 0 auto;
          padding: 32px 20px 60px;
          width: 100%;
        }

        .decklist-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 16px;
          margin-bottom: 28px;
          flex-wrap: wrap;
        }

        .decklist-title {
          font-size: 2rem;
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 4px;
        }

        .decklist-sub {
          color: var(--ink-faded);
          font-size: 0.95rem;
        }

        /* Grid */
        .deck-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
          gap: 20px;
        }

        /* Deck card */
        .deck-card {
          padding: 0;
          background: #fff;
          display: flex;
          flex-direction: column;
          gap: 12px;
          position: relative;
          overflow: visible;
          transition: transform 0.12s;
        }
        .deck-card:hover { transform: translateY(-3px); }

        .deck-card-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding:14px 16px;
          background:var(--deck-bg, var(--paper));
          border-bottom:1.5px solid var(--deck-border, var(--border));
        }

        .deck-type { display:flex; align-items:center; gap:9px; color:var(--ink-light); font:700 .82rem var(--font-display); text-transform:uppercase; letter-spacing:.04em; }

        .deck-icon-wrap {
          width: 36px; height: 36px;
          border-radius: 10px;
          background: rgba(255,255,255,0.7);
          border: 2px solid var(--deck-border, var(--border));
          display: flex; align-items: center; justify-content: center;
        }
        .deck-icon { font-size: 1.5rem; color: var(--ink); }

        .deck-menu { position:relative; }
        .deck-menu summary { list-style:none; width:34px; height:34px; display:grid; place-items:center; border:1.5px solid var(--ink); border-radius:50%; background:#fff; cursor:pointer; font-size:1.2rem; }
        .deck-menu summary::-webkit-details-marker { display:none; }
        .deck-menu-panel { position:absolute; z-index:20; top:40px; right:0; width:175px; padding:6px; display:grid; gap:2px; background:#fff; border:2px solid var(--ink); border-radius:10px; box-shadow:4px 4px 0 var(--ink); }
        .deck-menu-panel button { display:flex; align-items:center; gap:8px; width:100%; padding:8px 9px; border:0; border-radius:6px; background:transparent; color:var(--ink); cursor:pointer; font:600 .84rem var(--font-body); text-align:left; }
        .deck-menu-panel button:hover { background:var(--paper-dark); }
        .deck-menu-panel button.danger { color:var(--wrong); }

        .deck-info { flex: 1; padding:16px 18px 6px; }
        .deck-name {
          font-size: 1.15rem;
          margin-bottom: 4px;
        }
        .deck-subject {
          font-size: 0.85rem;
          color: var(--ink-faded);
          display: flex;
          align-items: center;
          gap: 4px;
          margin-top: 3px;
        }
        .deck-meta { display:flex; flex-wrap:wrap; gap:7px 12px; margin-top:14px; padding-top:11px; border-top:1px dashed var(--border); color:var(--ink-faded); font-size:.82rem; }
        .deck-meta span { display:flex; align-items:center; gap:4px; }
        .deck-public { color:var(--correct); font-weight:700; }
        .deck-shared-by { display:flex; align-items:flex-start; gap:7px; margin-top:12px; padding:9px 10px; border-radius:8px; background:var(--green-bg); color:var(--ink-light); font-size:.82rem; }
        .deck-shared-by > span { display:grid; line-height:1.25; }
        .deck-shared-by small { color:var(--ink-faded); }
        .deck-notes-preview { color:var(--ink-faded); font-size:.86rem; line-height:1.45; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; }
        .deck-last-score {
          font-size: 0.85rem;
          color: var(--correct);
          display: flex;
          align-items: center;
          gap: 4px;
          margin-top: 3px;
          font-weight: 600;
        }

        .deck-actions {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
          padding:10px 18px 18px;
        }
        .deck-actions .btn-sketch {
          flex: 1;
          font-size: 0.9rem;
          padding: 8px 10px;
          justify-content: center;
        }

        /* Empty slot */
        .deck-card--empty {
          border: 2.5px dashed var(--border);
          box-shadow: none;
          background: transparent;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          min-height: 160px;
          gap: 10px;
          color: var(--ink-faded);
          font-family: var(--font-display);
          font-size: 1rem;
          transition: border-color 0.2s, color 0.2s;
          overflow:hidden;
        }
        .deck-card--empty small { font:400 .8rem var(--font-body); }
        .deck-card--empty:hover { border-color: var(--purple); color: var(--purple); }
        .empty-slot-icon { font-size: 2rem; }

        /* Empty state */
        .decklist-empty {
          padding: 48px 32px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 16px;
          text-align: center;
        }
        .empty-icon { font-size: 4rem; color: var(--border); }

        /* Delete overlay */
        .delete-overlay {
          position: absolute;
          inset: 0;
          background: rgba(255,255,255,0.95);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 14px;
          z-index: 10;
          padding: 20px;
          text-align: center;
          font-size: 1rem;
          border-radius: inherit;
          animation: fadeIn 0.18s ease;
        }
        .delete-actions {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
          justify-content: center;
        }

        @media (max-width: 480px) {
          .decklist-page { padding: 24px 14px 48px; }
          .deck-grid { grid-template-columns: 1fr; }
          .decklist-title { font-size: 1.6rem; }
        }
      `}</style>
    </div>
  );
}
