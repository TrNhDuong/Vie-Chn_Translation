import torch
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from transformers import AutoTokenizer, AutoModelForSeq2SeqLM
from peft import PeftModel
from pydantic import BaseModel


MODEL_PATH = "./models/base_model"
ADAPTER_PATH = "./models/adapter"


class TranslateRequest(BaseModel):
    text: str
    src_lang: str = "vie_Latn"
    target_lang: str = "zho_Hans"

# ─────────────────────────────────────────────
# Quản lý vòng đời model
# ─────────────────────────────────────────────
ml_models = {}

@asynccontextmanager
async def lifespan(app: FastAPI):
    print("--- Đang nạp Model vào GPU... ---")

    device = "cuda" if torch.cuda.is_available() else "cpu"
    print(f"--- Sử dụng device: {device} ---")

    tokenizer = AutoTokenizer.from_pretrained(MODEL_PATH)

    base_model = AutoModelForSeq2SeqLM.from_pretrained(
        MODEL_PATH,
        torch_dtype=torch.float16 if device == "cuda" else torch.float32,
        low_cpu_mem_usage=True,
    )
    base_model = base_model.to(device)

    model = PeftModel.from_pretrained(base_model, ADAPTER_PATH)
    model.eval()

    ml_models["model"] = model
    ml_models["tokenizer"] = tokenizer
    ml_models["device"] = device

    print("--- Model đã sẵn sàng! ---")
    yield

    ml_models.clear()
    print("--- Model đã được giải phóng. ---")


app = FastAPI(
    title="Translation API",
    description="Dịch văn bản bằng NLLB + LoRA adapter",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
async def health_check():
    """Kiểm tra server và model đã sẵn sàng chưa."""
    if "model" not in ml_models:
        raise HTTPException(status_code=503, detail="Model chưa sẵn sàng.")
    return {"status": "ok", "device": ml_models.get("device")}


@app.post("/translate")
async def translate(req: TranslateRequest):
    """
    Dịch văn bản sang ngôn ngữ đích.

    - **text**: Văn bản cần dịch
    - **src_lang**: Mã ngôn ngữ nguồn theo chuẩn NLLB (mặc định: `vie_Latn`)
    - **target_lang**: Mã ngôn ngữ đích theo chuẩn NLLB (mặc định: `zho_Hans`)
    """
    if "model" not in ml_models:
        raise HTTPException(status_code=503, detail="Model chưa sẵn sàng.")

    tokenizer: AutoTokenizer = ml_models["tokenizer"]
    model: PeftModel = ml_models["model"]
    device: str = ml_models["device"]

    # Validate src_lang
    src_lang_id = tokenizer.convert_tokens_to_ids(req.src_lang)
    if src_lang_id == tokenizer.unk_token_id:
        raise HTTPException(
            status_code=400,
            detail=f"src_lang không hợp lệ: '{req.src_lang}'. "
                   f"Ví dụ: 'vie_Latn', 'zho_Hans'",
        )

    # Validate target_lang
    target_lang_id = tokenizer.convert_tokens_to_ids(req.target_lang)
    if target_lang_id == tokenizer.unk_token_id:
        raise HTTPException(
            status_code=400,
            detail=f"target_lang không hợp lệ: '{req.target_lang}'. "
                   f"Ví dụ: 'vie_Latn', 'zho_Hans'",
        )

    # Set src_lang cho tokenizer trước khi tokenize (quan trọng với NLLB)
    tokenizer.src_lang = req.src_lang

    inputs = tokenizer(req.text, return_tensors="pt").to(device)

    with torch.no_grad():
        generated_tokens = model.generate(
            **inputs,
            forced_bos_token_id=target_lang_id,
            max_new_tokens=256,
        )

    result = tokenizer.batch_decode(generated_tokens, skip_special_tokens=True)
    return {"translation": result[0]}