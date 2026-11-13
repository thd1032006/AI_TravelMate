/**
 * ============================================
 * REVIEW PAGE FUNCTIONALITY
 * Handles review form, image upload, camera capture
 * ============================================
 */

(function() {
  'use strict';

  // State
  let selectedRating = 0;
  let uploadedImages = [];
  let cameraStream = null;
  const MAX_IMAGES = 10;
  const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

  // Wait for DOM
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  function init() {
    setupRatingStars();
    setupImageUpload();
    setupCameraCapture();
    setupFormSubmit();
    setupCharacterCounter();
    loadRecentReviews();
  }

  // ========================================
  // RATING STARS
  // ========================================
  function setupRatingStars() {
    const stars = document.querySelectorAll('.review-star');
    const ratingText = document.getElementById('rating-text');
    const ratingValue = document.getElementById('rating-value');

    const ratingLabels = {
      1: 'Rất tệ 😞',
      2: 'Không hài lòng 😕',
      3: 'Bình thường 😐',
      4: 'Tốt 😊',
      5: 'Xuất sắc 🤩'
    };

    stars.forEach(star => {
      star.addEventListener('click', function() {
        const rating = parseInt(this.dataset.rating);
        selectedRating = rating;
        ratingValue.value = rating;
        updateStarDisplay(rating);
        ratingText.textContent = ratingLabels[rating];
        ratingText.style.color = 'var(--color-primary)';
      });

      // Hover effect
      star.addEventListener('mouseenter', function() {
        const rating = parseInt(this.dataset.rating);
        updateStarDisplay(rating);
        ratingText.textContent = ratingLabels[rating];
      });
    });

    // Reset on mouse leave
    const ratingContainer = document.querySelector('.review-rating-input');
    ratingContainer.addEventListener('mouseleave', function() {
      updateStarDisplay(selectedRating);
      if (selectedRating > 0) {
        ratingText.textContent = ratingLabels[selectedRating];
      } else {
        ratingText.textContent = 'Chọn số sao';
        ratingText.style.color = '';
      }
    });
  }

  function updateStarDisplay(rating) {
    const stars = document.querySelectorAll('.review-star');
    stars.forEach((star, index) => {
      if (index < rating) {
        star.classList.add('active');
      } else {
        star.classList.remove('active');
      }
    });
  }

  // ========================================
  // IMAGE UPLOAD
  // ========================================
  function setupImageUpload() {
    const uploadArea = document.getElementById('image-upload-area');
    const fileInput = document.getElementById('file-input');
    const imagePreview = document.getElementById('image-preview');

    // File input change
    fileInput.addEventListener('change', function(e) {
      handleFiles(e.target.files);
    });

    // Drag and drop
    uploadArea.addEventListener('dragover', function(e) {
      e.preventDefault();
      uploadArea.classList.add('drag-over');
    });

    uploadArea.addEventListener('dragleave', function(e) {
      e.preventDefault();
      uploadArea.classList.remove('drag-over');
    });

    uploadArea.addEventListener('drop', function(e) {
      e.preventDefault();
      uploadArea.classList.remove('drag-over');
      handleFiles(e.dataTransfer.files);
    });
  }

  function handleFiles(files) {
    const validFiles = Array.from(files).filter(file => {
      // Check file type
      if (!file.type.match('image.*')) {
        window.toast?.error('Chỉ chấp nhận file ảnh (JPG, PNG, WEBP)');
        return false;
      }

      // Check file size
      if (file.size > MAX_FILE_SIZE) {
        window.toast?.error(`File "${file.name}" quá lớn. Kích thước tối đa 5MB`);
        return false;
      }

      return true;
    });

    // Check total images
    if (uploadedImages.length + validFiles.length > MAX_IMAGES) {
      window.toast?.error(`Bạn chỉ có thể tải lên tối đa ${MAX_IMAGES} ảnh`);
      return;
    }

    // Process valid files
    validFiles.forEach(file => {
      const reader = new FileReader();
      reader.onload = function(e) {
        addImageToPreview(e.target.result, file.name);
      };
      reader.readAsDataURL(file);
    });
  }

  function addImageToPreview(imageSrc, fileName) {
    const imageId = 'img-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
    
    uploadedImages.push({
      id: imageId,
      src: imageSrc,
      name: fileName
    });

    renderImagePreviews();
  }

  function renderImagePreviews() {
    const imagePreview = document.getElementById('image-preview');
    
    if (uploadedImages.length === 0) {
      imagePreview.innerHTML = '';
      return;
    }

    imagePreview.innerHTML = uploadedImages.map(img => `
      <div class="review-image-item" data-id="${img.id}">
        <img src="${img.src}" alt="${img.name}">
        <button type="button" class="review-image-remove" onclick="removeImage('${img.id}')">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"/>
            <line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>
    `).join('');
  }

  // Remove image (global function)
  window.removeImage = function(imageId) {
    uploadedImages = uploadedImages.filter(img => img.id !== imageId);
    renderImagePreviews();
    window.toast?.success('Đã xóa ảnh');
  };

  // ========================================
  // CAMERA CAPTURE
  // ========================================
  function setupCameraCapture() {
    const cameraBtn = document.getElementById('camera-btn');
    const cameraModal = document.getElementById('camera-modal');
    const cameraVideo = document.getElementById('camera-video');
    const cameraCanvas = document.getElementById('camera-canvas');
    const captureBtn = document.getElementById('capture-btn');
    const cameraCloseBtn = document.getElementById('camera-close-btn');

    // Open camera
    cameraBtn.addEventListener('click', async function() {
      if (uploadedImages.length >= MAX_IMAGES) {
        window.toast?.error(`Bạn đã tải lên tối đa ${MAX_IMAGES} ảnh`);
        return;
      }

      try {
        cameraStream = await navigator.mediaDevices.getUserMedia({ 
          video: { facingMode: 'environment' },
          audio: false 
        });
        
        cameraVideo.srcObject = cameraStream;
        cameraModal.classList.add('active');
      } catch (error) {
        console.error('Camera error:', error);
        window.toast?.error('Không thể truy cập camera. Vui lòng kiểm tra quyền truy cập.');
      }
    });

    // Capture photo
    captureBtn.addEventListener('click', function() {
      const video = cameraVideo;
      const canvas = cameraCanvas;
      
      // Set canvas size to match video
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      // Draw video frame to canvas
      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      // Convert to data URL
      const imageData = canvas.toDataURL('image/jpeg', 0.8);
      const fileName = `camera-${Date.now()}.jpg`;
      
      addImageToPreview(imageData, fileName);
      closeCamera();
      window.toast?.success('Đã chụp ảnh thành công');
    });

    // Close camera
    cameraCloseBtn.addEventListener('click', closeCamera);
    
    // Close on ESC key
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && cameraModal.classList.contains('active')) {
        closeCamera();
      }
    });
  }

  function closeCamera() {
    const cameraModal = document.getElementById('camera-modal');
    const cameraVideo = document.getElementById('camera-video');
    
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      cameraStream = null;
    }
    
    cameraVideo.srcObject = null;
    cameraModal.classList.remove('active');
  }

  // ========================================
  // CHARACTER COUNTER
  // ========================================
  function setupCharacterCounter() {
    const textarea = document.getElementById('review-content');
    const counter = document.getElementById('char-counter');
    const maxLength = 2000;

    textarea.addEventListener('input', function() {
      const length = this.value.length;
      counter.textContent = `${length} / ${maxLength} ký tự`;
      
      // Update counter color based on length
      counter.classList.remove('warning', 'error');
      if (length > maxLength * 0.9) {
        counter.classList.add('warning');
      }
      if (length >= maxLength) {
        counter.classList.add('error');
      }
    });
  }

  // ========================================
  // FORM SUBMIT
  // ========================================
  function setupFormSubmit() {
    const form = document.getElementById('review-form');
    
    form.addEventListener('submit', async function(e) {
      e.preventDefault();
      
      // Validate rating
      if (selectedRating === 0) {
        window.toast?.error('Vui lòng chọn đánh giá sao');
        document.querySelector('.review-rating-input').scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }

      // Validate content length
      const content = document.getElementById('review-content').value;
      if (content.length < 50) {
        window.toast?.error('Nội dung đánh giá phải có ít nhất 50 ký tự');
        document.getElementById('review-content').focus();
        return;
      }

      // Get form data
      const formData = {
        rating: selectedRating,
        title: document.getElementById('review-title').value,
        destination: document.getElementById('review-destination').value,
        content: content,
        travel_date: document.getElementById('review-date').value,
        images: uploadedImages,
        created_at: new Date().toISOString()
      };

      console.log('Review data:', formData);

      // Show loading
      const submitBtn = document.getElementById('submit-btn');
      const originalText = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span class="spinner" style="width:18px;height:18px;margin-right:8px;"></span>Đang gửi...';

      // Simulate API call
      try {
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        // TODO: Replace with actual API call
        // const response = await window.api.post('/reviews', formData);
        
        // Show success message
        showSuccessMessage();
        
        // Reset form
        // form.reset();
        // resetReviewForm();
        
      } catch (error) {
        console.error('Submit error:', error);
        window.toast?.error('Có lỗi xảy ra. Vui lòng thử lại.');
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
      }
    });
  }

  function showSuccessMessage() {
    const formSection = document.getElementById('review-form-section');
    const successMessage = document.getElementById('review-success-message');
    
    formSection.style.display = 'none';
    successMessage.style.display = 'block';
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Reset form (global function)
  window.resetReviewForm = function() {
    const form = document.getElementById('review-form');
    const formSection = document.getElementById('review-form-section');
    const successMessage = document.getElementById('review-success-message');
    const submitBtn = document.getElementById('submit-btn');
    
    // Reset form
    form.reset();
    selectedRating = 0;
    updateStarDisplay(0);
    document.getElementById('rating-text').textContent = 'Chọn số sao';
    document.getElementById('rating-value').value = '';
    
    // Clear images
    uploadedImages = [];
    renderImagePreviews();
    
    // Reset character counter
    document.getElementById('char-counter').textContent = '0 / 2000 ký tự';
    document.getElementById('char-counter').classList.remove('warning', 'error');
    
    // Show form, hide success
    formSection.style.display = 'block';
    successMessage.style.display = 'none';
    
    // Reset submit button
    submitBtn.disabled = false;
    submitBtn.innerHTML = `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:18px;height:18px;margin-right:8px;">
        <polyline points="20 6 9 17 4 12"/>
      </svg>
      Gửi đánh giá
    `;
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // ========================================
  // LOAD RECENT REVIEWS
  // ========================================
  function loadRecentReviews() {
    const grid = document.getElementById('recent-reviews-grid');
    
    // Simulate loading
    setTimeout(() => {
      // Use demo data if available
      const reviews = window.DEMO_DATA?.trips?.slice(0, 3) || [];
      
      if (reviews.length === 0) {
        grid.innerHTML = `
          <div style="grid-column: 1/-1; text-align:center; padding:40px;">
            <p style="color:var(--color-text-secondary);">Chưa có đánh giá nào. Hãy là người đầu tiên chia sẻ!</p>
          </div>
        `;
        return;
      }

      grid.innerHTML = reviews.map(trip => `
        <div class="trip-card">
          <img src="${trip.coverImage}" alt="${trip.title}" class="trip-card-img">
          <div class="trip-card-content">
            <div class="trip-card-meta">
              <span class="badge badge-primary">${trip.destination}</span>
              <div class="trip-card-rating">
                <span style="color:#FCD34D;">⭐</span>
                <span style="font-weight:600;">4.8</span>
              </div>
            </div>
            <h3 class="trip-card-title">${trip.title}</h3>
            <p class="trip-card-desc">${trip.description?.substring(0, 100) || 'Trải nghiệm tuyệt vời...'}...</p>
            <div class="trip-card-footer">
              <div class="trip-card-author">
                <div class="avatar">U</div>
                <span>User</span>
              </div>
              <span class="trip-card-date">Gần đây</span>
            </div>
          </div>
        </div>
      `).join('');
    }, 800);
  }

})();
