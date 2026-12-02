python -m venv .venv

.venv\Scripts\Activate.ps1

pip install fastapi "uvicorn[standard]" neo4j bcrypt itsdangerous "pydantic[email]" python-dotenv

Хэрэв идэвхжүүлэхэд "running scripts is disabled on this system" гэсэн алдаа гарвал, нэг удаа дараахыг ажиллуулаад дахин оролдоно
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned

Ажиллуулах

uvicorn app.main:app --reload --port 8000
