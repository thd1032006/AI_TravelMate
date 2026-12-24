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
  let processing = false;
  let requestId = crypto.randomUUID();
  let coverRequest = 0;
  let coverTimer;
  function refreshCover() {
    const ticket = ++coverRequest;
    clearTimeout(coverTimer);
    const preview = document.getElementById('review-cover');
    const stage = document.querySelector('.review-stage');
    preview.hidden = true;
    stage.style.removeProperty('--review-scene');
    const value = id => document.getElementById('review-' + id).value.trim();
    const query = new URLSearchParams({destinationId:value('destination-id'),destination:value('destination'),
      placeName:value('place-name'),placeId:value('place-id')});
    if (!query.get('destinationId') && !query.get('destination')) return;
    coverTimer = setTimeout(async () => {
      try {
        const {data} = await API.request('/reviews/cover?' + query);
        if (ticket !== coverRequest) return;
        preview.innerHTML = '<img alt=""><div><strong>Ảnh bìa</strong>' + ReviewMedia.caption(data) + '</div>';
        const img = preview.querySelector('img');
        ReviewMedia.bind(img,data);
        img.onload = () => {
          if (ticket === coverRequest) stage.style.setProperty('--review-scene','url("' + img.src + '")');
        };
        img.src = data.cover.url;
        preview.hidden = false;
      } catch { /* An incomplete typed name is checked again on submit. */ }
    },180);
  }
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
  const MAX_IMAGES = 10;
  const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

  // Wait for DOM
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  function init() {
    const destination = document.getElementById('review-destination');
    const place = document.getElementById('review-place-name');
    function syncHeading() {
      refreshCover();
      const name = place.value.trim() || destination.value.trim();
      document.getElementById('review-location').textContent = name ? 'tại ' + name : 'của bạn';
    }
    prefillContextFromUrl().then(syncHeading);
    destination.addEventListener('input', () => {
      document.getElementById('review-destination-id').value = '';
      document.getElementById('review-place-id').value = '';
      syncHeading();
    });
    place.addEventListener('input', () => {
      document.getElementById('review-place-id').value = '';
      syncHeading();
    });
    document.getElementById('cancel-review').onclick = async () => {
      if (processing) return;
      if ((selectedRating || uploadedImages.length || document.getElementById('review-content').value ||
          document.getElementById('review-title').value) &&
          !await window.appConfirm('Hủy đánh giá chưa gửi?', {title:'Hủy đánh giá',confirmText:'Hủy đánh giá'})) return;
      location.assign('/community.html?tab=review');
    };
    setupRatingStars();
    setupImageUpload();
    setupCameraCapture();
    setupFormSubmit();
    setupCharacterCounter();
    loadRecentReviews();
  }

  async function prefillContextFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const destId = params.get('destinationId');
    const destName = params.get('destinationName') || params.get('destination') || '';
    const placeName = params.get('placeName') || '';
    const placeId = params.get('placeId') || '';

    const destIdEl = document.getElementById('review-destination-id');
    const placeIdEl = document.getElementById('review-place-id');
    const destEl = document.getElementById('review-destination');
    const placeEl = document.getElementById('review-place-name');

    if (destIdEl && destId) destIdEl.value = destId;
    if (placeIdEl && placeId) placeIdEl.value = placeId;
    if (placeEl && placeName) placeEl.value = placeName;
    if (destEl && destName) {
      destEl.value = destName;
    } else if (destEl && destId && !destEl.value && window.API?.destinations?.getById) {
      try {
        const d = await API.destinations.getById(destId);
        if (d?.name && !destEl.value && destIdEl?.value === destId) destEl.value = d.name;
      } catch {}
    }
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
      star.setAttribute('aria-pressed', String(index + 1 === selectedRating));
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
    document.getElementById('pick-review-images').onclick = () => fileInput.click();

    // File input change
    fileInput.addEventListener('change', function(e) {
      handleFiles(Array.from(e.target.files));
      fileInput.value = "";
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

  async function handleFiles(files) {
    if (processing || document.getElementById('submit-btn').disabled) return;
    if (uploadedImages.length + files.length > MAX_IMAGES) {
      window.toast?.error('Bạn chỉ có thể tải lên tối đa 10 ảnh');
      return;
    }
    const submit = document.getElementById('submit-btn');
    const pick = document.getElementById('pick-review-images');
    const camera = document.getElementById('camera-btn');
    processing = submit.disabled = camera.disabled = pick.disabled = true;
    const original = pick.innerHTML;
    pick.textContent = 'Đang xử lý…';
    try {
      // Keep ten images below Express's 25 MB JSON limit, normalise orientation, discard EXIF.
      for (const file of files) {
        if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > MAX_FILE_SIZE) {
          window.toast?.error('Chọn ảnh JPG, PNG hoặc WebP, tối đa 5 MB mỗi ảnh.');
          continue;
        }
        let bitmap;
        try {
          const bytes = new Uint8Array(await file.slice(0,12).arrayBuffer());
          const magic = String.fromCharCode(...bytes);
          if (!(magic.startsWith('\xff\xd8\xff') || magic.startsWith('\x89PNG\r\n\x1a\n') ||
            (magic.startsWith('RIFF') && magic.endsWith('WEBP')))) throw Error('format');
          bitmap = await createImageBitmap(file, {imageOrientation:'from-image'});
          const canvas = document.createElement('canvas');
          const ratio = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
          canvas.width = Math.max(1, Math.round(bitmap.width * ratio));
          canvas.height = Math.max(1, Math.round(bitmap.height * ratio));
          canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
          const src = canvas.toDataURL('image/webp', .82);
          if (src.length > 2200000) throw Error('size');
          addImageToPreview(src, file.name);
        } catch {
          window.toast?.error('Không đọc được ảnh. Hãy chọn ảnh khác hoặc giảm kích thước.');
        } finally { bitmap?.close(); }
      }
    } finally {
      pick.innerHTML = original;
      processing = submit.disabled = camera.disabled = pick.disabled = false;
    }
  }

  function addImageToPreview(imageSrc, fileName) {
    const imageId = 'img-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
    
    if (uploadedImages.some(item => item.src === imageSrc)) return;
    uploadedImages.push({
      id: imageId,
      src: imageSrc,
      name: fileName
    });

    renderImagePreviews();
  }

  function renderImagePreviews() {
    const imagePreview = document.getElementById('image-preview');
    document.getElementById('author-count').textContent = uploadedImages.length + ' / 10';
    
    if (uploadedImages.length === 0) {
      imagePreview.innerHTML = '';
      return;
    }

    imagePreview.innerHTML = uploadedImages.map((img, idx) => `
      <div class="review-image-item" data-id="${img.id}">
        <img src="${img.src}" alt="${esc(img.name)}">
        <button type="button" class="review-image-remove" onclick="removeImage('${img.id}')" aria-label="Xóa ảnh">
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
        cameraModal.showModal();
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
      if (!video.videoWidth || !video.videoHeight) return;
      const ratio = Math.min(1, 1400 / Math.max(video.videoWidth, video.videoHeight));
      canvas.width = Math.round(video.videoWidth * ratio);
      canvas.height = Math.round(video.videoHeight * ratio);
      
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
    window.addEventListener('pagehide', closeCamera);
    cameraModal.addEventListener('cancel', closeCamera);
    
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
    if (cameraModal.open) cameraModal.close();
  }

  // ========================================
  // CHARACTER COUNTER
  // ========================================
  function setupCharacterCounter() {
    const textarea = document.getElementById('review-content');
    const counter = document.getElementById('char-counter');
    const maxLength = 2000;

    const update = () => {
      const length = textarea.value.length;
      textarea.setCustomValidity(length > maxLength ? 'Nội dung vượt quá 2000 ký tự.' : '');
      counter.textContent = `${length} / ${maxLength} ký tự`;
      
      // Update counter color based on length
      counter.classList.remove('warning', 'error');
      if (length > maxLength * 0.9) {
        counter.classList.add('warning');
      }
      if (length >= maxLength) {
        counter.classList.add('error');
      }
    };
    textarea.addEventListener('input', update);
    document.getElementById('review-date').addEventListener('input', update);
  }

  // ========================================
  // FORM SUBMIT
  // ========================================
  function setupFormSubmit() {
    const form = document.getElementById('review-form');
    
    form.addEventListener('submit', async function(e) {
      e.preventDefault();
      
      if (processing || document.getElementById('submit-btn').disabled) return;
      // Validate rating
      if (selectedRating === 0) {
        window.toast?.error('Vui lòng chọn đánh giá sao');
        document.querySelector('.review-star').focus();
        return;
      }

      // Validate content length
      const content = document.getElementById('review-content').value;
      if (content.trim().length < 50) {
        window.toast?.error('Nội dung đánh giá phải có ít nhất 50 ký tự');
        document.getElementById('review-content').focus();
        return;
      }

      // Check auth
      if (!API.auth.getToken()) {
        window.appAlert?.('Vui lòng đăng nhập để gửi đánh giá!', 'error');
        setTimeout(() => {
          window.location.href = `/login.html?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`;
        }, 1200);
        return;
      }

      // Show loading
      const submitBtn = document.getElementById('submit-btn');
      const originalText = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span class="spinner" style="width:18px;height:18px;margin-right:8px;"></span>Đang gửi...';

      try {
        const destIdRaw = document.getElementById('review-destination-id')?.value?.trim();
        const placeNameVal = document.getElementById('review-place-name')?.value?.trim() || null;
        const placeIdVal = document.getElementById('review-place-id')?.value?.trim() || null;
        const res = await API.reviews.create({
          destinationId: destIdRaw && /^\d+$/.test(destIdRaw) ? Number(destIdRaw) : null,
          rating: selectedRating,
          title: document.getElementById('review-title').value.trim() || null,
          destination: document.getElementById('review-destination').value.trim(),
          placeName: placeNameVal,
          placeId: placeIdVal,
          content: content.trim(),
          requestId,
          visitMonth:document.getElementById('review-date').value || null,
          images: uploadedImages.map(img => img.src)
        });

        // Show success message
        showSuccessMessage(res);
        loadRecentReviews();
      } catch (error) {
        if (error.code === 'DUPLICATE_POST') {
          let notice = document.getElementById('duplicate-review');
          if (!notice) {
            notice = document.createElement('p');
            notice.id = 'duplicate-review';
            notice.setAttribute('role', 'alert');
            submitBtn.before(notice);
          }
          notice.textContent = error.message;
          API.showExistingPost(error, notice);
        }
        window.appAlert?.(error.message || 'Có lỗi xảy ra khi gửi đánh giá', 'error');
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
      }
    });
  }

  function showSuccessMessage(res) {
    const formSection = document.getElementById('review-form-section');
    const successMessage = document.getElementById('review-success-message');
    const titleEl = document.getElementById('review-success-title');
    const descEl = document.getElementById('review-success-desc');
    const isPending = Boolean(res?.requiresApproval || res?.moderationStatus === 'pending' || res?.data?.status === 'pending');

    if (titleEl) {
      titleEl.textContent = isPending ? 'Bài viết chờ được phê duyệt' : 'Đã đăng bài đánh giá thành công!';
    }
    if (descEl) {
      descEl.textContent = isPending
        ? 'Bài viết của bạn đã được gửi tới Quản trị viên để kiểm duyệt. Sau khi được phê duyệt, bài viết sẽ tự động hiển thị trên Cộng đồng & Khám phá và bạn sẽ nhận thông báo.'
        : 'Đánh giá của bạn đã được phê duyệt tự động và hiển thị công khai trên Cộng đồng & Khám phá.';
    }
    const commLink = successMessage?.querySelector('a[href*="/community.html"]');
    if (commLink) {
      const postId = Number(res?.data?.communityPostId || res?.communityPostId);
      commLink.href = (!isPending && Number.isFinite(postId) && postId > 0)
        ? `/community.html?tab=review&post=${postId}`
        : '/community.html?tab=review';
      commLink.textContent = (!isPending && Number.isFinite(postId) && postId > 0)
        ? 'Xem bài đánh giá trên Cộng đồng'
        : 'Xem mục Đánh giá trải nghiệm';
    }

    formSection.style.display = 'none';
    successMessage.style.display = 'block';
    successMessage.focus({preventScroll:true});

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
    requestId = crypto.randomUUID();
    document.getElementById('review-destination-id').value = '';
    document.getElementById('review-place-id').value = '';
    refreshCover();
    document.getElementById('review-location').textContent = 'của bạn';
    document.getElementById('review-content').setCustomValidity('');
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
        const rawFirst = r.cover_image || (Array.isArray(r.images) && r.images.length > 0 ? (typeof r.images[0] === 'string' ? r.images[0] : (r.images[0]?.url || r.images[0]?.src || '')) : '');
        const firstImg = rawFirst && !/images\.unsplash\.com/i.test(rawFirst) ? rawFirst : '';
        const destImg = r.destination_image && !/images\.unsplash\.com/i.test(r.destination_image) ? r.destination_image : '';
        const safeCover = (window.TravelPostReader?.safeImgUrl ? window.TravelPostReader.safeImgUrl(firstImg) : firstImg)
          || (window.TravelPostReader?.safeImgUrl ? window.TravelPostReader.safeImgUrl(destImg) : destImg)
          || '';
        const author = window.TravelPostReader.authorLink(r.user_id, r.user_name, r.user_avatar, 32);
        const filledStars = Math.min(5, Math.max(1, Math.floor(r.rating)));
        const emptyStars = Math.max(0, 5 - filledStars);
        const starStr = '<i class="fa-solid fa-star" aria-hidden="true"></i>'.repeat(filledStars) + '<i class="fa-regular fa-star" aria-hidden="true"></i>'.repeat(emptyStars);
        const dateStr = r.created_at ? new Date(r.created_at).toLocaleDateString('vi-VN') : 'Gần đây';
        const locLabel = [r.place_name, r.destination_name, ReviewMedia.month(r)].filter(Boolean).join(' • ') || 'Việt Nam';
        const imgCount = ReviewMedia.gallery(r).length;

        return `
          <div class="trip-card" data-post-id="${r.community_post_id || ''}" style="display:flex; flex-direction:column; background:var(--color-surface); border-radius:12px; overflow:hidden; border:1px solid var(--color-border); box-shadow:var(--shadow-sm); cursor:${r.community_post_id ? 'pointer' : 'default'};">
            ${safeCover ? `
              <div style="height:180px; overflow:hidden; position:relative; background:var(--color-surface-2);">
                <img ${ReviewMedia.attrs(r)} loading="lazy" src="${esc(safeCover)}" alt="${esc(r.title || 'Ảnh đánh giá')}" class="trip-card-img" style="width:100%; height:100%; object-fit:cover;" onerror="this.parentElement.style.display='none'">
                <span class="badge badge-primary" style="position:absolute; top:12px; left:12px; background:rgba(15,118,110,0.88); color:#fff; padding:4px 10px; border-radius:6px; font-size:12px; font-weight:600; backdrop-filter:blur(4px);">${esc(locLabel)}</span>
                ${imgCount > 1 ? `<span style="position:absolute; bottom:10px; right:10px; background:rgba(15,23,42,0.8); color:#fff; padding:2px 8px; border-radius:999px; font-size:11px; font-weight:700;"><i class="fa-regular fa-images" aria-hidden="true"></i> ${imgCount}</span>` : ''}
              </div>
            ` : `
              <div style="padding:12px 16px 0;"><span class="badge badge-primary" style="font-size:11.5px;">${esc(locLabel)}</span></div>
            `}
            <div class="trip-card-content" style="padding:16px; display:flex; flex-direction:column; flex:1;">
              <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:8px;">
                <div style="color:#F59E0B; font-size:13px; display:flex; align-items:center; gap:2px;" title="${r.rating} sao">${starStr} <span style="font-weight:700; color:var(--color-text-primary); font-size:13px; margin-left:4px;">${r.rating}</span></div>
                <span style="font-size:12px; color:var(--color-text-tertiary);">${dateStr}</span>
              </div>
              <h3 class="trip-card-title" style="font-size:16px; font-weight:700; margin-bottom:6px; color:var(--color-text-primary);">${esc(r.title || 'Đánh giá')}</h3>
              <p class="trip-card-desc" style="font-size:13px; color:var(--color-text-secondary); line-height:1.5; margin-bottom:12px; flex:1;">${esc(r.content?.length > 110 ? r.content.substring(0, 110) + '…' : r.content)}</p>
              <div class="trip-card-footer" style="display:flex; align-items:center; justify-content:space-between; padding-top:12px; border-top:1px solid var(--color-border); margin-top:auto;">
                <div class="trip-card-author" style="display:flex; align-items:center; gap:8px;">
                  ${author}
                </div>
                ${r.community_post_id ? `<button type="button" class="btn btn-ghost btn-sm">Xem chi tiết &rsaquo;</button>` : ''}
              </div>
            </div>
          </div>
        `;
      }).join('');

      grid.querySelectorAll('.trip-card[data-post-id]').forEach(card => {
        const pid = Number(card.getAttribute('data-post-id'));
        if (!pid) return;
        card.addEventListener('click', event => {
          if (event.target.closest('a')) return;
          window.TravelPostReader?.open?.(pid, { onUpdated: loadRecentReviews });
        });
      });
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
