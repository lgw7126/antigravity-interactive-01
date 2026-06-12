// Mock Data to populate the gallery initially if localStorage is empty
const mockProjects = [
  {
    id: 1,
    title: "EcoSphere - Mobile App Design",
    category: "UI/UX Design",
    description: "A comprehensive design system and user interface for an eco-conscious lifestyle tracking app. Designed to help users minimize their daily carbon footprint through intuitive gamification.",
    link: "https://figma.com",
    image: "https://images.unsplash.com/photo-1581291518633-83b4ebd1d83e?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 2,
    title: "Hyperion - Frontend Framework Site",
    category: "Web Development",
    description: "A premium marketing landing page developed using modern React tools, custom WebGL backgrounds, and CSS grid configurations. Optimized for lightning-fast performance.",
    link: "https://github.com",
    image: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 3,
    title: "Aura Studio - Brand Identity",
    category: "Brand Identity",
    description: "Visual identity, typography system, and brand guidelines for a creative architecture and styling studio. Centered around minimalism, structure, and earthy tones.",
    link: "https://behance.net",
    image: "https://images.unsplash.com/photo-1626785774573-4b799315345d?auto=format&fit=crop&w=600&q=80"
  }
];

// State variables
let projects = [];
let uploadedImageBase64 = "";

// DOM Elements
const eyes = document.querySelectorAll('.eye');
const pupils = document.querySelectorAll('.pupil');
const card = document.querySelector('.pantone-card'); // Updated to pantone-card selector
const cardWrapper = document.querySelector('.card-wrapper');
const dragArea = document.getElementById('drag-area');
const imageFile = document.getElementById('image-file');
const previewContainer = document.getElementById('preview-container');
const imagePreview = document.getElementById('image-preview');
const removePreviewBtn = document.getElementById('remove-preview-btn');
const portfolioForm = document.getElementById('portfolio-form');
const portfolioGrid = document.getElementById('portfolio-grid');
const filterBtns = document.querySelectorAll('.filter-btn');

// --- 1. Interactive Eye-Following & Card Tilt Logic ---

let mouseX = window.innerWidth / 2;
let mouseY = window.innerHeight / 2;
let isMouseActive = false;

// Physics variables for the right eye (googly wobbly)
let rightPupilX = 14; // Default bottom-right bias
let rightPupilY = 14;
let rightVx = 0;
let rightVy = 0;

// Track mouse cursor and calculate tilt/target positions
document.addEventListener('mousemove', (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  isMouseActive = true;
  
  // 3D Card Tilt Effect
  if (card && cardWrapper) {
    const wrapperRect = cardWrapper.getBoundingClientRect();
    const wrapperCenterX = wrapperRect.left + wrapperRect.width / 2;
    const wrapperCenterY = wrapperRect.top + wrapperRect.height / 2;
    
    const deltaX = mouseX - wrapperCenterX;
    const deltaY = mouseY - wrapperCenterY;
    
    // Calculate tilt rotations (max 15 degrees)
    const maxTilt = 15;
    const rotateX = Math.max(-maxTilt, Math.min(maxTilt, -(deltaY / wrapperRect.height) * 30));
    const rotateY = Math.max(-maxTilt, Math.min(maxTilt, (deltaX / wrapperRect.width) * 30));
    
    card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
  }
});

// Reset card rotation on mouse leave
if (cardWrapper && card) {
  cardWrapper.addEventListener('mouseleave', () => {
    isMouseActive = false;
    card.style.transform = 'rotateX(0deg) rotateY(0deg)';
  });
}

// continuous physics animation loop for asymmetric wobbly eyes
function animateEyes() {
  const leftEye = document.getElementById('left-eye');
  const leftPupil = leftEye ? leftEye.querySelector('.pupil') : null;
  const rightEye = document.getElementById('right-eye');
  const rightPupil = rightEye ? rightEye.querySelector('.pupil') : null;

  // 1. Left Eye: Direct and responsive tracking
  if (leftEye && leftPupil) {
    const leftRect = leftEye.getBoundingClientRect();
    const leftCenterX = leftRect.left + leftRect.width / 2;
    const leftCenterY = leftRect.top + leftRect.height / 2;
    
    let targetLeftX = 0;
    let targetLeftY = 0;
    
    if (isMouseActive) {
      const leftDeltaX = mouseX - leftCenterX;
      const leftDeltaY = mouseY - leftCenterY;
      const leftAngle = Math.atan2(leftDeltaY, leftDeltaX);
      const leftMaxDistance = 28;
      const leftDistance = Math.min(leftMaxDistance, Math.hypot(leftDeltaX, leftDeltaY) / 10);
      targetLeftX = Math.cos(leftAngle) * leftDistance;
      targetLeftY = Math.sin(leftAngle) * leftDistance;
    }
    
    // Smooth responsive tracking for left eye (lerp)
    const leftLerp = 0.2;
    const currentLeftTransform = leftPupil.style.transform;
    let currentLeftX = 0;
    let currentLeftY = 0;
    if (currentLeftTransform) {
      const matches = currentLeftTransform.match(/translate\(([-\d.]+)px,\s*([-\d.]+)px\)/);
      if (matches) {
        currentLeftX = parseFloat(matches[1]);
        currentLeftY = parseFloat(matches[2]);
      }
    }
    const newLeftX = currentLeftX + (targetLeftX - currentLeftX) * leftLerp;
    const newLeftY = currentLeftY + (targetLeftY - currentLeftY) * leftLerp;
    leftPupil.style.transform = `translate(${newLeftX}px, ${newLeftY}px)`;
  }

  // 2. Right Eye: Wobbly spring physics with bottom-right bias and mirrored X tracking
  if (rightEye && rightPupil) {
    const rightRect = rightEye.getBoundingClientRect();
    const rightCenterX = rightRect.left + rightRect.width / 2;
    const rightCenterY = rightRect.top + rightRect.height / 2;
    
    const biasX = 14; // Default Cookie Monster bottom-right offset
    const biasY = 14;
    
    let targetRightX = biasX;
    let targetRightY = biasY;
    
    if (isMouseActive) {
      const rightDeltaX = mouseX - rightCenterX;
      const rightDeltaY = mouseY - rightCenterY;
      const rightAngle = Math.atan2(rightDeltaY, rightDeltaX);
      const rightMaxDistance = 28;
      
      const rightDistance = Math.min(rightMaxDistance, Math.hypot(rightDeltaX, rightDeltaY) / 10);
      
      // Goofy/Mirrored movement: Invert the horizontal tracking direction
      const lookX = -Math.cos(rightAngle) * rightDistance;
      const lookY = Math.sin(rightAngle) * rightDistance;
      
      // Combine bottom-right bias with inverse tracking
      targetRightX = biasX + lookX * 0.7;
      targetRightY = biasY + lookY * 0.7;
      
      // Keep within physical eye boundary
      const distFromCenter = Math.hypot(targetRightX, targetRightY);
      const rightLimit = 28;
      if (distFromCenter > rightLimit) {
        targetRightX = (targetRightX / distFromCenter) * rightLimit;
        targetRightY = (targetRightY / distFromCenter) * rightLimit;
      }
    }
    
    // Googly spring physics equations
    const spring = 0.06;
    const friction = 0.82;
    
    const ax = (targetRightX - rightPupilX) * spring;
    const ay = (targetRightY - rightPupilY) * spring;
    
    rightVx += ax;
    rightVy += ay;
    rightVx *= friction;
    rightVy *= friction;
    
    rightPupilX += rightVx;
    rightPupilY += rightVy;
    
    rightPupil.style.transform = `translate(${rightPupilX}px, ${rightPupilY}px)`;
  }

  requestAnimationFrame(animateEyes);
}

// Start the animation loop
animateEyes();

// --- 2. File Upload & Drag-and-Drop Logic ---

// Click to trigger browse file
dragArea.addEventListener('click', (e) => {
  if (e.target !== removePreviewBtn && !removePreviewBtn.contains(e.target)) {
    imageFile.click();
  }
});

// Drag over/enter classes
['dragenter', 'dragover'].forEach(eventName => {
  dragArea.addEventListener(eventName, (e) => {
    e.preventDefault();
    dragArea.classList.add('active');
  }, false);
});

['dragleave', 'drop'].forEach(eventName => {
  dragArea.addEventListener(eventName, (e) => {
    e.preventDefault();
    dragArea.classList.remove('active');
  }, false);
});

// Handle dropped files
dragArea.addEventListener('drop', (e) => {
  const dt = e.dataTransfer;
  const file = dt.files[0];
  handleFile(file);
});

// Handle selected file via browser dialog
imageFile.addEventListener('change', (e) => {
  const file = e.target.files[0];
  handleFile(file);
});

// Process file, generate preview, and convert to base64
function handleFile(file) {
  if (!file) return;
  
  // Validate file type
  if (!file.type.match('image.*')) {
    alert('Please upload an image file (PNG, JPG, JPEG, WEBP).');
    return;
  }
  
  // Validate file size (Max 2MB)
  if (file.size > 2 * 1024 * 1024) {
    alert('File size exceeds 2MB limit.');
    return;
  }
  
  const reader = new FileReader();
  reader.readAsDataURL(file);
  reader.onloadend = () => {
    uploadedImageBase64 = reader.result;
    imagePreview.src = uploadedImageBase64;
    previewContainer.style.display = 'block';
  };
}

// Clear preview image
removePreviewBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  imageFile.value = '';
  imagePreview.src = '';
  previewContainer.style.display = 'none';
  uploadedImageBase64 = '';
});


// --- 3. State Management & LocalStorage ---

// Initialize and load projects
function initApp() {
  const stored = localStorage.getItem('portfolio_projects');
  if (stored) {
    projects = JSON.parse(stored);
  } else {
    projects = [...mockProjects];
    saveToStorage();
  }
  renderProjects();
}

// Save projects array to LocalStorage
function saveToStorage() {
  localStorage.setItem('portfolio_projects', JSON.stringify(projects));
}

// Render dynamic portfolio cards
function renderProjects(filter = 'all') {
  portfolioGrid.innerHTML = '';
  
  const filtered = filter === 'all' 
    ? projects 
    : projects.filter(p => p.category === filter);
    
  if (filtered.length === 0) {
    portfolioGrid.innerHTML = `
      <div style="grid-column: 1/-1; text-align: center; padding: 4rem 0; color: var(--color-text-muted);">
        <p style="font-size: 1.1rem; margin-bottom: 1rem;">No projects found in this category.</p>
      </div>
    `;
    return;
  }
  
  filtered.forEach((project, index) => {
    const cardEl = document.createElement('div');
    cardEl.className = 'portfolio-card';
    cardEl.style.animationDelay = `${index * 0.1}s`;
    
    const imageSrc = project.image || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80';
    
    cardEl.innerHTML = `
      <div class="card-img-wrapper">
        <img src="${imageSrc}" alt="${project.title}" loading="lazy">
        <span class="card-category">${project.category}</span>
        <button class="card-delete-btn" data-id="${project.id}" title="Delete project">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            <line x1="10" y1="11" x2="10" y2="17"></line>
            <line x1="14" y1="11" x2="14" y2="17"></line>
          </svg>
        </button>
      </div>
      <div class="card-body">
        <h3>${project.title}</h3>
        <p>${project.description}</p>
        ${project.link ? `
          <a href="${project.link}" target="_blank" rel="noopener noreferrer" class="card-link">
            <span>View Project</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <line x1="7" y1="17" x2="17" y2="7"></line>
              <polyline points="7 7 17 7 17 17"></polyline>
            </svg>
          </a>
        ` : ''}
      </div>
    `;
    
    // Add delete click listener
    const deleteBtn = cardEl.querySelector('.card-delete-btn');
    deleteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      deleteProject(project.id);
    });
    
    portfolioGrid.appendChild(cardEl);
  });
}

// Delete project from list
function deleteProject(id) {
  if (confirm("Are you sure you want to delete this project?")) {
    projects = projects.filter(p => p.id !== id);
    saveToStorage();
    
    // Get active filter
    const activeFilterBtn = document.querySelector('.filter-btn.active');
    const activeFilter = activeFilterBtn ? activeFilterBtn.getAttribute('data-filter') : 'all';
    renderProjects(activeFilter);
  }
}

// Handle Form Submission
portfolioForm.addEventListener('submit', (e) => {
  e.preventDefault();
  
  const title = document.getElementById('proj-title').value;
  const category = document.getElementById('proj-category').value;
  const link = document.getElementById('proj-link').value;
  const description = document.getElementById('proj-desc').value;
  
  if (!uploadedImageBase64) {
    alert("Please upload a cover image.");
    return;
  }
  
  const newProject = {
    id: Date.now(),
    title,
    category,
    description,
    link: link || null,
    image: uploadedImageBase64
  };
  
  // Add to state and save
  projects.unshift(newProject);
  saveToStorage();
  
  // Reset form and UI
  portfolioForm.reset();
  removePreviewBtn.click(); // clear image preview and variable
  
  // Refresh gallery (resetting to 'All')
  filterBtns.forEach(btn => btn.classList.remove('active'));
  document.querySelector('.filter-btn[data-filter="all"]').classList.add('active');
  renderProjects('all');
  
  // Smooth scroll to gallery
  document.getElementById('gallery').scrollIntoView({ behavior: 'smooth' });
});

// Category filtering handler
filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const filter = btn.getAttribute('data-filter');
    renderProjects(filter);
  });
});

// Start app
initApp();
