from fastapi import FastAPI, UploadFile, File
from fastapi.responses import JSONResponse
from ultralytics import YOLO
import cv2
import numpy as np
from io import BytesIO
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # You can restrict this to specific domains later
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load your fine-tuned YOLO model
model = YOLO('model/yolov8_best.pt')


@app.get("/")
async def root():
    return {"message": "Banknote Recognition Backend is running"}


@app.post("/recognize/")
async def recognize_banknote(file: UploadFile = File(...)):  # POST method
    # Read the uploaded image
    contents = await file.read()
    image_stream = BytesIO(contents)
    image = np.asarray(bytearray(image_stream.read()), dtype="uint8")
    image = cv2.imdecode(image, cv2.IMREAD_COLOR)

    # Perform detection using the YOLO model
    results = model(image)

    # Parse results
    recognized_data = []
    for box in results[0].boxes:
        x1, y1, x2, y2 = map(int, box.xyxy[0])
        confidence = box.conf.cpu().numpy()[0]
        class_id = box.cls.cpu().numpy()[0]
        class_name = model.names[int(class_id)]

        recognized_data.append({
            "label": class_name,
            "confidence": float(confidence),
            "box": [x1, y1, x2, y2]
        })

    # Return results as a JSON response
    return JSONResponse(content={"recognized_banknote": recognized_data})


# Run the app
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="172.16.133.101", port=8000)
