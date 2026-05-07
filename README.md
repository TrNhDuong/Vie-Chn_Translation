# 🌐 Việt–Trung Machine Translation

Ứng dụng dịch máy **Việt → Trung** sử dụng mô hình **NLLB-200-Distilled-1.3B** (Facebook) được fine-tune với LoRA adapter. Backend xây dựng bằng **FastAPI**, frontend bằng **React + Vite**.

---

## 📋 Mục lục

- [Kiến trúc hệ thống](#kiến-trúc-hệ-thống)
- [Yêu cầu hệ thống](#yêu-cầu-hệ-thống)
- [Cách 1: Chạy Local (Tải model thủ công)](#cách-1-chạy-local-tải-model-thủ-công)
- [Cách 2: Chạy bằng Docker](#cách-2-chạy-bằng-docker)
- [API Reference](#api-reference)
- [Cấu trúc dự án](#cấu-trúc-dự-án)

---

## Kiến trúc hệ thống

```
┌─────────────────────┐        HTTP / REST        ┌──────────────────────────────┐
│  Frontend           │  ─────────────────────►   │  Backend (FastAPI)           │
│  React + Vite       │                            │  NLLB-1.3B + LoRA Adapter   │
│  :5173              │  ◄─────────────────────    │  :8000                       │
└─────────────────────┘                            └──────────────────────────────┘
```

| Thành phần | Công nghệ | Port |
|---|---|---|
| Frontend | React 19, Vite | `5173` |
| Backend | Python 3.10, FastAPI, Uvicorn | `8000` |
| Model | facebook/nllb-200-distilled-1.3B + LoRA | — |

---

## Yêu cầu hệ thống

### Chung
- Git
- RAM tối thiểu: **8 GB** (khuyến nghị 16 GB)
- Dung lượng ổ cứng trống: tối thiểu **8 GB** (cho model ~6–7 GB)

### Cách Local thêm yêu cầu
- **Python 3.10+**
- **Node.js 18+** và npm
- *(Tùy chọn)* GPU NVIDIA với CUDA để tăng tốc inference

### Cách Docker thêm yêu cầu
- **Docker Desktop** ([tải tại đây](https://www.docker.com/products/docker-desktop/))
- *(Tùy chọn)* [NVIDIA Container Toolkit](https://docs.nvidia.com/datacenter/cloud-native/container-toolkit/install-guide.html) nếu muốn dùng GPU trong container

---

## Cách 1: Chạy Local (Tải model thủ công)

> **Phù hợp khi:** Bạn muốn kiểm soát môi trường, phát triển, hoặc không muốn build Docker image nặng.

### Bước 1: Clone repository

```bash
git clone <repository-url>
cd "Vie-Chn Machine Translation"
```

### Bước 2: Cài đặt Backend

```bash
cd Server

# Tạo môi trường ảo Python
python -m venv venv

# Kích hoạt môi trường ảo
# Windows:
venv\Scripts\activate
# macOS / Linux:
source venv/bin/activate

# Cài đặt dependencies
pip install -r requirements.txt
```

### Bước 3: Tải model từ Hugging Face

Script sẽ tự động tải về:
- Base model: `facebook/nllb-200-distilled-1.3B` (~6 GB)
- LoRA Adapter: `duongbambo/Finetune-NLLB-200-Distilled-1.3B`

```bash
# Vẫn đang ở trong thư mục Server/ với venv đang kích hoạt
python download_model.py
```

> ⏳ Quá trình này có thể mất **10–30 phút** tùy tốc độ mạng. Model sẽ được lưu vào `Server/models/`.

### Bước 4: Khởi động Backend Server

```bash
# Vẫn ở trong thư mục Server/
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

Server sẽ khởi động tại `http://localhost:8000`. Lần đầu chạy sẽ mất thêm vài phút để nạp model vào bộ nhớ.

Kiểm tra server sẵn sàng:
```bash
curl http://localhost:8000/health
# Kết quả mong đợi: {"status":"ok","device":"cpu"} hoặc {"status":"ok","device":"cuda"}
```

### Bước 5: Cài đặt và khởi động Frontend

Mở **terminal mới**, không đóng terminal backend:

```bash
cd Frontend

# Cài đặt dependencies
npm install

# Cấu hình biến môi trường (nếu cần thay đổi URL backend)
# File .env đã có sẵn với nội dung:
# VITE_API_URL=http://localhost:8000

# Khởi động dev server
npm run dev
```

Frontend sẽ chạy tại `http://localhost:5173`.

---

## Cách 2: Chạy bằng Docker

> **Phù hợp khi:** Bạn muốn môi trường nhất quán, dễ deploy, không cần cài Python hay quản lý venv.

> ⚠️ **Lưu ý:** Docker image sẽ rất lớn (~8–10 GB) vì model được đóng gói bên trong. Quá trình build lần đầu sẽ mất nhiều thời gian.

### Bước 1: Clone repository

```bash
git clone <repository-url>
cd "Vie-Chn Machine Translation"
```

### Bước 2: Build Docker image cho Backend

```bash
cd Server

# Build image (quá trình này sẽ tải và đóng gói model vào image)
docker build -t vie-chn-translation-server .
```

> ⏳ Lần đầu build sẽ mất **20–60 phút** do phải tải model ~6–7 GB. Các lần build sau sẽ sử dụng cache Docker (nhanh hơn nhiều).

### Bước 3: Chạy Backend Container

**Chế độ CPU (mặc định):**

```bash
docker run -d \
  --name translation-server \
  -p 8000:8000 \
  vie-chn-translation-server
```

**Chế độ GPU (yêu cầu NVIDIA Container Toolkit):**

```bash
docker run -d \
  --name translation-server \
  --gpus all \
  -p 8000:8000 \
  vie-chn-translation-server
```

Kiểm tra container đang chạy và xem log:

```bash
docker ps
docker logs -f translation-server
```

Chờ đến khi log hiển thị `--- Model đã sẵn sàng! ---`, sau đó kiểm tra:

```bash
curl http://localhost:8000/health
```

### Bước 4: Chạy Frontend

**Tùy chọn A — Chạy local (Node.js):**

```bash
cd Frontend
npm install
npm run dev
# Truy cập: http://localhost:5173
```

**Tùy chọn B — Chạy bằng Docker:**

```bash
cd Frontend

# Build image
docker build -t vie-chn-translation-frontend .

# Chạy container
docker run -d \
  --name translation-frontend \
  -p 5173:5173 \
  -e VITE_API_URL=http://localhost:8000 \
  vie-chn-translation-frontend
```

### Bước 5: Dừng và dọn dẹp

```bash
# Dừng containers
docker stop translation-server translation-frontend

# Xóa containers
docker rm translation-server translation-frontend

# (Tùy chọn) Xóa image để giải phóng dung lượng
docker rmi vie-chn-translation-server vie-chn-translation-frontend
```

---

## API Reference

Base URL: `http://localhost:8000`

### `GET /health`

Kiểm tra trạng thái server và model.

**Response:**
```json
{
  "status": "ok",
  "device": "cpu"
}
```

---

### `POST /translate`

Dịch văn bản từ tiếng Việt sang tiếng Trung.

**Request Body:**
```json
{
  "text": "Xin chào, bạn khỏe không?",
  "src_lang": "vie_Latn",
  "target_lang": "zho_Hans"
}
```

| Trường | Kiểu | Bắt buộc | Mô tả |
|---|---|---|---|
| `text` | string | ✅ | Văn bản cần dịch |
| `src_lang` | string | ❌ | Mã ngôn ngữ nguồn (mặc định: `vie_Latn`) |
| `target_lang` | string | ❌ | Mã ngôn ngữ đích (mặc định: `zho_Hans`) |

**Response thành công (200):**
```json
{
  "translation": "你好，你好吗？"
}
```

**Response lỗi (400):**
```json
{
  "detail": "src_lang không hợp lệ: 'xxx'. Ví dụ: 'vie_Latn', 'zho_Hans'"
}
```

**Response lỗi (503):**
```json
{
  "detail": "Model chưa sẵn sàng."
}
```

> 📖 Xem đầy đủ tài liệu API tương tác tại: `http://localhost:8000/docs`

---

## Cấu trúc dự án

```
Vie-Chn Machine Translation/
├── Server/
│   ├── app/
│   │   ├── __init__.py
│   │   └── main.py          # FastAPI app, endpoints /health & /translate
│   ├── models/              # Model được tải về sẽ lưu ở đây (gitignored)
│   │   ├── base_model/      # facebook/nllb-200-distilled-1.3B
│   │   └── adapter/         # duongbambo/Finetune-NLLB-200-Distilled-1.3B
│   ├── Dockerfile           # Docker image cho backend
│   ├── download_model.py    # Script tải model từ Hugging Face
│   └── requirements.txt     # Python dependencies
│
├── Frontend/
│   ├── src/                 # React source code
│   ├── public/
│   ├── .env                 # VITE_API_URL=http://localhost:8000
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

---

## 🔧 Xử lý sự cố thường gặp

### Lỗi `CUDA out of memory`
Model quá lớn so với VRAM. Thử chỉnh trong `main.py`:
```python
# Thay torch.float16 bằng torch.float32 hoặc thêm load_in_8bit=True
torch_dtype=torch.float32
```

### Lỗi `Model chưa sẵn sàng` khi gọi API ngay lập tức
Model cần thời gian nạp vào RAM (~1–3 phút). Chờ log hiển thị `--- Model đã sẵn sàng! ---` trước khi gọi API.

### Frontend không kết nối được Backend
Kiểm tra file `Frontend/.env`:
```env
VITE_API_URL=http://localhost:8000
```
Đảm bảo backend đang chạy và không bị chặn bởi firewall.

### Docker build lỗi `No space left on device`
Model ~6–7 GB được đóng gói trong image. Đảm bảo Docker Desktop có đủ dung lượng (Settings → Resources → Disk image size, khuyến nghị tối thiểu 20 GB).
