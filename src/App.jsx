import { useEffect, useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'

function App() {
  const [count, setCount] = useState(0)
  const [step, setStep] = useState(1)
  const [minEnabled, setMinEnabled] = useState(false)
  const [maxEnabled, setMaxEnabled] = useState(false)
  const [min, setMin] = useState(-10)
  const [max, setMax] = useState(10)
  const [history, setHistory] = useState([])
  const [redo, setRedo] = useState([])
  const [setInput, setSetInput] = useState('')
  const [pulse, setPulse] = useState(0)

  const makeId = () => `${Date.now()}-${Math.random().toString(16).slice(2)}`

  const clampValue = (value, minOn, maxOn, minVal, maxVal) => {
    let next = value
    if (minOn) {
      next = Math.max(next, minVal)
    }
    if (maxOn) {
      next = Math.min(next, maxVal)
    }
    return next
  }

  const clamp = (value) => clampValue(value, minEnabled, maxEnabled, min, max)

  useEffect(() => {
    setPulse((prev) => prev + 1)
  }, [count])

  useEffect(() => {
    if (minEnabled && maxEnabled && min > max) {
      setMax(min)
    }
  }, [min, max, minEnabled, maxEnabled])

  useEffect(() => {
    setCount((prev) => clamp(prev))
  }, [minEnabled, maxEnabled, min, max])

  const recordAction = (entry) => {
    setHistory((prev) => {
      const next = [...prev, entry]
      return next.length > 80 ? next.slice(-80) : next
    })
    setRedo([])
  }

  const applyDelta = (delta, label) => {
    setCount((prev) => {
      const next = clamp(prev + delta)
      recordAction({
        id: makeId(),
        label,
        delta,
        value: next,
      })
      return next
    })
  }

  const setCountDirect = (value, label) => {
    setCount((prev) => {
      const next = clamp(value)
      recordAction({
        id: makeId(),
        label,
        delta: next - prev,
        value: next,
      })
      return next
    })
  }

  const handleReset = () => setCountDirect(0, 'Reset')

  const handleRandomize = () => {
    const fallbackRange = 50
    const minBound = minEnabled ? min : maxEnabled ? max - fallbackRange : -fallbackRange
    const maxBound = maxEnabled ? max : minEnabled ? min + fallbackRange : fallbackRange
    const low = Math.min(minBound, maxBound)
    const high = Math.max(minBound, maxBound)
    const value = Math.floor(Math.random() * (high - low + 1)) + low
    setCountDirect(value, 'Randomize')
  }

  const handleSetSubmit = (event) => {
    event.preventDefault()
    if (setInput.trim() === '') {
      return
    }
    const parsed = Number(setInput)
    if (Number.isNaN(parsed)) {
      return
    }
    setCountDirect(Math.round(parsed), 'Set')
    setSetInput('')
  }

  const handleMinChange = (event) => {
    const { value } = event.target
    if (value === '') {
      return
    }
    const next = Number(value)
    if (Number.isNaN(next)) {
      return
    }
    setMin(next)
    if (next > max) {
      setMax(next)
    }
  }

  const handleMaxChange = (event) => {
    const { value } = event.target
    if (value === '') {
      return
    }
    const next = Number(value)
    if (Number.isNaN(next)) {
      return
    }
    setMax(next)
    if (next < min) {
      setMin(next)
    }
  }

  const handleUndo = () => {
    setHistory((prev) => {
      if (prev.length === 0) {
        return prev
      }
      const newHistory = prev.slice(0, -1)
      const last = prev[prev.length - 1]
      setRedo((redoPrev) => [...redoPrev, last])
      const nextValue = newHistory.length
        ? newHistory[newHistory.length - 1].value
        : clamp(0)
      setCount(nextValue)
      return newHistory
    })
  }

  const handleRedo = () => {
    setRedo((prev) => {
      if (prev.length === 0) {
        return prev
      }
      const newRedo = prev.slice(0, -1)
      const last = prev[prev.length - 1]
      setHistory((historyPrev) => [
        ...historyPrev,
        {
          ...last,
          id: makeId(),
          label: `Redo: ${last.label}`,
        },
      ])
      setCount(last.value)
      return newRedo
    })
  }

  const canDecrement = !minEnabled || count > min
  const canIncrement = !maxEnabled || count < max
  const canUndo = history.length > 0
  const canRedo = redo.length > 0
  const historyDisplay = [...history].slice(-8).reverse()

  return (
    <div className="app">
      <header className="header">
        <div className="logo-row">
          <a href="https://vite.dev" target="_blank" rel="noreferrer">
            <img src={viteLogo} className="logo" alt="Vite logo" />
          </a>
          <a href="https://react.dev" target="_blank" rel="noreferrer">
            <img src={reactLogo} className="logo logo-react" alt="React logo" />
          </a>
        </div>
        <div className="branding">
          <p className="eyebrow">Playful Counter Lab</p>
          <h1>Vite + React Counter Remix</h1>
          <p className="subtitle">
            Tune your step, set limits, and track every move with a history trail.
          </p>
        </div>
      </header>

      <main className="grid">
        <section className="card">
          <div className="section-title">Counter</div>
          <div className={`count-display ${pulse % 2 === 0 ? 'pop-a' : 'pop-b'}`}>
            {count}
          </div>
          <div className="count-meta">
            Step {step}
            {minEnabled || maxEnabled ? (
              <span className="range-pill">
                {minEnabled ? `Min ${min}` : 'Min off'} ·{' '}
                {maxEnabled ? `Max ${max}` : 'Max off'}
              </span>
            ) : (
              <span className="range-pill">Limits off</span>
            )}
          </div>

          <div className="controls-row">
            <button
              className="btn primary"
              onClick={() => applyDelta(-step, 'Decrement')}
              disabled={!canDecrement}
              aria-label="Decrement"
            >
              -{step}
            </button>
            <button
              className="btn primary"
              onClick={() => applyDelta(step, 'Increment')}
              disabled={!canIncrement}
              aria-label="Increment"
            >
              +{step}
            </button>
          </div>

          <div className="controls-row">
            <button className="btn secondary" onClick={handleReset}>
              Reset
            </button>
            <button className="btn ghost" onClick={handleRandomize}>
              Randomize
            </button>
          </div>

          <form className="set-form" onSubmit={handleSetSubmit}>
            <label htmlFor="set-input">Set value</label>
            <div className="input-row">
              <input
                id="set-input"
                type="number"
                value={setInput}
                onChange={(event) => setSetInput(event.target.value)}
                placeholder="Type a number"
                aria-label="Set value"
              />
              <button className="btn secondary" type="submit">
                Set
              </button>
            </div>
          </form>
        </section>

        <section className="card">
          <div className="section-title">Fine-tune</div>

          <div className="slider-block">
            <label htmlFor="step-range">Step size</label>
            <div className="slider-row">
              <input
                id="step-range"
                type="range"
                min="1"
                max="10"
                value={step}
                onChange={(event) => setStep(Number(event.target.value))}
              />
              <span className="chip">{step}</span>
            </div>
          </div>

          <fieldset className="limits">
            <legend>Limits</legend>
            <div className="limit-row">
              <label className="toggle">
                <input
                  type="checkbox"
                  checked={minEnabled}
                  onChange={(event) => setMinEnabled(event.target.checked)}
                />
                <span>Min</span>
              </label>
              <input
                type="number"
                value={min}
                onChange={handleMinChange}
                disabled={!minEnabled}
                aria-label="Minimum value"
              />
            </div>
            <div className="limit-row">
              <label className="toggle">
                <input
                  type="checkbox"
                  checked={maxEnabled}
                  onChange={(event) => setMaxEnabled(event.target.checked)}
                />
                <span>Max</span>
              </label>
              <input
                type="number"
                value={max}
                onChange={handleMaxChange}
                disabled={!maxEnabled}
                aria-label="Maximum value"
              />
            </div>
          </fieldset>

          <fieldset className="history">
            <legend>History</legend>
            <div className="history-actions">
              <button className="btn ghost" onClick={handleUndo} disabled={!canUndo}>
                Undo
              </button>
              <button className="btn ghost" onClick={handleRedo} disabled={!canRedo}>
                Redo
              </button>
            </div>
            <ul className="history-list">
              {historyDisplay.length === 0 ? (
                <li className="history-empty">No moves yet. Start tapping!</li>
              ) : (
                historyDisplay.map((entry) => (
                  <li key={entry.id} className="history-item">
                    <span className="history-label">{entry.label}</span>
                    <span
                      className={`history-delta ${
                        entry.delta > 0 ? 'pos' : entry.delta < 0 ? 'neg' : 'zero'
                      }`}
                    >
                      {entry.delta > 0 ? `+${entry.delta}` : entry.delta}
                    </span>
                    <span className="history-value">{entry.value}</span>
                  </li>
                ))
              )}
            </ul>
          </fieldset>
        </section>
      </main>
    </div>
  )
}

export default App
