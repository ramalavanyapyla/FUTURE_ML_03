#!/bin/bash
echo "Starting TalentAI..."
cd backend && python run.py &
sleep 2
cd ../frontend && npm run dev
