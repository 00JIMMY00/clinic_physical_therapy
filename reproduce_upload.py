import requests
import os

# Login
login_url = 'http://localhost:8000/api/auth/login/'
response = requests.post(login_url, json={'username': 'doctor', 'password': 'testpass123'})
if response.status_code != 200:
    print("Login failed:", response.text)
    exit(1)

token = response.json()['access']
headers = {'Authorization': f'Bearer {token}'}

# Get a patient ID (assuming patient with ID 9 exists from previous context)
patient_id = 9

# Create a dummy file
with open('test_upload.txt', 'w') as f:
    f.write('This is a test file content.')

# Upload
upload_url = f'http://localhost:8000/api/patients/{patient_id}/media/'
files = {'file': ('test_upload.txt', open('test_upload.txt', 'rb'), 'text/plain')}
data = {'media_type': 'other', 'title': 'Test Upload'}

print(f"Uploading to {upload_url}...")
response = requests.post(upload_url, headers=headers, files=files, data=data)

print(f"Status Code: {response.status_code}")
print("Response Body:")
print(response.text)

# Cleanup
os.remove('test_upload.txt')
