FROM python:3.12-slim
WORKDIR /projekt
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . ./etl
CMD ["python", "-u", "etl/start_etl.py"]
