import { useState, useRef } from 'react'
import './TranslatePanel.css'

const CopyIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="9" y="9" width="13" height="13" rx="2"/>
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
  </svg>
)
const CheckIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
)
const SwapIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M7 16V4m0 0L3 8m4-4 4 4"/>
    <path d="M17 8v12m0 0 4-4m-4 4-4-4"/>
  </svg>
)
const TranslateIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/>
    <path d="M2 5h12"/><path d="M7 2h1"/>
    <path d="m22 22-5-10-5 10"/><path d="M14 18h6"/>
  </svg>
)

function CopyButton({ text, onCopy }) {
  const [copied, setCopied] = useState(false)
  const handleCopy = () => {
    onCopy(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  return (
    <button className={`icon-btn ${copied ? 'copied' : ''}`} onClick={handleCopy} title="Sao chép" disabled={!text}>
      {copied ? <CheckIcon /> : <CopyIcon />}
      <span>{copied ? 'Đã chép' : 'Sao chép'}</span>
    </button>
  )
}

function Spinner() {
  return (
    <div className="spinner-wrap">
      <div className="spinner-ring"></div>
      <span>Đang dịch…</span>
    </div>
  )
}

export default function TranslatePanel({
  langConf, direction, inputText, outputText, isLoading,
  error, charCount, maxChars, onInputChange, onSwap,
  onClear, onCopy, onTranslate
}) {
  const textareaRef = useRef(null)
  const [focused, setFocused] = useState(false)

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText()
      onInputChange(inputText + text)
      textareaRef.current?.focus()
    } catch {}
  }

  return (
    <section className="translate-panel">
      {/* Lang bar */}
      <div className="lang-bar">
        <div className="lang-tag source">
          <span className="lang-flag">{langConf.sourceFlag}</span>
          <span className="lang-label">{langConf.sourceLabel}</span>
        </div>

        <button id="btn-swap" className="swap-btn" onClick={onSwap} title="Đổi chiều dịch">
          <div className="swap-icon-wrap">
            <SwapIcon />
          </div>
          <span className="swap-label">Đổi chiều</span>
        </button>

        <div className="lang-tag target">
          <span className="lang-flag">{langConf.targetFlag}</span>
          <span className="lang-label">{langConf.targetLabel}</span>
        </div>
      </div>

      {/* Editor row */}
      <div className="editors-row">
        {/* Source */}
        <div className={`editor-box source-box ${focused ? 'focused' : ''}`}>
          <div className="editor-toolbar">
            <span className="editor-label">Văn bản gốc</span>
            <div className="toolbar-actions">
              <button className="icon-btn" onClick={handlePaste} title="Dán từ clipboard">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>
                  <rect x="8" y="2" width="8" height="4" rx="1" ry="1"/>
                </svg>
                <span>Dán</span>
              </button>
              {inputText && (
                <button className="icon-btn danger" onClick={onClear} title="Xóa">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                  </svg>
                  <span>Xóa</span>
                </button>
              )}
              <CopyButton text={inputText} onCopy={onCopy} />
            </div>
          </div>

          <textarea
            ref={textareaRef}
            id="source-textarea"
            className="editor-textarea"
            placeholder={`Nhập ${langConf.sourceLabel} để dịch sang ${langConf.targetLabel}…`}
            value={inputText}
            onChange={e => onInputChange(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            spellCheck={false}
            autoComplete="off"
          />

          <div className="editor-footer">
            <div className={`char-count ${charCount > maxChars * 0.9 ? 'warning' : ''}`}>
              {charCount} / {maxChars}
            </div>
            <button
              id="btn-translate"
              className="translate-btn"
              onClick={onTranslate}
              disabled={!inputText.trim() || isLoading}
            >
              <TranslateIcon />
              Dịch ngay
            </button>
          </div>
        </div>

        {/* Divider */}
        <div className="panel-divider">
          <div className="divider-line"></div>
          <div className="divider-dot"></div>
          <div className="divider-line"></div>
        </div>

        {/* Target */}
        <div className="editor-box target-box">
          <div className="editor-toolbar">
            <span className="editor-label">Bản dịch</span>
            <div className="toolbar-actions">
              {outputText && <CopyButton text={outputText} onCopy={onCopy} />}
            </div>
          </div>

          <div className="output-area" id="output-area">
            {isLoading ? (
              <Spinner />
            ) : error ? (
              <div className="error-state">
                <div className="error-icon">⚠️</div>
                <div className="error-title">Lỗi kết nối</div>
                <div className="error-desc">{error}</div>
              </div>
            ) : outputText ? (
              <div className="output-text animate-fade-in">
                {outputText}
              </div>
            ) : (
              <div className="placeholder-state">
                <div className="placeholder-icon">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2">
                    <path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/>
                    <path d="M2 5h12"/><path d="M7 2h1"/>
                    <path d="m22 22-5-10-5 10"/><path d="M14 18h6"/>
                  </svg>
                </div>
                <p>Bản dịch sẽ hiện ở đây</p>
                <small>Tự động dịch khi bạn gõ</small>
              </div>
            )}
          </div>

          {outputText && !isLoading && !error && (
            <div className="quality-bar">
              <div className="quality-label">
                <span className="quality-dot"></span>
                Dịch bởi NLLB-200 + LoRA
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
