const gallery = document.getElementById('gallery');
const typeFilter = document.getElementById('typeFilter');
const sortFilter = document.getElementById('sortFilter');
const modal = document.getElementById('modal');
const modalMedia = document.getElementById('modalMedia');
const modalTitle = document.getElementById('modalTitle');
const closeBtn = document.querySelector('.close');
const mediaInput = document.getElementById('mediaInput');
const loadBtn = document.getElementById('loadBtn');
const saveBtn = document.getElementById('saveBtn');

let galleryItems = [];

// Load gallery from localStorage/GitHub cache
function loadSavedGallery() {
    const saved = localStorage.getItem('myGallery');
    if (saved) {
        galleryItems = JSON.parse(saved);
        filterAndSort();
        document.querySelector('.empty-state')?.remove();
    }
}

function saveGallery() {
    localStorage.setItem('myGallery', JSON.stringify(galleryItems));
    saveBtn.textContent = '✅ Saved!';
    setTimeout(() => saveBtn.textContent = '💾 Save Gallery', 2000);
}

function loadFiles(files) {
    const galleryDiv = document.querySelector('.gallery');
    const emptyState = document.querySelector('.empty-state');
    if (emptyState) emptyState.remove();
    
    Array.from(files).forEach(file => {
        const filename = file.name;
        const ext = filename.slice(filename.lastIndexOf('.')).toLowerCase();
        const supportedImages = ['.jpg','.jpeg','.png','.gif','.webp','.svg'];
        const supportedVideos = ['.mp4','.webm','.ogg','.mov','.avi'];
        
        if (supportedImages.includes(ext) || supportedVideos.includes(ext)) {
            const reader = new FileReader();
            reader.onload = (e) => {
                galleryItems.push({
                    src: e.target.result,
                    type: supportedVideos.includes(ext) ? 'video' : 'image',
                    date: new Date(file.lastModified).toISOString().split('T')[0],
                    title: filename.replace(/\.[^/.]+$/, "").replace(/-/g, ' ').replace(/_/g, ' ')
                });
                filterAndSort();
                saveGallery(); // Auto-save every file
            };
            reader.readAsDataURL(file);
        }
    });
}

// Filter, sort, render functions (same as before)
function filterAndSort() {
    const typeValue = typeFilter.value;
    const sortValue = sortFilter.value;
    
    let filteredItems = galleryItems.filter(item => 
        typeValue === 'all' || item.type === typeValue
    );
    
    filteredItems.sort((a, b) => {
        if (sortValue === 'newest') {
            return new Date(b.date) - new Date(a.date);
        } else {
            return new Date(a.date) - new Date(b.date);
        }
    });
    
    renderGallery(filteredItems);
}

function renderGallery(items) {
    gallery.innerHTML = '';
    items.forEach(item => {
        const galleryItem = document.createElement('div');
        galleryItem.className = 'gallery-item';
        
        const titleOverlay = document.createElement('div');
        titleOverlay.className = 'item-title';
        titleOverlay.textContent = item.title;
        
        if (item.type === 'image') {
            const img = document.createElement('img');
            img.src = item.src;
            img.alt = item.title;
            galleryItem.appendChild(img);
        } else {
            const video = document.createElement('video');
            video.src = item.src;
            video.muted = true;
            video.playsInline = true;
            galleryItem.appendChild(video);
        }
        
        galleryItem.appendChild(titleOverlay);
        galleryItem.addEventListener('click', () => openModal(item));
        gallery.appendChild(galleryItem);
    });
}

function openModal(item) {
    modal.style.display = 'block';
    modalTitle.textContent = item.title;
    
    if (item.type === 'image') {
        modalMedia.innerHTML = `<img src="${item.src}" alt="${item.title}">`;
    } else {
        modalMedia.innerHTML = `<video src="${item.src}" controls autoplay muted playsinline></video>`;
    }
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    modal.style.display = 'none';
    document.body.style.overflow = 'auto';
}

// Event Listeners
loadBtn.addEventListener('click', () => mediaInput.click());
mediaInput.addEventListener('change', (e) => loadFiles(e.target.files));
saveBtn.addEventListener('click', saveGallery);
closeBtn.addEventListener('click', closeModal);
typeFilter.addEventListener('change', filterAndSort);
sortFilter.addEventListener('change', filterAndSort);
modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
});
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
});

// Drag & Drop
['dragover', 'dragenter'].forEach(event => {
    document.addEventListener(event, (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
        document.body.style.background = '#e3f2fd';
    });
});
document.addEventListener('dragleave', () => document.body.style.background = '#f5f5f5');
document.addEventListener('drop', (e) => {
    e.preventDefault();
    document.body.style.background = '#f5f5f5';
    loadFiles(e.dataTransfer.files);
});

// INIT - Load saved gallery
loadSavedGallery();
