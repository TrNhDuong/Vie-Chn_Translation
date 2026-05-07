import './Footer.css'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <span className="footer-logo-text">VieChn AI</span>
          <span className="footer-sep">·</span>
          <span className="footer-copy">Dịch máy Việt ↔ Trung</span>
        </div>
        <div className="footer-links">
          <a href="https://huggingface.co/facebook/nllb-200-distilled-1.3B" target="_blank" rel="noopener noreferrer">
            NLLB-200
          </a>
          <a href="https://huggingface.co/duongbambo/Finetune-NLLB-200-Distilled-1.3B" target="_blank" rel="noopener noreferrer">
            Fine-tuned Model
          </a>
        </div>
        <div className="footer-tech">
          <span className="tech-pill">React</span>
          <span className="tech-pill">FastAPI</span>
          <span className="tech-pill">NLLB-200</span>
          <span className="tech-pill">LoRA</span>
        </div>
      </div>
    </footer>
  )
}
