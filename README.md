# React + NestJS + Postgres (Collaborative Docs App)

Full‑stack collaborative document editor with React (frontend), NestJS (backend), and Postgres. Features real-time collaborative editing, user authentication, and a Google Docs-like interface.

## ✨ Features

- **User Authentication**: JWT-based login/signup system
- **Document Management**: Create, edit, and organize documents
- **Real-time Collaboration**: Multiple users can edit the same document simultaneously
- **Rich Text Editor**: Quill-based editor with formatting options
- **Document Sharing**: Share documents via unique URLs
- **Auto-save**: Changes are automatically saved in real-time
- **Responsive UI**: Modern interface built with shadcn/ui components

## 🚀 Quick start (Docker)

```bash
# Build and start all services
docker compose up --build

# Or use the build script
./scripts/build.sh all
```

## Services

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8080
- **API Documentation**: http://localhost:8080/api
- **pgAdmin**: http://localhost:5050 (admin@admin.com / admin)

## 📝 Using the App

1. **Authentication**: Visit http://localhost:3000/auth to sign up or log in
2. **Dashboard**: Go to http://localhost:3000/docs to see your documents
3. **Create Document**: Click "Create" to start a new document
4. **Edit**: Use the rich text editor with real-time collaboration
5. **Share**: Copy the share link to collaborate with others

## 🔄 Real-time Collaboration

- Open the same document URL in multiple browser windows
- Changes sync automatically between all connected users
- WebSocket-based communication for instant updates
- Optimistic locking prevents conflicts

## 🧑‍💻 Local Development

### Frontend
```bash
cd frontend
yarn install
yarn dev   # http://localhost:3000
```

### Backend
```bash
cd backend
yarn install
yarn start:dev   # http://localhost:8080
```

**Note**: Ensure Postgres is running and matches the configuration in `docker-compose.yml`

## 📚 API Endpoints

### Authentication
- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - User login

### Documents (JWT protected)
- `POST /api/docs` - Create new document
- `GET /api/docs` - List user's documents
- `GET /api/docs/:id` - Get specific document

### WebSocket Events
- `doc.join` - Join document room
- `doc.update` - Send/receive document updates
- `doc.state` - Receive initial document state
- `doc.ack` - Acknowledge update receipt

## 🗄️ Database Schema

### Documents Table
```sql
CREATE TABLE documents (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    content TEXT DEFAULT '',
    version INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## ♻️ Rebuild workflow

Use a single script with two modes:

```bash
# For config/env updates → SOFT (no image build)
./scripts/rebuild.sh <service|all> soft

# For code/Dockerfile changes → HARD (rebuild image)
./scripts/rebuild.sh <service|all> hard
```

Examples:

```bash
# After backend code edits
./scripts/rebuild.sh backend hard

# Recreate frontend to pick up env/static content changes
./scripts/rebuild.sh frontend soft
```

Supported services: `frontend backend postgres pgadmin`. Use `all` for everything.

## Database access

pgAdmin is included for DB administration at http://localhost:5050 (default: admin@admin.com / admin). Default Postgres connection inside Docker uses host `postgres`, port `5432`.

## 🔧 Useful commands

```bash
# Tail service logs
docker compose logs -f backend

# Run simple API smoke tests
./scripts/test-api.sh.sh

# Health-check API
curl -s http://localhost:8080/api | jq .
```

## 🛠️ Tech Stack

- **Frontend**: React + TypeScript + Vite + shadcn/ui
- **Backend**: NestJS + TypeScript + TypeORM
- **Database**: PostgreSQL
- **Real-time**: Socket.IO
- **Authentication**: JWT
- **Rich Text Editor**: Quill (CDN)
- **Containerization**: Docker + Docker Compose