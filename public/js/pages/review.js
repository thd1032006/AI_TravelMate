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
      1: 'Rất tệ <i class="fa-regular fa-face-frown" aria-hidden="true"></i>',
      2: 'Không hài lòng <i class="fa-regular fa-face-frown" aria-hidden="true"></i>',
      3: 'Bình thường <i class="fa-regular fa-face-meh" aria-hidden="true"></i>',
      4: 'Tốt <i class="fa-regular fa-face-smile" aria-hidden="true"></i>',
      5: 'Xuất sắc <i class="fa-regular fa-face-laugh-beam" aria-hidden="true"></i>'
    };

    stars.forEach(star => {
      star.addEventListener('click', function() {
        const rating = parseInt(this.dataset.rating);
        selectedRating = rating;
        ratingValue.value = rating;
        updateStarDisplay(rating);
        ratingText.innerHTML = ratingLabels[rating];
        ratingText.style.color = 'var(--color-primary)';
      });

      // Hover effect
      star.addEventListener('mouseenter', function() {
        const rating = parseInt(this.dataset.rating);
        updateStarDisplay(rating);
        ratingText.innerHTML = ratingLabels[rating];
      });
    });

    // Reset on mouse leave
    const ratingContainer = document.querySelector('.review-rating-input');
    ratingContainer.addEventListener('mouseleave', function() {
      updateStarDisplay(selectedRating);
      if (selectedRating > 0) {
        ratingText.innerHTML = ratingLabels[selectedRating];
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

      // Check auth
      if (!API.auth.getToken()) {
        window.toast?.error ? window.toast.error('Vui lòng đăng nhập để gửi đánh giá!') : alert('Vui lòng đăng nhập để gửi đánh giá!');
        setTimeout(() => {
          window.location.href = `/login.html?redirect=${encodeURIComponent(window.location.pathname)}`;
        }, 1200);
        return;
      }

      // Show loading
      const submitBtn = document.getElementById('submit-btn');
      const originalText = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span class="spinner" style="width:18px;height:18px;margin-right:8px;"></span>Đang gửi...';

      try {
        await API.reviews.create({
          rating: selectedRating,
          title: document.getElementById('review-title').value.trim() || null,
          destination: document.getElementById('review-destination').value.trim(),
          content: content.trim(),
          images: uploadedImages
        });

        // Show success message
        showSuccessMessage();
        loadRecentReviews();
      } catch (error) {
        console.error('Submit error:', error);
        window.toast?.error ? window.toast.error(error.message || 'Có lỗi xảy ra khi gửi đánh giá') : alert(error.message || 'Lỗi khi gửi đánh giá');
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
  // LOAD RECENT REVIEWS (REAL DATABASE DATA)
  // ========================================
  async function loadRecentReviews() {
    const grid = document.getElementById('recent-reviews-grid');
    if (!grid) return;
    
    try {
      const res = await API.reviews.list({ limit: 6 });
      const reviews = (res && res.data) ? res.data : [];
      
      if (reviews.length === 0) {
        grid.innerHTML = `
          <div style="grid-column: 1/-1; text-align:center; padding:48px 24px; background:var(--color-surface, #fff); border-radius:12px; border:1px dashed var(--color-border, #e2e8f0);">
            <div style="font-size:36px; margin-bottom:12px; color:var(--color-primary);"><i class="fa-regular fa-pen-to-square" aria-hidden="true"></i></div>
            <p style="color:var(--color-text-secondary, #64748b); font-weight:500;">Chưa có đánh giá nào. Hãy là người đầu tiên chia sẻ trải nghiệm của bạn!</p>
          </div>
        `;
        return;
      }

      grid.innerHTML = reviews.map(r => {
        const rawCover = (r.images && r.images.length > 0) ? r.images[0] : (r.destination_image || '');
        const cover = rawCover && !/images\.unsplash\.com/i.test(rawCover) ? rawCover : (window.ImageHandler?.PLACEHOLDER_SVG || '');
        const userAvatar = /^(?:https?:\/\/|\/images\/)/i.test(r.user_avatar || '') ? `<img src="${r.user_avatar}" alt="${r.user_name || 'User'}" class="avatar-img" style="width:28px;height:28px;border-radius:50%;object-fit:cover;">` : `<div class="avatar" style="width:28px;height:28px;font-size:12px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:var(--color-primary-soft, #e6fffa);color:var(--color-primary, #0d9488);font-weight:700;">${(r.user_name || 'U').charAt(0).toUpperCase()}</div>`;
        const filledStars = Math.min(5, Math.max(1, Math.round(r.rating || 5)));
        const emptyStars = Math.max(0, 5 - filledStars);
        const starStr = '<i class="fa-solid fa-star" aria-hidden="true"></i>'.repeat(filledStars) + '<i class="fa-regular fa-star" aria-hidden="true"></i>'.repeat(emptyStars);
        const dateStr = r.created_at ? new Date(r.created_at).toLocaleDateString('vi-VN') : 'Gần đây';

        return `
          <div class="trip-card" style="display:flex; flex-direction:column; background:var(--color-surface, #fff); border-radius:12px; overflow:hidden; border:1px solid var(--color-border, #e2e8f0); box-shadow:var(--shadow-sm);">
            <div style="height:180px; overflow:hidden; position:relative;">
              <img src="${cover}" alt="${r.title || 'Review'}" class="trip-card-img" style="width:100%; height:100%; object-fit:cover;">
              <span class="badge badge-primary" style="position:absolute; top:12px; left:12px; background:rgba(15,118,110,0.85); color:#fff; padding:4px 10px; border-radius:6px; font-size:12px; font-weight:600; backdrop-filter:blur(4px);">${r.destination_name || 'Việt Nam'}</span>
            </div>
            <div class="trip-card-content" style="padding:16px; display:flex; flex-direction:column; flex:1;">
              <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:8px;">
                <div style="color:#F59E0B; font-size:13px; display:flex; align-items:center; gap:2px;" title="${r.rating} sao">${starStr} <span style="font-weight:700; color:var(--color-text-main, #1e293b); font-size:13px; margin-left:4px;">${r.rating}</span></div>
                <span style="font-size:12px; color:var(--color-text-tertiary, #94a3b8);">${dateStr}</span>
              </div>
              <h3 class="trip-card-title" style="font-size:16px; font-weight:700; margin-bottom:6px; color:var(--color-text-main, #0f172a);">${r.title || (r.content ? r.content.substring(0, 45) + '...' : 'Đánh giá')}</h3>
              <p class="trip-card-desc" style="font-size:13px; color:var(--color-text-secondary, #475569); line-height:1.5; margin-bottom:12px; flex:1;">${r.content ? (r.content.length > 110 ? r.content.substring(0, 110) + '...' : r.content) : ''}</p>
              <div class="trip-card-footer" style="display:flex; align-items:center; justify-content:space-between; padding-top:12px; border-top:1px solid var(--color-border-light, #f1f5f9); margin-top:auto;">
                <div class="trip-card-author" style="display:flex; align-items:center; gap:8px;">
                  ${userAvatar}
                  <span style="font-size:13px; font-weight:600; color:var(--color-text-main, #334155);">${r.user_name || 'Ẩn danh'}</span>
                </div>
                ${r.helpful_count > 0 ? `<span style="font-size:12px; color:var(--color-text-secondary, #64748b);"><i class="fa-regular fa-thumbs-up" aria-hidden="true"></i> ${r.helpful_count} hữu ích</span>` : ''}
              </div>
            </div>
          </div>
        `;
      }).join('');
    } catch (err) {
      console.error('Error loading recent reviews:', err);
      grid.innerHTML = `
        <div style="grid-column: 1/-1; text-align:center; padding:32px;">
          <p style="color:var(--color-text-secondary);">Không thể tải danh sách đánh giá.</p>
        </div>
      `;
    }
  }

})();
