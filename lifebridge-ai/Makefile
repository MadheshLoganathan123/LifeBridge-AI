.PHONY: install build test test-unit dev-backend dev-frontend docker-up docker-down

install:
	cd backend && npm install
	cd frontend && npm install

build:
	cd backend && npm run build
	cd frontend && npm run build

test:
	npx vitest run

dev-backend:
	cd backend && npm run dev

dev-frontend:
	cd frontend && npm run dev

docker-up:
	docker compose up --build -d

docker-down:
	docker compose down
