#!/bin/bash

# Interactive Keyboard Django Setup Script

echo "🎹 Interactive Keyboard Django Setup"
echo "====================================="
echo ""

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 is not installed. Please install Python 3.8 or higher."
    exit 1
fi

echo "✓ Python 3 found"

# Install dependencies
echo ""
echo "📦 Installing dependencies..."
pip3 install -r requirements.txt

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    exit 1
fi

echo "✓ Dependencies installed"

# Run migrations
echo ""
echo "🗄️  Setting up database..."
python3 manage.py makemigrations
python3 manage.py migrate

if [ $? -ne 0 ]; then
    echo "❌ Failed to set up database"
    exit 1
fi

echo "✓ Database set up successfully"

# Create superuser prompt
echo ""
echo "👤 Create an admin account"
echo "=========================="
python3 manage.py createsuperuser

# Success message
echo ""
echo "✅ Setup complete!"
echo ""
echo "To start the development server, run:"
echo "  python3 manage.py runserver"
echo ""
echo "Then open your browser to:"
echo "  http://127.0.0.1:8000/"
echo ""
echo "Admin panel available at:"
echo "  http://127.0.0.1:8000/admin/"
echo ""
