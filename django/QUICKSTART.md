# Quick Start Guide

## First Time Setup

1. Run the setup script (on macOS/Linux):
   ```bash
   ./setup.sh
   ```

   Or manually:
   ```bash
   pip3 install -r requirements.txt
   python3 manage.py makemigrations
   python3 manage.py migrate
   python3 manage.py createsuperuser
   ```

2. Start the server:
   ```bash
   python3 manage.py runserver
   ```

3. Open your browser to: `http://127.0.0.1:8000/`

## Creating Your First Account

1. Go to `http://127.0.0.1:8000/register/`
2. Choose a username and password
3. You'll be automatically logged in and redirected to the keyboard

## Using the Keyboard

### Managing Topics
- Click "**+ Add Topic**" to create a new topic
- Double-click a topic name to rename it
- Click the **×** button to delete a topic (must keep at least one)
- Click any topic to switch to it

### Customizing Keys
- **Double-click** any key to upload a custom image
- **Right-click** any key to reset it to default
- Your changes are automatically saved to the database

### Keyboard Interaction
- Type normally and see keys light up
- All standard keys work including Shift, Ctrl, Alt, Cmd, arrows, and numpad

## Admin Panel

Access the Django admin at `http://127.0.0.1:8000/admin/` to:
- Manage users
- View all topics and key images
- Moderate content

## Email Setup (Password Reset)

1. Ensure your `.env` has SMTP values (`EMAIL_HOST_USER`, `EMAIL_HOST_PASSWORD`, etc.).
2. Export `.env` values in your current zsh terminal:
   ```bash
   cd /path/to/Keyboard\ Django
   source .venv/bin/activate
   set -a
   source .env
   set +a
   ```
3. Verify variables are loaded:
   ```bash
   echo $EMAIL_BACKEND
   echo $EMAIL_HOST_USER
   ```
4. Start Django in the same terminal:
   ```bash
   python3 manage.py runserver
   ```

## Troubleshooting

### Port already in use
If port 8000 is busy, run:
```bash
python3 manage.py runserver 8080
```
Then access at `http://127.0.0.1:8080/`

### Database issues
Reset the database:
```bash
rm db.sqlite3
python3 manage.py migrate
python3 manage.py createsuperuser
```

### Images not loading
Make sure the media directory exists:
```bash
mkdir -p media/key_images
```

## Features Overview

✅ User authentication (register/login/logout)  
✅ Per-user topic management  
✅ Image upload and storage  
✅ REST API for all operations  
✅ Admin panel for management  
✅ Responsive design  
✅ Real-time keyboard interaction  

## Next Steps

- Customize the appearance in `keyboard/static/keyboard/css/style.css`
- Update keyboard pages in `keyboard/templates/` (flat template structure)
- Update auth pages in `registration/templates/` and auth logic in `registration/`
- Add new features by extending the models in `keyboard/models.py`
- Deploy to production (see README.md for deployment guide)
