#!/bin/bash
# StockOS 시작 스크립트
# 백엔드(FastAPI)와 프론트엔드(Vite)를 동시에 실행

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
BACKEND_DIR="$ROOT_DIR/backend"
FRONTEND_DIR="$ROOT_DIR/frontend"

echo ""
echo "  📈 StockOS 시작 중..."
echo ""

# 백엔드 실행
echo "  [1/2] 백엔드 시작 (포트 8000)..."
cd "$BACKEND_DIR"
python main.py &
BACKEND_PID=$!

sleep 1

# 프론트엔드 실행
echo "  [2/2] 프론트엔드 시작 (포트 5173)..."
cd "$FRONTEND_DIR"
npm run dev &
FRONTEND_PID=$!

echo ""
echo "  ✅ 실행 완료!"
echo "     → http://localhost:5173"
echo ""
echo "  종료: Ctrl+C"
echo ""

# Ctrl+C 시 두 프로세스 모두 종료
trap "echo ''; echo '종료 중...'; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit 0" INT

wait
