import { useState, useCallback, useRef, useEffect } from 'react'
import './App.css'
import TranslatePanel from './components/TranslatePanel'
import Header from './components/Header'
import Footer from './components/Footer'
import ParticleBackground from './components/ParticleBackground'

const API_BASE = 'http://localhost:8000'

// Direction: 'vie_to_zho' or 'zho_to_vie'
const LANG_CONFIG = {
  vie_to_zho: { source: 'vie_Latn', target: 'zho_Hans', sourceLabel: 'Tiếng Việt', targetLabel: '中文', sourceFlag: '🇻🇳', targetFlag: '🇨🇳' },
  zho_to_vie: { source: 'zho_Hans', target: 'vie_Latn', sourceLabel: '中文', targetLabel: 'Tiếng Việt', sourceFlag: '🇨🇳', targetFlag: '🇻🇳' },
}

function App() {
  const [direction, setDirection] = useState('vie_to_zho')
  const [inputText, setInputText] = useState('')
  const [outputText, setOutputText] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const [charCount, setCharCount] = useState(0)
  const [history, setHistory] = useState([])
  const [showHistory, setShowHistory] = useState(false)
  const debounceRef = useRef(null)
  const MAX_CHARS = 2000

  const langConf = LANG_CONFIG[direction]

  const translate = useCallback(async (text) => {
    if (!text.trim()) { setOutputText(''); return }
    setIsLoading(true)
    setError(null)
    try {
      const conf = LANG_CONFIG[direction]
      const res = await fetch(`${API_BASE}/translate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, target_lang: conf.target }),
      })
      if (!res.ok) throw new Error(`Lỗi server: ${res.status}`)
      const data = await res.json()
      const result = data.translation || ''
      setOutputText(result)
      if (result && text.trim()) {
        setHistory(prev => [
          { id: Date.now(), source: text, target: result, direction, timestamp: new Date() },
          ...prev.slice(0, 19)
        ])
      }
    } catch (err) {
      setError(err.message || 'Không thể kết nối đến server dịch thuật.')
      setOutputText('')
    } finally {
      setIsLoading(false)
    }
  }, [direction])

  const handleInputChange = (val) => {
    if (val.length > MAX_CHARS) return
    setInputText(val)
    setCharCount(val.length)
    setError(null)
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => translate(val), 800)
  }

  const handleSwapDirection = () => {
    setDirection(d => d === 'vie_to_zho' ? 'zho_to_vie' : 'vie_to_zho')
    setInputText(outputText)
    setOutputText(inputText)
    setCharCount(outputText.length) // ✅ outputText chưa bị set lại tại thời điểm này
                                    // nên đọc được đúng giá trị
  }

  const handleClear = () => {
    setInputText('')
    setOutputText('')
    setCharCount(0)
    setError(null)
  }

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text)
  }

  const handleLoadHistory = (item) => {
    setDirection(item.direction)
    setInputText(item.source)
    setOutputText(item.target)
    setCharCount(item.source.length)
    setShowHistory(false)
  }

  useEffect(() => {
    return () => clearTimeout(debounceRef.current)
  }, [])

  return (
    <div className="app-wrapper">
      <ParticleBackground />
      <Header
        showHistory={showHistory}
        setShowHistory={setShowHistory}
        historyCount={history.length}
      />

      <main className="main-content animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
        <div className="hero-section animate-fade-in-up">
          <h1 className="hero-title">
            Dịch Thuật <span className="gradient-text">Thông Minh</span>
          </h1>
          <p className="hero-sub">Việt ↔ Trung · Chính xác · Tức thì · Miễn phí</p>
        </div>

        <TranslatePanel
          langConf={langConf}
          direction={direction}
          inputText={inputText}
          outputText={outputText}
          isLoading={isLoading}
          error={error}
          charCount={charCount}
          maxChars={MAX_CHARS}
          onInputChange={handleInputChange}
          onSwap={handleSwapDirection}
          onClear={handleClear}
          onCopy={handleCopy}
          onTranslate={() => translate(inputText)}
        />

        {showHistory && history.length > 0 && (
          <div className="history-panel animate-fade-in-up">
            <div className="history-header">
              <h3>📋 Lịch sử dịch</h3>
              <button className="btn-ghost" onClick={() => setHistory([])}>Xóa tất cả</button>
            </div>
            <div className="history-list">
              {history.map(item => (
                <div key={item.id} className="history-item" onClick={() => handleLoadHistory(item)}>
                  <div className="history-langs">
                    {LANG_CONFIG[item.direction].sourceFlag} → {LANG_CONFIG[item.direction].targetFlag}
                    <span className="history-time">{item.timestamp.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                  <div className="history-source">{item.source.slice(0, 80)}{item.source.length > 80 ? '…' : ''}</div>
                  <div className="history-target">{item.target.slice(0, 80)}{item.target.length > 80 ? '…' : ''}</div>
                </div>
              ))}
            </div>
          </div>
        )}


      </main>

      <Footer />
    </div>
  )
}

export default App
