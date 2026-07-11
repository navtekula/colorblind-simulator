let currentImage = null;
let currentSimulatedImage = null;

const fileInput = document.getElementById('fileInput');
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const placeholder = document.getElementById('placeholder');
const statusDiv = document.getElementById('status');
const statusText = document.getElementById('statusText');
const downloadBtn = document.getElementById('downloadBtn');
const fileInfo = document.getElementById('fileInfo');
const dragOverlay = document.getElementById('dragOverlay');

// File input handler
fileInput.addEventListener('change', handleFileSelect);

// Drag and drop handlers
document.addEventListener('dragover', (e) => {
    e.preventDefault();
    dragOverlay.classList.add('active');
});

document.addEventListener('dragleave', (e) => {
    if (e.target === document) {
        dragOverlay.classList.remove('active');
    }
});

document.addEventListener('drop', (e) => {
    e.preventDefault();
    dragOverlay.classList.remove('active');
    const files = e.dataTransfer.files;
    if (files.length > 0) {
        handleFiles(files);
    }
});

// Color blindness type change
document.querySelectorAll('input[name="colorblindType"]').forEach(radio => {
    radio.addEventListener('change', applyFilter);
});

function handleFileSelect(e) {
    const files = e.target.files;
    handleFiles(files);
}

function handleFiles(files) {
    if (files.length === 0) return;

    const file = files[0];
    if (!file.type.startsWith('image/')) {
        alert('Please select a valid image file');
        return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
            currentImage = img;
            fileInfo.textContent = `✓ Image loaded: ${file.name} (${img.naturalWidth}×${img.naturalHeight}px)`;
            placeholder.style.display = 'none';
            applyFilter();
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);
}

function applyFilter() {
    if (!currentImage) return;

    const filterType = document.querySelector('input[name="colorblindType"]:checked').value;

    showStatus(true);

    // Use setTimeout to allow UI to update
    setTimeout(() => {
        processImage(currentImage, filterType);
    }, 10);
}

function processImage(img, filterType) {
    const w = img.naturalWidth;
    const h = img.naturalHeight;

    canvas.width = w;
    canvas.height = h;

    ctx.drawImage(img, 0, 0);
    const imageData = ctx.getImageData(0, 0, w, h);
    const pixels = imageData.data;

    const filterFunction = fBlind[filterType];

    // Process pixels in chunks to keep UI responsive
    const chunkSize = Math.max(Math.floor(pixels.length / 10), 1);
    let pixelIndex = 0;

    function processChunk() {
        const chunkEnd = Math.min(pixelIndex + chunkSize, pixels.length);

        for (; pixelIndex < chunkEnd; pixelIndex += 4) {
            const rgb = [pixels[pixelIndex], pixels[pixelIndex + 1], pixels[pixelIndex + 2]];
            const filtered = filterFunction(rgb);

            pixels[pixelIndex] = Math.round(filtered[0]);
            pixels[pixelIndex + 1] = Math.round(filtered[1]);
            pixels[pixelIndex + 2] = Math.round(filtered[2]);
        }

        if (pixelIndex < pixels.length) {
            requestAnimationFrame(processChunk);
        } else {
            ctx.putImageData(imageData, 0, 0);
            currentSimulatedImage = canvas.toDataURL();
            downloadBtn.classList.add('visible');
            showStatus(false);
        }
    }

    processChunk();
}

function showStatus(show) {
    statusDiv.style.display = show ? 'flex' : 'none';
    if (show) {
        statusText.textContent = 'Processing image...';
    }
}

downloadBtn.addEventListener('click', () => {
    if (currentSimulatedImage) {
        const link = document.createElement('a');
        link.href = currentSimulatedImage;
        link.download = `colorblind-simulation-${Date.now()}.png`;
        link.click();
    }
});