# Logoboard

A visual, interactive logoboard application that allows you to customize keys with images and organize them into topics. Perfect for learning logoboard layouts, creating visual guides, or just having fun!

## Features

### 🎨 Key Customization
- **Double-click any key** to upload a custom image
- **Right-click any key** to reset it to default
- Images are stored in browser localStorage and persist across sessions
- Images automatically fill the entire key without repeating

### 📁 Topic Management
- Create multiple topics, each with its own logoboard layout
- **Add new topics** with custom names
- **Double-click a topic tab** to rename it
- **Delete topics** using the × button (must keep at least one)
- Switch between topics instantly
- Each topic saves its own set of key images

### ⌨️ Interactive Logoboard
- Visual feedback when typing or clicking keys
- Full logoboard support including special keys (Shift, Ctrl, Alt, etc.)
- Responsive design with smooth animations
- Beautiful gradient effects and hover states

## Usage

### Getting Started
1. Open `index.html` in your web browser
2. Start typing to see keys light up
3. Double-click any key to upload an image
4. Create topics to organize different logoboard layouts

### Logoboard Shortcuts
- **Type**: Keys highlight automatically when pressed
- **Double-click key**: Upload image to that key
- **Right-click key**: Reset key to default appearance
- **Double-click topic**: Rename the topic

## Live Demo

View the live version at: [https://brigham4210.github.io/Logoboard/](https://brigham4210.github.io/Logoboard/)

## Two versions in this repo

| Folder | What it is | How to run it |
|---|---|---|
| `/` (root) | Static logo board: `index.html`, `script.js`, `style.css`. Images are saved in your browser. Includes calculator mode. | Open `index.html`, or use the live demo above (published by GitHub Pages) |
| [`django/`](django/) | Django version with user accounts, server-side storage, public/private topics and following other users | See [`django/README.md`](django/README.md) |

GitHub Pages only publishes the static version; the Django app needs a Python host.
For any real deployment of the Django app, set `DJANGO_SECRET_KEY`, `DJANGO_DEBUG=False` and `DJANGO_ALLOWED_HOSTS`.

## Technologies Used

- **HTML5**: Structure and markup
- **CSS3**: Styling with modern effects (backdrop-filter, gradients, transitions)
- **Vanilla JavaScript**: All functionality with no frameworks
- **LocalStorage API**: Persistent data storage
- **FileReader API**: Image upload handling

## Browser Compatibility

Works best in modern browsers:
- Chrome/Edge (recommended)
- Firefox
- Safari

## License

Copyright © 2025 Interactive Logoboard. All rights reserved.

## Contributing

Feel free to fork, modify, and use this project for your own purposes!
