from idlelib.run import exit_now

from sympy.codegen.cnodes import sizeof
from ultralytics import YOLO
import tkinter as tk
from tkinter.ttk import Label
from PIL import Image, ImageTk
import cv2

# Load the fine-tuned YOLOv11 model
model = YOLO('runs/detect/train1/weights/best.pt')  # Replace with the actual path to your fine-tuned model

# Initialize the camera
cap = cv2.VideoCapture(0)  # 0 is the default camera index
captured_frame = None

def camera_feed(camera_label):
    global captured_frame
    result, frame = cap.read()  # Capture frame-by-frame

    if result:
        frame = cv2.resize(frame, (400, 320))
        frame_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)  # Convert the frame from BGR to RGB for Tkinter display
        img_to_pil = Image.fromarray(frame_rgb)  # Convert the image to PIL format
        img_to_tk = ImageTk.PhotoImage(image=img_to_pil)  # Convert the image to ImageTk format
        camera_label.imgtk = img_to_tk  # Update the label with the new image
        camera_label.configure(image=img_to_tk)

        captured_frame = frame  # Store the current frame

    camera_label.after(10, camera_feed, camera_label)  # Update the Camera Label's feed


def capture_frame():
    global captured_frame, captured_label, recognition_text_label
    if captured_frame is not None:
        confidence = 0
        class_id = -1
        recognition = model(captured_frame)
        boxes = recognition[0].boxes
        img_with_boxes = captured_frame.copy()
        for box in boxes:
            x1, y1, x2, y2 = map(int, box.xyxy[0])  # Get Rectangle Edge Point Coordinates
            # Draw the bounding box on the image
            cv2.rectangle(img_with_boxes, (x1, y1), (x2, y2), (0, 255, 0), 2)
            # Add label and confidence on top of the bounding box
            label = f"{model.names[box.cls.cpu().numpy()[0]]}: {box.conf.cpu().numpy()[0]:.2f}"
            cv2.putText(img_with_boxes, label, (x1, y1 - 10), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 255, 0), 2)
            if confidence < box.conf.cpu().numpy()[0]:
                class_id = box.cls.cpu().numpy()[0]
                confidence = box.conf.cpu().numpy()[0]
        img_with_boxes_rgb = cv2.cvtColor(img_with_boxes, cv2.COLOR_BGR2RGB)
        img_with_boxes_pil = Image.fromarray(img_with_boxes_rgb)
        img_with_boxes_tk = ImageTk.PhotoImage(image=img_with_boxes_pil)
        captured_label.imgtk = img_with_boxes_tk
        captured_label.configure(image=img_with_boxes_tk)

        if not class_id == -1:
            recognition_text_label["text"] = f"Recognized banknote is: {model.names[int(class_id)]}"
        else:
            recognition_text_label["text"] = "Recognized banknote is: Unknown"


def application_gui():
    window = tk.Tk()
    window.title("Banknote Recognition")
    window.geometry("720x1280")

    # Text label
    text = Label(window, text="Take a photo of the banknote for recognition:", font=("Helvetica", 20, "bold"))
    text.pack(ipadx=10, ipady=20)

    # Camera Feed Label
    camera_label = tk.Label(window)
    camera_label.pack()

    # Updating the Camera Feed Label
    camera_feed(camera_label)

    # Snap Button
    snap_button = tk.Button(window, text="Take a Photo", font=("Helvertica", 15, "italic"), command=capture_frame)
    snap_button.pack(pady=20)

    #  Captured Photo Label
    global captured_label
    captured_label = tk.Label(window)
    captured_label.pack()

    #  Banknote Recognition Text Label
    global recognition_text_label
    recognition_text_label = tk.Label(window, text="", font=("Helvetica", 20, "bold"), fg="green")
    recognition_text_label.pack(ipadx=10, ipady=10)

    # Close Button
    close_button = tk.Button(window, text="Close", fg="red", font=("Helvertica", 15, "italic"), command=window.destroy)
    close_button.pack(pady=20)

    window.mainloop()


application_gui()

# Release the camera resource when the application is closed
cap.release()
cv2.destroyAllWindows()
