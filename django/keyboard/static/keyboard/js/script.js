const keys = document.querySelectorAll('.key');

// Create a map for easier key lookup
const keyMap = new Map();
keys.forEach(key => {
    const keyValue = key.getAttribute('data-key');
    if (keyValue) {
        keyMap.set(keyValue.toLowerCase(), key);
    }
});

// Store original content and custom images for keys
const keyOriginalContent = new Map();
const keyImages = new Map();

// Topic management
let currentTopic = null;
let topics = [];

// Store original content for each key
keys.forEach(key => {
    keyOriginalContent.set(key, key.innerHTML);
});

// Create hidden file input for image uploads
const fileInput = document.createElement('input');
fileInput.type = 'file';
fileInput.accept = 'image/*';
fileInput.style.display = 'none';
document.body.appendChild(fileInput);

let currentKeyForImage = null;

// Get CSRF token for Django requests
function getCookie(name) {
    let cookieValue = null;
    if (document.cookie && document.cookie !== '') {
        const cookies = document.cookie.split(';');
        for (let i = 0; i < cookies.length; i++) {
            const cookie = cookies[i].trim();
            if (cookie.substring(0, name.length + 1) === (name + '=')) {
                cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                break;
            }
        }
    }
    return cookieValue;
}

const csrftoken = getCookie('csrftoken');

// API endpoints
const API_BASE = '/api';
const TOPICS_URL = `${API_BASE}/topics/`;
const KEY_IMAGES_URL = `${API_BASE}/key-images/`;

// Function to apply image to key
function applyImageToKey(key, imgUrl) {
    key.style.backgroundImage = `url('${imgUrl}')`;
    key.style.backgroundSize = 'cover';
    key.style.backgroundPosition = 'center';
    key.style.backgroundRepeat = 'no-repeat';
    key.style.color = 'transparent';
    key.setAttribute('data-has-image', 'true');
}

// Function to reset key to original appearance
function resetKeyToOriginal(key, deleteFromServer = true) {
    key.style.backgroundImage = '';
    key.style.backgroundSize = '';
    key.style.backgroundRepeat = '';
    key.style.backgroundPosition = '';
    key.style.color = '';
    key.innerHTML = keyOriginalContent.get(key);
    key.removeAttribute('data-has-image');
    keyImages.delete(key);
    
    if (deleteFromServer && currentTopic) {
        const keyValue = key.getAttribute('data-key');
        deleteKeyImage(currentTopic, keyValue);
    }
}

// API Functions

async function fetchTopics() {
    try {
        const response = await fetch(TOPICS_URL, {
            headers: {
                'Content-Type': 'application/json',
            },
            credentials: 'same-origin'
        });
        if (response.ok) {
            topics = await response.json();
            return topics;
        }
    } catch (error) {
        console.error('Error fetching topics:', error);
    }
    return [];
}

async function createTopic(name) {
    try {
        const response = await fetch(TOPICS_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRFToken': csrftoken
            },
            credentials: 'same-origin',
            body: JSON.stringify({ name })
        });
        if (response.ok) {
            return await response.json();
        }
    } catch (error) {
        console.error('Error creating topic:', error);
    }
    return null;
}

async function updateTopicName(topicId, name) {
    try {
        const response = await fetch(`${TOPICS_URL}${topicId}/rename/`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRFToken': csrftoken
            },
            credentials: 'same-origin',
            body: JSON.stringify({ name })
        });
        if (response.ok) {
            return await response.json();
        }
    } catch (error) {
        console.error('Error renaming topic:', error);
    }
    return null;
}

async function deleteTopic(topicId) {
    try {
        const response = await fetch(`${TOPICS_URL}${topicId}/`, {
            method: 'DELETE',
            headers: {
                'X-CSRFToken': csrftoken
            },
            credentials: 'same-origin'
        });
        return response.ok;
    } catch (error) {
        console.error('Error deleting topic:', error);
    }
    return false;
}

async function uploadKeyImage(topicId, keyValue, imageFile) {
    try {
        const formData = new FormData();
        formData.append('topic', topicId);
        formData.append('key_value', keyValue);
        formData.append('image', imageFile);
        
        const response = await fetch(KEY_IMAGES_URL, {
            method: 'POST',
            headers: {
                'X-CSRFToken': csrftoken
            },
            credentials: 'same-origin',
            body: formData
        });
        if (response.ok) {
            return await response.json();
        }
    } catch (error) {
        console.error('Error uploading key image:', error);
    }
    return null;
}

async function deleteKeyImage(topicId, keyValue) {
    try {
        const response = await fetch(`${KEY_IMAGES_URL}delete_by_key/?topic=${topicId}&key_value=${keyValue}`, {
            method: 'DELETE',
            headers: {
                'X-CSRFToken': csrftoken
            },
            credentials: 'same-origin'
        });
        return response.ok;
    } catch (error) {
        console.error('Error deleting key image:', error);
    }
    return false;
}

// Load saved images from server
async function loadSavedImages() {
    // Clear current images first
    keys.forEach(key => {
        resetKeyToOriginal(key, false);
    });
    keyImages.clear();
    
    if (!currentTopic) return;
    
    const topic = topics.find(t => t.id === currentTopic);
    if (!topic || !topic.key_images) return;
    
    topic.key_images.forEach(keyImage => {
        const key = Array.from(keys).find(k => k.getAttribute('data-key') === keyImage.key_value);
        if (key && keyImage.image_url) {
            keyImages.set(key, keyImage.image_url);
            applyImageToKey(key, keyImage.image_url);
        }
    });
}

// Initialize topics
async function initTopics() {
    const topicsListElement = document.getElementById('topicsList');
    if (!topicsListElement) {
        // User is not authenticated, skip topic initialization
        return;
    }
    
    await fetchTopics();
    
    if (topics.length === 0) {
        const newTopic = await createTopic('Default');
        if (newTopic) {
            topics.push(newTopic);
        }
    }
    
    if (topics.length > 0) {
        currentTopic = topics[0].id;
        renderTopics();
        await loadSavedImages();
        updateTitle();
    }
}

// Render topic tabs
function renderTopics() {
    const topicsList = document.getElementById('topicsList');
    topicsList.innerHTML = '';
    
    topics.forEach(topic => {
        const tab = document.createElement('div');
        tab.className = 'topic-tab' + (topic.id === currentTopic ? ' active' : '');
        const privacyIcon = topic.is_public ? '🌐' : '🔒';
        const privacyTitle = topic.is_public ? 'Public (click to make private)' : 'Private (click to make public)';
        tab.innerHTML = `
            <span class="topic-name" data-topic-id="${topic.id}">${topic.name}</span>
            <span class="privacy-toggle" data-topic-id="${topic.id}" title="${privacyTitle}">${privacyIcon}</span>
            ${topics.length > 1 ? `<button class="delete-topic" data-topic-id="${topic.id}">×</button>` : ''}
        `;
        
        tab.addEventListener('click', (e) => {
            if (!e.target.classList.contains('delete-topic') && !e.target.classList.contains('privacy-toggle')) {
                switchTopic(topic.id);
            }
        });
        
        const topicName = tab.querySelector('.topic-name');
        topicName.addEventListener('dblclick', (e) => {
            e.stopPropagation();
            renameTopic(topic.id);
        });
        
        const privacyToggle = tab.querySelector('.privacy-toggle');
        if (privacyToggle) {
            privacyToggle.addEventListener('click', (e) => {
                e.stopPropagation();
                toggleTopicPrivacy(topic.id);
            });
        }
        
        const deleteBtn = tab.querySelector('.delete-topic');
        if (deleteBtn) {
            deleteBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                handleDeleteTopic(topic.id);
            });
        }
        
        topicsList.appendChild(tab);
    });
}

// Update title with current topic name
function updateTitle() {
    const topic = topics.find(t => t.id === currentTopic);
    if (topic) {
        document.querySelector('.title').textContent = topic.name;
    }
}

// Switch to a different topic
async function switchTopic(topicId) {
    currentTopic = topicId;
    renderTopics();
    await loadSavedImages();
    updateTitle();
}

// Add new topic
async function addTopic() {
    const topicName = prompt('Enter topic name:');
    if (topicName && topicName.trim()) {
        const newTopic = await createTopic(topicName.trim());
        if (newTopic) {
            topics.push(newTopic);
            await switchTopic(newTopic.id);
        }
    }
}

// Rename topic
async function renameTopic(topicId) {
    const topic = topics.find(t => t.id === topicId);
    if (!topic) return;
    
    const newName = prompt('Enter new topic name:', topic.name);
    if (newName && newName.trim() && newName.trim() !== topic.name) {
        const updated = await updateTopicName(topicId, newName.trim());
        if (updated) {
            topic.name = updated.name;
            renderTopics();
            updateTitle();
        }
    }
}

// Toggle topic privacy
async function toggleTopicPrivacy(topicId) {
    const topic = topics.find(t => t.id === topicId);
    if (!topic) return;
    
    try {
        const response = await fetch(`${TOPICS_URL}${topicId}/toggle_privacy/`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRFToken': csrftoken
            },
            credentials: 'same-origin'
        });
        
        if (response.ok) {
            const updated = await response.json();
            topic.is_public = updated.is_public;
            renderTopics();
        }
    } catch (error) {
        console.error('Error toggling topic privacy:', error);
    }
}

// Delete topic
async function handleDeleteTopic(topicId) {
    if (topics.length === 1) {
        alert('Cannot delete the last topic!');
        return;
    }
    
    if (confirm('Are you sure you want to delete this topic?')) {
        const success = await deleteTopic(topicId);
        if (success) {
            topics = topics.filter(t => t.id !== topicId);
            
            if (currentTopic === topicId) {
                currentTopic = topics[0].id;
            }
            
            renderTopics();
            await loadSavedImages();
        }
    }
}

// Add topic button handler
const addTopicBtn = document.getElementById('addTopicBtn');
if (addTopicBtn) {
    addTopicBtn.addEventListener('click', addTopic);
}

// Load saved images on page load
initTopics();

// Handle keyboard events
document.addEventListener('keydown', (e) => {
    let keyElement = null;
    
    // Special handling for different key types
    if (e.key === ' ') {
        keyElement = keyMap.get(' ');
    } else if (e.code === 'ShiftLeft') {
        keyElement = keyMap.get('shiftleft');
    } else if (e.code === 'ShiftRight') {
        keyElement = keyMap.get('shiftright');
    } else if (e.code === 'ControlLeft') {
        keyElement = keyMap.get('controlleft');
    } else if (e.code === 'ControlRight') {
        keyElement = keyMap.get('controlright');
    } else if (e.code === 'AltLeft') {
        keyElement = keyMap.get('altleft');
    } else if (e.code === 'AltRight') {
        keyElement = keyMap.get('altright');
    } else if (e.code === 'MetaLeft') {
        keyElement = keyMap.get('metaleft');
    } else if (e.code === 'MetaRight') {
        keyElement = keyMap.get('metaright');
    } else {
        keyElement = keyMap.get(e.key.toLowerCase());
    }
    
    if (keyElement && !keyElement.classList.contains('active')) {
        keyElement.classList.add('active');
    }
});

document.addEventListener('keyup', (e) => {
    let keyElement = null;
    
    // Special handling for different key types
    if (e.key === ' ') {
        keyElement = keyMap.get(' ');
    } else if (e.code === 'ShiftLeft') {
        keyElement = keyMap.get('shiftleft');
    } else if (e.code === 'ShiftRight') {
        keyElement = keyMap.get('shiftright');
    } else if (e.code === 'ControlLeft') {
        keyElement = keyMap.get('controlleft');
    } else if (e.code === 'ControlRight') {
        keyElement = keyMap.get('controlright');
    } else if (e.code === 'AltLeft') {
        keyElement = keyMap.get('altleft');
    } else if (e.code === 'AltRight') {
        keyElement = keyMap.get('altright');
    } else if (e.code === 'MetaLeft') {
        keyElement = keyMap.get('metaleft');
    } else if (e.code === 'MetaRight') {
        keyElement = keyMap.get('metaright');
    } else {
        keyElement = keyMap.get(e.key.toLowerCase());
    }
    
    if (keyElement) {
        keyElement.classList.remove('active');
    }
});

// Handle mouse clicks
keys.forEach(key => {
    key.addEventListener('mousedown', () => {
        key.classList.add('active');
    });
    
    key.addEventListener('mouseup', () => {
        key.classList.remove('active');
    });
    
    key.addEventListener('mouseleave', () => {
        key.classList.remove('active');
    });
    
    // Double-click to upload image
    key.addEventListener('dblclick', (e) => {
        e.preventDefault();
        currentKeyForImage = key;
        fileInput.click();
    });
    
    // Right-click to reset to original
    key.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        const topicsListElement = document.getElementById('topicsList');
        // For anonymous users, just reset locally without server delete
        resetKeyToOriginal(key, topicsListElement ? true : false);
    });
});

// Handle file selection
fileInput.addEventListener('change', async (e) => {
    if (e.target.files && e.target.files[0] && currentKeyForImage) {
        const file = e.target.files[0];
        const keyValue = currentKeyForImage.getAttribute('data-key');
        
        // Read file as data URL for preview
        const reader = new FileReader();
        reader.onload = async (event) => {
            const imgUrl = event.target.result;
            keyImages.set(currentKeyForImage, imgUrl);
            applyImageToKey(currentKeyForImage, imgUrl);
            
            // Only upload to server if user is authenticated (has topics)
            const topicsListElement = document.getElementById('topicsList');
            if (topicsListElement && currentTopic) {
                const result = await uploadKeyImage(currentTopic, keyValue, file);
                if (result && result.image_url) {
                    // Update with server URL for authenticated users
                    keyImages.set(currentKeyForImage, result.image_url);
                    applyImageToKey(currentKeyForImage, result.image_url);
                }
            }
        };
        reader.readAsDataURL(file);
    }
    // Reset file input
    fileInput.value = '';
});
