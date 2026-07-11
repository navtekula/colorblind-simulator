let currentImage = null;

const fileInput = document.getElementById('fileInput');
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const comparisonCanvas = document.getElementById('comparisonCanvas');
const comparisonCtx = comparisonCanvas.getContext('2d');
const colorBlindnessType = document.getElementById('colorBlindnessType');
const selectedType = document.getElementById('selectedType');
const imgFrm = document.getElementById('imgFrm');
const imgSelection = document.querySelector('.imgSelection');
const compareSliderInput = document.getElementById('compareSliderInput');
const compareLine = document.querySelector('.compareLine');
const compareHandle = document.querySelector('.compareHandle');
const imagePlaceholder = document.getElementById('imagePlaceholder');
const clearImageBtn = document.getElementById('clearImageBtn');
const normalImageTypeLabel = document.getElementById('normalImageTypeLabel');
const simulatedImageTypeLabel = document.getElementById('simulatedImageTypeLabel');
let imageTypeLabelsVisible = false;

function showLoading(show) {
    imgFrm.classList.toggle('loading', show);
}

function setSliderVisible(visible) {
    compareSliderInput.disabled = !visible;
    compareSliderInput.style.pointerEvents = visible ? 'auto' : 'none';
    compareSliderInput.style.display = visible ? 'block' : 'none';
    compareLine.style.display = visible ? 'block' : 'none';
    compareHandle.style.display = visible ? 'block' : 'none';
}

function showPlaceholder(show) {
    imagePlaceholder.style.display = show ? 'flex' : 'none';
}

function setImageTypeLabelsVisible(visible) {
    imageTypeLabelsVisible = visible;
    normalImageTypeLabel.style.display = visible ? 'block' : 'none';
    simulatedImageTypeLabel.style.display = visible ? 'block' : 'none';
    normalImageTypeLabel.style.opacity = '0';
    simulatedImageTypeLabel.style.opacity = '0';
    if (!visible) {
        normalImageTypeLabel.style.clipPath = 'none';
        simulatedImageTypeLabel.style.clipPath = 'none';
    }
}

function updateImageTypeLabels() {
    const selectedOptionText = colorBlindnessType.options[colorBlindnessType.selectedIndex]?.textContent?.trim() || 'Normal';
    normalImageTypeLabel.textContent = 'Normal';
    simulatedImageTypeLabel.textContent = selectedOptionText;
}

function updateComparisonLabelClipping(percent) {
    if (!imageTypeLabelsVisible) {
        return;
    }

    const fadeRange = 12;
    const normalOpacity = Math.min(1, Math.max(0, percent / fadeRange));
    const simulatedOpacity = Math.min(1, Math.max(0, (100 - percent) / fadeRange));
    normalImageTypeLabel.style.opacity = `${normalOpacity}`;
    simulatedImageTypeLabel.style.opacity = `${simulatedOpacity}`;

    const frameRect = imgFrm.getBoundingClientRect();
    const sliderX = frameRect.left + (frameRect.width * percent) / 100;

    const normalRect = normalImageTypeLabel.getBoundingClientRect();
    const simulatedRect = simulatedImageTypeLabel.getBoundingClientRect();

    if (sliderX > normalRect.left && sliderX < normalRect.right) {
        normalImageTypeLabel.style.clipPath = `inset(0 ${Math.max(0, normalRect.right - sliderX)}px 0 0)`;
    } else {
        normalImageTypeLabel.style.clipPath = 'none';
    }

    if (sliderX > simulatedRect.left && sliderX < simulatedRect.right) {
        simulatedImageTypeLabel.style.clipPath = `inset(0 0 0 ${Math.max(0, sliderX - simulatedRect.left)}px)`;
    } else {
        simulatedImageTypeLabel.style.clipPath = 'none';
    }
}

function setPreviewVisible(visible) {
    canvas.style.display = visible ? 'block' : 'none';
    comparisonCanvas.style.display = visible ? 'block' : 'none';
}

function resetPreview() {
    currentImage = null;
    fileInput.value = '';
    setPreviewVisible(false);
    setSliderVisible(false);
    setImageTypeLabelsVisible(false);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    comparisonCtx.clearRect(0, 0, comparisonCanvas.width, comparisonCanvas.height);
    canvas.width = 0;
    canvas.height = 0;
    comparisonCanvas.width = 0;
    comparisonCanvas.height = 0;
    updateComparisonSlider(50);
    showPlaceholder(true);
    showLoading(false);
}

function updateComparisonSlider(value) {
    const percent = Math.min(100, Math.max(0, Number(value)));
    compareSliderInput.value = percent;
    comparisonCanvas.style.clipPath = `inset(0 0 0 ${percent}%)`;
    compareLine.style.left = `${percent}%`;
    compareHandle.style.left = `${percent}%`;
    updateComparisonLabelClipping(percent);
}

function handleFiles(files) {
    const file = files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
        alert('Please select a valid image file.');
        return;
    }

    showPlaceholder(false);
    showLoading(true);

    const reader = new FileReader();
    reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
            currentImage = img;
            applyFilter();
        };
        img.src = event.target.result;
    };
    reader.readAsDataURL(file);
}

function handleFileLoad(e) {
    handleFiles(e.target.files);
}

function updateSelectedTypeText() {
    const filterType = colorBlindnessType.value;
    const displayType = filterType ? filterType.charAt(0).toUpperCase() + filterType.slice(1) : 'Normal';
    selectedType.textContent = `Currently Selected: ${displayType}`;
}

function animatePixelReveal(processedCanvas, width, height, onComplete) {
    const blockSize = 50;
    const cols = Math.ceil(width / blockSize);
    const rows = Math.ceil(height / blockSize);
    const revealOrder = [];

    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
            revealOrder.push({ row, col });
        }
    }

    revealOrder.sort((a, b) => {
        const aPriority = a.row + (cols - a.col);
        const bPriority = b.row + (cols - b.col);
        return bPriority - aPriority;
    });

    const duration = 1000;
    const startTime = performance.now();
    const totalBlocks = revealOrder.length;

    function step(timestamp) {
        const elapsed = timestamp - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const visibleBlocks = Math.max(1, Math.ceil(progress * totalBlocks));

        comparisonCtx.clearRect(0, 0, width, height);

        for (let i = 0; i < visibleBlocks; i++) {
            const block = revealOrder[i];
            const x = block.col * blockSize;
            const y = block.row * blockSize;
            const drawWidth = Math.min(blockSize, width - x);
            const drawHeight = Math.min(blockSize, height - y);

            comparisonCtx.drawImage(processedCanvas, x, y, drawWidth, drawHeight, x, y, drawWidth, drawHeight);
        }

        if (progress < 1) {
            requestAnimationFrame(step);
        } else {
            comparisonCtx.drawImage(processedCanvas, 0, 0, width, height);
            if (typeof onComplete === 'function') {
                onComplete();
            }
        }
    }

    requestAnimationFrame(step);
}

function applyFilter() {
    if (!currentImage) return;

    setPreviewVisible(true);
    setSliderVisible(true);
    setImageTypeLabelsVisible(true);
    updateImageTypeLabels();
    showPlaceholder(false);
    showLoading(true);

    const filterType = colorBlindnessType.value || 'normal';
    const normalizedType = filterType.charAt(0).toUpperCase() + filterType.slice(1);

    updateSelectedTypeText();

    const w = currentImage.naturalWidth;
    const h = currentImage.naturalHeight;

    canvas.width = w;
    canvas.height = h;
    comparisonCanvas.width = w;
    comparisonCanvas.height = h;

    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(currentImage, 0, 0);

    const imageData = ctx.getImageData(0, 0, w, h);
    const pixels = imageData.data;
    const filterFunction = fBlind[normalizedType] || fBlind.Normal;

    for (let i = 0; i < pixels.length; i += 4) {
        const rgb = [pixels[i], pixels[i + 1], pixels[i + 2]];
        const filtered = filterFunction(rgb);

        pixels[i] = Math.round(filtered[0]);
        pixels[i + 1] = Math.round(filtered[1]);
        pixels[i + 2] = Math.round(filtered[2]);
    }

    const processedCanvas = document.createElement('canvas');
    processedCanvas.width = w;
    processedCanvas.height = h;
    const processedCtx = processedCanvas.getContext('2d');
    processedCtx.putImageData(imageData, 0, 0);

    updateComparisonSlider(50);

    animatePixelReveal(processedCanvas, w, h, () => {
        showLoading(false);
    });
}

fileInput.addEventListener('change', handleFileLoad);

clearImageBtn.addEventListener('click', () => {
    resetPreview();
});

compareSliderInput.addEventListener('input', (e) => {
    updateComparisonSlider(e.target.value);
});

imgSelection.addEventListener('dragover', (e) => {
    e.preventDefault();
    imgSelection.classList.add('drag-over');
});

imgSelection.addEventListener('dragleave', (e) => {
    if (e.target === imgSelection) {
        imgSelection.classList.remove('drag-over');
    }
});

imgSelection.addEventListener('drop', (e) => {
    e.preventDefault();
    imgSelection.classList.remove('drag-over');
    handleFiles(e.dataTransfer.files);
});

colorBlindnessType.addEventListener('change', () => {
    updateSelectedTypeText();
    applyFilter();
});

updateSelectedTypeText();
updateImageTypeLabels();
setImageTypeLabelsVisible(false);
setSliderVisible(false);
