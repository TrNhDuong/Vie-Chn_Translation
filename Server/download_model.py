import os
from huggingface_hub import snapshot_download

def download_assets():
    models_dir = "./models"
    base_model = "facebook/nllb-200-distilled-1.3B"
    adapter_repo = "duongbambo/Finetune-NLLB-200-Distilled-1.3B"

    print(f"--- Đang tải Base Model: {base_model} ---")
    snapshot_download(
        repo_id=base_model,
        local_dir=os.path.join(models_dir, "base_model"),
        local_dir_use_symlinks=False,
        # Chỉ tải các file cần thiết để giảm dung lượng
        allow_patterns=["*.bin", "*.json", "*.model", "*.txt"]
    )

    print(f"--- Đang tải LoRA Adapter: {adapter_repo} ---")
    snapshot_download(
        repo_id=adapter_repo,
        local_dir=os.path.join(models_dir, "adapter"),
        local_dir_use_symlinks=False
    )

if __name__ == "__main__":
    download_assets()