import cv2
from ultralytics import YOLO

# Load the fine-tuned YOLOv11 model
model = YOLO('runs/detect/train1/weights/best.pt')  # Replace with the actual path to your fine-tuned model

# Open the webcam (0 is usually the default webcam, use other numbers for different cameras)
cap = cv2.VideoCapture(0)

# Set camera resolution (optional)
cap.set(cv2.CAP_PROP_FRAME_WIDTH, 1280)
cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 720)

while True:
    ret, frame = cap.read()  # Capture a frame
    if not ret:
        print("Failed to grab frame.")
        break

    # Predict on the captured frame
    results = model(frame)

    # Draw the results (bounding boxes and labels) on the frame
    annotated_frame = results[0].plot()

    # Display the frame with predictions
    cv2.imshow('Banknote Recognition', annotated_frame)

    # Press 'q' to quit
    if cv2.waitKey(1) & 0xFF == ord('q'):
        break

# Release the capture and close the window
cap.release()
cv2.destroyAllWindows()
