# Sử dụng Python image có hỗ trợ CUDA nếu bạn dùng GPU, hoặc slim cho CPU
FROM python:3.10-slim

# Cài đặt thư viện hệ thống cần cho torch/transformers
RUN apt-get update && apt-get install -y \
    git \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Bước 1: Cài đặt dependencies (Cache layer này)
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Bước 2: Tải model (Layer này nặng nhất, khoảng 6-7GB)
# Docker sẽ cache model này, trừ khi file download_model.py thay đổi
COPY download_model.py .
RUN python download_model.py

# Bước 3: Copy code ứng dụng
COPY ./app ./app

# Expose port cho FastAPI
EXPOSE 8000

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]