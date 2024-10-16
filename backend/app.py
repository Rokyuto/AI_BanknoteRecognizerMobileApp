import os
from fastapi import FastAPI, UploadFile, File
from fastapi.responses import JSONResponse
from ultralytics import YOLO
import cv2
import numpy as np
from io import BytesIO
import base64
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://ai-banknoterecognizermobileapp.onrender.com"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load your fine-tuned YOLO model
model = YOLO('model/yolov8_best.pt')


@app.get("/")
async def root():
    return {"message": "Banknote Recognition Backend is running"}


@app.post("https://rokyuto-1.onrender.com/api/BanknoteRecognitionApp/recognize/")
async def recognize_banknote(file: UploadFile = File(...)):  # POST method
    # Read the uploaded image
    contents = await file.read()
    image_stream = BytesIO(contents)
    image = np.asarray(bytearray(image_stream.read()), dtype="uint8")
    image = cv2.imdecode(image, cv2.IMREAD_COLOR)

    # Perform detection using the YOLO model
    results = model(image)

    # Parse results and draw bounding boxes
    recognized_data = []
    for box in results[0].boxes:
        x1, y1, x2, y2 = map(int, box.xyxy[0])  # Bounding box coordinates
        confidence = box.conf.cpu().numpy()[0]
        class_id = box.cls.cpu().numpy()[0]
        class_name = model.names[int(class_id)]

        # Draw rectangle and label on the image
        if confidence >= 0.3:  # Only include detections with confidence >= 0.3
            cv2.rectangle(image, (x1, y1), (x2, y2), (0, 255, 0), 10)  # Green bounding box

            label = f"{class_name}: {confidence:.2f}"
            label_scale = 5
            label_thickness = 15

            # Calculate the label size
            (text_width, text_height), baseline = cv2.getTextSize(label, cv2.FONT_HERSHEY_SIMPLEX, label_scale, label_thickness)

            # Draw a filled rectangle behind the text for better visibility
            background_rect_start = (x1, y1 - text_height - baseline)
            background_rect_end = (x1 + text_width, y1)
            cv2.rectangle(image, background_rect_start, background_rect_end, (0, 255, 0), cv2.FILLED)

            cv2.putText(image, label, (x1, y1 - 10), cv2.FONT_HERSHEY_SIMPLEX, label_scale, (0, 0, 0), label_thickness)

            # Append recognized data
            recognized_data.append({
                "label": class_name,
                "confidence": float(confidence),
                "box": [x1, y1, x2, y2]
            })

    # Encode the modified image as a JPEG
    _, buffer = cv2.imencode('.jpg', image)
    jpg_as_text = base64.b64encode(buffer).decode('utf-8')  # Convert to base64 string

    # Return results as a JSON response including the modified image
    return JSONResponse(content={
        "recognized_banknote": recognized_data,
        "image": jpg_as_text
    })


# Run the app
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=int(os.getenv("PORT", 8000)))
