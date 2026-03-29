# 🌳 Family Tree Web Application

A comprehensive full-stack family tree management system built with FastAPI and React. Manage families, track relationships, visualize hierarchies, and store family history all in one place.

## Features

### Core Features
- **User Authentication**: Register, login, and manage your account with JWT tokens
- **Family Groups**: Create multiple family groups and manage them separately
- **Person Management**: Add, edit, and delete family members with details
- **Relationships**: Define relationships (father, mother, son, daughter, spouse, sibling)
- **Bi-directional Relations**: Automatically create reverse relationships
- **Profile Photos**: Upload and manage profile pictures for each person
- **Family Tree Visualization**: Interactive D3-based tree view with zoom and pan
- **Search & Filter**: Search by name, filter by gender and blood group
- **Responsive Design**: Mobile-friendly interface

### Technical Features
- FastAPI backend with modern async support
- SQLite database (easily upgradeable to PostgreSQL)
- JWT-based authentication
- RESTful API endpoints
- Local file storage for uploads
- Tailwind CSS for styling
- React with React Router for navigation

## Project Structure

```
family-tree-app/
├── backend/
│   ├── app.py                    # Main FastAPI application
│   ├── models.py                 # SQLAlchemy database models
│   ├── schemas.py                # Pydantic request/response schemas
│   ├── config.py                 # Configuration and settings
│   ├── auth_routes.py            # Authentication endpoints
│   ├── family_routes.py          # Family management endpoints
│   ├── person_routes.py          # Person management endpoints
│   ├── relation_routes.py        # Relationship endpoints
│   ├── tree_routes.py            # Tree visualization endpoints
│   ├── tree_builder.py           # Tree building logic
│   ├── requirements.txt          # Python dependencies
│   ├── .env                      # Environment variables
│   └── uploads/                  # Directory for uploaded photos
│
├── frontend/
│   ├── index.html                # HTML entry point
│   ├── vite.config.js            # Vite configuration
│   ├── tailwind.config.js        # Tailwind CSS configuration
│   ├── postcss.config.js         # PostCSS configuration
│   ├── package.json              # Node dependencies
│   └── src/
│       ├── main.jsx              # React entry point
│       ├── App.jsx               # Main App component
│       ├── index.css             # Global styles
│       ├── api/
│       │   └── api.js            # API client and endpoints
│       ├── components/
│       │   ├── Navigation.jsx    # Navigation bar
│       │   ├── PersonCard.jsx    # Person display card
│       │   ├── TreeView.jsx      # D3 tree visualization
│       │   └── Modal.jsx         # Reusable modal component
│       └── pages/
│           ├── Login.jsx         # Login/Register page
│           ├── Home.jsx          # Main dashboard
│           ├── Tree.jsx          # Family tree visualization
│           └── Profile.jsx       # Individual person profile
│
└── README.md                     # This file
```

## Technology Stack

### Backend
- **Framework**: FastAPI 0.104.1
- **Database**: SQLite with SQLAlchemy ORM
- **Authentication**: JWT with python-jose
- **Password Hashing**: bcrypt
- **Server**: Uvicorn
- **Python**: 3.8+

### Frontend
- **Framework**: React 18.2
- **Build Tool**: Vite 5.0
- **Styling**: Tailwind CSS 3.3
- **HTTP Client**: Axios 1.6
- **Routing**: React Router 6.20
- **Visualization**: D3.js 7.8
- **Package Manager**: npm

## Installation & Setup

### Prerequisites
- Python 3.8 or higher
- Node.js 16 or higher
- npm or yarn

### Backend Setup

1. **Navigate to backend directory**:
   ```bash
   cd backend
   ```

2. **Create virtual environment** (optional but recommended):
   ```bash
   python -m venv venv

   # Windows
   venv\Scripts\activate

   # macOS/Linux
   source venv/bin/activate
   ```

3. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

4. **Configure environment** (optional):
   - Edit `.env` file to change SECRET_KEY and DATABASE_URL if needed
   - Default uses SQLite at `family_tree.db`

5. **Initialize database**:
   The database will be created automatically when you run the app

6. **Run development server**:
   ```bash
   python app.py
   ```

   Or with uvicorn directly:
   ```bash
   uvicorn app:app --reload
   ```

   Backend will be available at `http://localhost:8000`
   - API docs: `http://localhost:8000/docs`
   - Alternative docs: `http://localhost:8000/redoc`

### Frontend Setup

1. **Navigate to frontend directory**:
   ```bash
   cd frontend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Run development server**:
   ```bash
   npm run dev
   ```

   Frontend will be available at `http://localhost:3000`

### Running Together

**Terminal 1 (Backend)**:
```bash
cd backend
# Activate venv if on Windows: venv\Scripts\activate
python app.py
```

**Terminal 2 (Frontend)**:
```bash
cd frontend
npm run dev
```

Then open your browser to `http://localhost:3000`

## Usage Guide

### Getting Started

1. **Register Account**:
   - Click "Register" on the login page
   - Enter your email, username, and password
   - Account is created immediately

2. **Create Family Group**:
   - Click "New Family" button on the home page
   - Enter family name (e.g., "Smith Family")
   - Family is created and ready to use

3. **Add Family Members**:
   - Select a family from the sidebar
   - Click "Add Person" button
   - Fill in details: name, birthdate, gender, blood group, bio
   - Person is added to the family

4. **Upload Photos**:
   - Go to a person's profile page
   - Upload a profile picture
   - Supports JPG, PNG, and other common formats

5. **Create Relationships**:
   - On a person's profile page, click "Add Relation"
   - Select relationship type and the related person
   - Bi-directional relationship is created automatically

6. **View Family Tree**:
   - From family list, click "View Tree"
   - Interactive visualization shows family hierarchy
   - Zoom and pan with mouse controls

### Features Walkthrough

#### Dashboard (Home Page)
- View all your families
- Create new families
- View and manage family members
- Search for members by name
- Quick access to family tree

#### Person Profile
- View detailed information
- Upload and manage photos
- Manage relationships
- Edit personal details
- See all connected family members

#### Family Tree Visualization
- Interactive D3 tree display
- Color-coded by gender (blue=male, pink=female)
- Zoom and pan for navigation
- Expandable/collapsible nodes
- Shows all family members in a list below

## API Endpoints

### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login and get token
- `GET /auth/me` - Get current user info

### Family Management
- `POST /family/create` - Create new family
- `GET /family/list` - List user's families
- `GET /family/{family_id}` - Get family details
- `DELETE /family/{family_id}` - Delete family

### Person Management
- `POST /person/{family_id}/add` - Add person to family
- `GET /person/{family_id}/list` - List all people in family
- `GET /person/{family_id}/{person_id}` - Get person details
- `PUT /person/{family_id}/{person_id}` - Update person
- `DELETE /person/{family_id}/{person_id}` - Delete person
- `POST /person/{family_id}/{person_id}/photo` - Upload photo
- `GET /person/{family_id}` - Search people

### Relationships
- `POST /relation/{family_id}/add` - Add relationship
- `GET /relation/{family_id}/{person_id}` - Get person's relations
- `DELETE /relation/{family_id}/{relationship_id}` - Delete relationship

### Tree Visualization
- `GET /tree/{family_id}` - Get family tree
- `GET /tree/{family_id}/{person_id}` - Get tree from specific person

## Authentication

### How It Works
1. User registers/logs in and receives JWT token
2. Token stored in browser's localStorage
3. Token sent with every API request
4. Server validates token and processes request

### Token Format
```
Authorization: Bearer <jwt_token>
```

Tokens expire after 24 hours (configurable in `config.py`)

## Database Schema

### Users
- id, email, username, hashed_password, created_at

### Families
- id, name, creator_id, created_at

### FamilyMembers
- id, family_id, user_id, role (admin/member), joined_at

### People
- id, family_id, name, birthdate, gender, blood_group, photo_path, bio, created_at

### Relationships
- id, primary_person_id, related_person_id, relationship_type, created_at

## Configuration

### Backend Configuration (`backend/config.py`)

```python
# Database
DATABASE_URL = "sqlite:///./family_tree.db"  # Change to PostgreSQL for production

# JWT Settings
SECRET_KEY = "your-secret-key"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 1440  # 24 hours

# File Upload
UPLOAD_DIR = "uploads"
MAX_UPLOAD_SIZE = 5 * 1024 * 1024  # 5MB

# CORS
CORS_ORIGINS = ["http://localhost:3000"]
```

### Frontend Configuration (`frontend/vite.config.js`)

Modify API proxy settings if backend runs on different host/port.

## Error Handling

The application includes comprehensive error handling:
- Invalid credentials return 401 Unauthorized
- Unauthorized access returns 403 Forbidden
- Missing resources return 404 Not Found
- Server errors return 500 Internal Server Error
- Validation errors return 422 Unprocessable Entity

## Production Deployment

### Backend Production
1. Change SECRET_KEY in `.env` to a strong random string
2. Switch DATABASE_URL to PostgreSQL for production
3. Set DEBUG=false
4. Use a production ASGI server like Gunicorn
5. Enable HTTPS/SSL

### Frontend Production
1. Build optimized bundle:
   ```bash
   npm run build
   ```
2. Deploy `dist/` folder to web server
3. Update CORS_ORIGINS in backend

## Troubleshooting

### Backend Won't Start
- Ensure Python 3.8+ is installed
- Check if port 8000 is available
- Verify all dependencies: `pip install -r requirements.txt`
- Check `.env` file exists

### Frontend Won't Start
- Ensure Node.js 16+ installed
- Delete `node_modules` and run `npm install`
- Port 3000 might be in use, change in `vite.config.js`

### API Calls Fail
- Check backend is running on port 8000
- Verify CORS_ORIGINS in backend includes frontend URL
- Check browser console for detailed errors
- In Network tab, see response details

### Database Issues
- Delete `family_tree.db` to reset database
- Ensure `uploads/` directory exists
- Check file permissions in backend directory

## Future Enhancements

- [ ] Multiple family members per login
- [ ] Family tree sharing and collaboration
- [ ] Advanced relationship types (cousins, aunts, uncles)
- [ ] Export family tree as PDF/image
- [ ] Cloudinary integration for image hosting
- [ ] PostgreSQL support
- [ ] Email invitations for family members
- [ ] React Native mobile app
- [ ] Timeline view
- [ ] Family events/milestones

## License

This project is open source and available under the MIT License.

## Support

For issues, feature requests, or questions:
- Check the troubleshooting section above
- Review API documentation at `http://localhost:8000/docs`
- Check browser console for client-side errors

---

Built with ❤️ for keeping families connected
