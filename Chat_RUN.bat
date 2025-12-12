@echo off
cd /d C:\Users\Server1\Desktop\cloudpub-messenger

call .venv\Scripts\activate

python -m uvicorn backend.app.main:app --host 0.0.0.0 --port 8080 --reload

pause
