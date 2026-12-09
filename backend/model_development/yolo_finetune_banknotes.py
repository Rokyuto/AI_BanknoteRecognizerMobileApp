from ultralytics import YOLO

if __name__ == '__main__':
    # Load a model
    model = YOLO("models/yolo11m.pt")

    # Fine-tune the model with optimized parameters
    train_results = model.train(
        data="./configuration.yaml",
        epochs=200,  # Moderate epoch count
        imgsz=832,  # Increased but not too large
        batch=4,  # Smaller batch size for better gradient estimation
        workers=4,
        device="cuda",
        patience=30,  # Early stopping patience
        optimizer="AdamW",
        lr0=0.0005,  # Lower initial learning rate
        lrf=0.00001,  # Lower final learning rate
        weight_decay=0.001,  # Increased regularization
        warmup_epochs=10,  # Longer warmup
        cos_lr=True,
        augment=True,
        mixup=0.1,  # Add mixup augmentation
        mosaic=1.0,  # Enable mosaic augmentation
        scale=0.5,  # Random scaling
        translate=0.2,  # Random translation
        degrees=5.0,  # Slight rotation
        perspective=0.001,  # Slight perspective change
        copy_paste=0.1  # Enable copy-paste augmentation
    )

    model.val(data='./configuration.yaml')
