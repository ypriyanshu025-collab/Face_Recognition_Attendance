"""
Encodes a student's face images into a 128-d vector and pushes it to the backend.
Usage: python encode_faces.py <student_id> <image_folder>
"""
import sys
import os
import face_recognition
import numpy as np
import requests

API_BASE = "http://localhost:5000/api"

def encode_student_faces(student_id: str, image_folder: str):
    encodings = []

    for filename in os.listdir(image_folder):
        if not filename.lower().endswith((".jpg", ".jpeg", ".png")):
            continue
        path = os.path.join(image_folder, filename)
        image = face_recognition.load_image_file(path)
        face_locations = face_recognition.face_locations(image)

        if not face_locations:
            print(f"No face found in {filename}, skipping.")
            continue

        face_encoding = face_recognition.face_encodings(image, face_locations)[0]
        encodings.append(face_encoding)

    if not encodings:
        print("No valid faces encoded. Aborting.")
        return

    avg_encoding = np.mean(encodings, axis=0).tolist()

    response = requests.post(
        f"{API_BASE}/students/{student_id}/face-encoding",
        json={"encoding": avg_encoding, "faceImagePath": image_folder},
    )

    if response.status_code == 200:
        print(f"Encoding saved for student {student_id}")
    else:
        print(f"Failed to save encoding: {response.status_code} {response.text}")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        print("Usage: python encode_faces.py <student_id> <image_folder>")
        sys.exit(1)

    encode_student_faces(sys.argv[1], sys.argv[2])