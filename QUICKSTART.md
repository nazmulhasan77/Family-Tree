# 🚀 Quick Start Guide

Get the Family Tree application up and running in 5 minutes!

## Prerequisites
- Python 3.8+
- Node.js 16+
- npm or yarn

## Step 1: Backend Setup (5 min)

```bash
# Navigate to backend
cd backend

# Create virtual environment (optional)
python -m venv venv
# Windows: venv\Scripts\activate
# macOS/Linux: source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run backend
python app.py
```

✅ Backend running at `http://localhost:8000`

## Step 2: Frontend Setup (5 min)

**In a new terminal:**

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Run frontend
npm run dev
```

✅ Frontend running at `http://localhost:3000`

## Step 3: Open Application

Open your browser and go to **http://localhost:3000**

## First Time Usage

### 1. Register Account
- Click "Register"
- Enter email, username, password
- Click "Register"

### 2. Create Family
- Click "New Family"
- Enter family name
- Click "Create"

### 3. Add Family Member
- Select family
- Click "Add Person"
- Fill in details (name required, others optional)
- Click "Add Person"

### 4. Add More People
- Repeat step 3 to add more family members

### 5. Create Relationships
- Click "View Profile" on any person
- Click "Add Relation"
- Select relationship type and related person
- Click "Add"

### 6. View Family Tree
- From family sidebar, click "View Tree"
- See interactive tree visualization

## Common Tasks

### Upload Profile Photo
1. Go to person's profile
2. Select image file
3. Click "Upload Photo"

### Search Family Member
1. On home page with family selected
2. Type name in search box
3. Results filter automatically

### Edit Person Details
1. Go to person's profile
2. Click "Edit Profile"
3. Update name/bio
4. Click "Save"

### Delete Family Member
1. On home page, click × button on person card
2. Confirm deletion

### Delete Entire Family
1. On home page, click "Delete" next to family name
2. Confirm deletion

## API Documentation

Once backend is running, explore the full API at:
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

## Troubleshooting

**Backend won't start?**
- Port 8000 might be in use
- Try: `netstat -ano | findstr :8000` (Windows) then kill the process
- Or change port in `app.py`

**Frontend won't start?**
- Port 3000 might be in use
- Try: `npm run dev -- --port 3001`

**API calls failing?**
- Verify backend is running
- Check browser Network tab for error responses
- Check backend terminal for error messages

**Database reset needed?**
- Delete `backend/family_tree.db`
- Backend auto-creates new database on next run

## Next Steps

- Read full README.md for detailed documentation
- Explore API endpoints in Swagger UI
- Check Profile page for all relationship types
- Try creating complex family trees

## Production Deployment

For deploying to production, see the "Production Deployment" section in README.md

---

**Need help?** Check the full README.md or review API docs at http://localhost:8000/docs
