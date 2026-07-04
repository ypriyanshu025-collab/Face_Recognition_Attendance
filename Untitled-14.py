"""
Runs webcam-based face recognition against known student encodings
and marks attendance via the backend API.
"""
import cv2
import face_recognition
import numpy as np
import requests
import time

API_BASE = "http://localhost:5000/api"
TOLERANCE = 0.5
RECOGNITION_COOLDOWN = 30  # seconds before the same student can be re-marked in this session

def fetch_known_students():
    response = requests.get(f"{API_BASE}/students", headers={"Authorization": "Bearer YOUR_ADMIN_TOKEN"})
    response.raise_for_status()
    students = response.json()

    known_encodings = []
    known_ids = []
    known_names = []

    for s in students:
        if s.get("faceEncoding"):
            known_encodings.append(np.array(s["faceEncoding"]))
            known_ids.append(s["_id"])
            known_names.append(s["name"])

    return known_encodings, known_ids, known_names


def mark_attendance(student_id: str):
    try:
        response = requests.post(f"{API_BASE}/attendance/mark", json={"studentId": student_id})
        print(response.json().get("message"))
    except Exception as e:
        print(f"Failed to mark attendance: {e}")


def run_detection():
    known_encodings, known_ids, known_names = fetch_known_students()
    if not known_encodings:
        print("No known face encodings found. Register students first.")
        return

    last_marked = {}
    video = cv2.VideoCapture(0)

    print("Starting camera. Press 'q' to quit.")

    while True:
        ret, frame = video.read()
        if not ret:
            break

        small_frame = cv2.resize(frame, (0, 0), fx=0.25, fy=0.25)
        rgb_small = cv2.cvtColor(small_frame, cv2.COLOR_BGR2RGB)

        face_locations = face_recognition.face_locations(rgb_small)
        face_encodings = face_recognition.face_encodings(rgb_small, face_locations)

        for encoding, location in zip(face_encodings, face_locations):
            distances = face_recognition.face_distance(known_encodings, encoding)
            best_match = np.argmin(distances) if len(distances) > 0 else None

            name = "Unknown"
            if best_match is not None and distances[best_match] < TOLERANCE:
                student_id = known_ids[best_match]
                name = known_names[best_match]

                now = time.time()
                if student_id not in last_marked or now - last_marked[student_id] > RECOGNITION_COOLDOWN:
                    mark_attendance(student_id)
                    last_marked[student_id] = now

            top, right, bottom, left = [v * 4 for v in location]
            cv2.rectangle(frame, (left, top), (right, bottom), (0, 255, 0), 2)
            cv2.putText(frame, name, (left, top - 10), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 255, 0), 2)

        cv2.imshow("Attendance - Press q to quit", frame)
        if cv2.waitKey(1) & 0xFF == ord("q"):
            break

    video.release()
    cv2.destroyAllWindows()


if __name__ == "__main__":
    run_detection()