<link rel="icon" type="image/x-icon" href="{% static 'keyboard/favicon.ico' %}"># Interactive Keyboard - KeyCanvas

A Django-powered interactive keyboard application with user authentication where each user can customize keys with images and organize them into topics. All data is stored in a database with user-specific access control.

## Features

### 🔐 User Authentication
- **User registration and login** system
- Each user has their own private keyboard layouts
- Secure session management
- User-specific data isolation

### 🎨 Key Customization
- **Double-click any key** to upload a custom image
- **Right-click any key** to reset it to default
- Images are stored on the server and persist across sessions
- Images automatically fill the entire key without repeating

### 📁 Topic Management
- Create multiple topics, each with its own keyboard layout
- **Add new topics** with custom names
- **Double-click a topic tab** to rename it
- **Delete topics** using the × button (must keep at least one)
- Switch between topics instantly
- Each topic saves its own set of key images

### ⌨️ Interactive Keyboard
- Visual feedback when typing or clicking keys
- Full keyboard support including special keys (Shift, Ctrl, Alt, etc.)
- Responsive design with smooth animations
- Beautiful gradient effects and hover states

## Tech Stack

- **Backend**: Django 4.2+ with Django REST Framework
- **Database**: SQLite (default, can be changed to PostgreSQL/MySQL)
- **Frontend**: Vanilla JavaScript with Fetch API
- **Styling**: CSS3 with modern effects
- **Image Storage**: Django ImageField with file upload

## Installation

### Prerequisites
- Python 3.8 or higher
- pip (Python package manager)

### Setup Instructions

1. **Navigate to the project directory**
   ```bash
   cd "Keyboard Django"
   ```

2. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

3. **Run database migrations**
   ```bash
   python manage.py makemigrations
   python manage.py migrate
   ```

4. **Create a superuser (admin account)**
   ```bash
   python manage.py createsuperuser
   ```
   Follow the prompts to create your admin account.

5. **Run the development server**
   ```bash
   python manage.py runserver
   ```

6. **Access the application**
   - Open your browser and go to: `http://127.0.0.1:8000/`
   - Register a new account or login
   - Admin panel available at: `http://127.0.0.1:8000/admin/`

## Usage

### Getting Started
1. Register a new account at `/register/` or login at `/login/`
2. You'll be redirected to the keyboard interface
3. A default topic is automatically created for new users
4. Start typing to see keys light up
5. Double-click any key to upload an image
6. Create topics to organize different keyboard layouts

### Keyboard Shortcuts
- **Type**: Keys highlight automatically when pressed
- **Double-click key**: Upload image to that key
- **Right-click key**: Reset key to default appearance
- **Double-click topic**: Rename the topic

## Project Structure

```
Keyboard Django/
├── keycanvas/                # Django project settings
│   ├── settings.py           # Configuration
│   ├── urls.py              # Main URL routing
│   └── wsgi.py              # WSGI configuration
├── keyboard/                 # Main Django app
│   ├── models.py            # Database models (Topic, KeyImage)
│   ├── views.py             # Views and API endpoints
│   ├── serializers.py       # REST API serializers
│   ├── urls.py              # App URL routing
│   ├── admin.py             # Admin interface configuration
│   ├── static/              # Static files
│   │   └── keyboard/
│   │       ├── css/         # Stylesheets
│   │       └── js/          # JavaScript files
│   └── templates/           # HTML templates
│       ├── keyboard/        # App templates
│       └── registration/    # Auth templates
├── media/                    # User uploaded images
├── manage.py                # Django management script
├── requirements.txt         # Python dependencies
└── README.md               # This file
```

## Database Models

### Topic
- Stores keyboard layout topics for each user
- Fields: `user`, `name`, `created_at`, `updated_at`
- Each user can have multiple topics

### KeyImage
- Stores custom images for keyboard keys
- Fields: `topic`, `key_value`, `image`, `created_at`, `updated_at`
- Each key in a topic can have one image

## API Endpoints

- `GET /api/topics/` - List all topics for current user
- `POST /api/topics/` - Create a new topic
- `PATCH /api/topics/{id}/rename/` - Rename a topic
- `DELETE /api/topics/{id}/` - Delete a topic
- `POST /api/key-images/` - Upload/update a key image
- `DELETE /api/key-images/delete_by_key/` - Delete a key image

## Development

### Running Tests
```bash
python manage.py test keyboard
```

### Creating Migrations
```bash
python manage.py makemigrations
python manage.py migrate
```

### Collecting Static Files (for production)
```bash
python manage.py collectstatic
```

## Deployment

For production deployment:
1. Set `DEBUG = False` in settings.py
2. Configure `ALLOWED_HOSTS`
3. Use a production database (PostgreSQL recommended)
4. Set up a proper SECRET_KEY
5. Configure static files serving (nginx/Apache)
6. Use gunicorn or uWSGI as WSGI server

## Original Version

The original static version (without Django) can be found at:
[https://brigham4210.github.io/Keyboard/](https://brigham4210.github.io/Keyboard/)

## License

All rights reserved © 2025
- **FileReader API**: Image upload handling

## Browser Compatibility

Works best in modern browsers:
- Chrome/Edge (recommended)
- Firefox
- Safari

## License

Copyright © 2025 Interactive Keyboard. All rights reserved.

## Contributing

Feel free to fork, modify, and use this project for your own purposes!