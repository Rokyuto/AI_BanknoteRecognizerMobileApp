from ultralytics import YOLO
import matplotlib.pyplot as plt
import cv2
import os
from datetime import datetime

# Load the fine-tuned YOLOv11 model
model = YOLO('runs/detect/train1/weights/best.pt')  # Replace with the actual path to your fine-tuned model

image_to_predict = './test_images/test_7.jpg'

# Predict on a new image
results = model(image_to_predict)

# Initialize variables for the highest confidence prediction
confidence = 0
class_id = -1

# Loop through boxes to find the one with the highest confidence
for box in results[0].boxes:
    if confidence < box.conf.cpu().numpy()[0]:
        class_id = box.cls.cpu().numpy()[0]
        confidence = box.conf.cpu().numpy()[0]

# Print the Prediction and its confidence (prediction with the highest confidence)
print(f"The banknote is {model.names[int(class_id)]}")
print(f"Confidence of the model: {confidence:.2f}/1")

# ------------------------------------ SAVE THE PREDICTION ------------------------------------
# Save the output image in the specified directory
save_path = os.path.join('./model_predictions/', f'prediction_{model.names[int(class_id)]}_{datetime.now().strftime("%Y%m%d_%H%M%S")}.jpg')
results[0].save(save_path)

# ------------------------------------ GRAPHICAL VISUALIZATION OF THE PREDICTION ------------------------------------

# Read the original image
image = cv2.imread(image_to_predict)
image = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)  # Convert BGR to RGB

# Create Plot
plt.figure(figsize=(10, 8))
plt.imshow(image)
plt.axis('off')  # Hide axes

# Add bounding boxes to the image
for box in results[0].boxes:
    xyxy = box.xyxy.cpu().numpy()
    x1, y1, x2, y2 = xyxy[0]
    # Add label and confidence per each bounding box
    plt.text(x1, y1, f"{model.names[int(box.cls.cpu().numpy()[0])]} {box.conf.cpu().numpy()[0]:.2f}",
             fontsize=12, color='red', bbox=dict(facecolor='yellow', alpha=1))
    # Draw the BoundingBoxes - for visual understanding
    plt.gca().add_patch(plt.Rectangle((x1, y1), x2 - x1, y2 - y1, edgecolor='red', linewidth=2, fill=False))

# Prediction and Confidence Text of the plot
plt.text(0, -30, f"Predicted Banknote is: {model.names[int(class_id)]}\nConfidence of the model: {confidence:.2f}/1",
         fontsize=20, color='black')

# Show the plot
plt.show()