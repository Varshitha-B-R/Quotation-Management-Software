@echo off
cd /d "%~dp0"
call venv\Scripts\activate
set PYTHONPATH=.
uvicorn app.main:app --reload --host 0.0.0.0 --
