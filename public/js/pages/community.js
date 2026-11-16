/**
 * Travel Trip - Community Feed Page Logic
 * Quản lý Bài viết chia sẻ, Cẩm nang, Hỏi đáp Q&A, Lịch trình thực tế,
 * Bình luận tương tác, Báo cáo kiểm duyệt và Sao chép lịch trình.
 */

document.addEventListener('DOMContentLoaded', async () => {
  function getLoggedInUser() {
    try {
      if (window.API?.auth?.getCurrentUser) {
        const u = window.API.auth.getCurrentUser();
        if (u) return u;
      }
      return JSON.parse(localStorage.getItem('travelmate_user') || localStorage.getItem('user') || 'null');
    } catch (e) {
      return null;
    }
  }

  let currentUser = getLoggedInUser();

  // State
  let currentTab = 'all';
  let currentCategory = 'all';
  let currentSearch = '';
  let currentSort = 'newest';
  let posts = [];
  let currentReadingPost = null;

  // DOM Elements
  const postsGrid = document.getElementById('community-posts-grid');
  const emptyBox = document.getElementById('community-empty-box');
  const searchInput = document.getElementById('community-search');
  const sortSelect = document.getElementById('community-sort');
  const tabButtons = document.querySelectorAll('.comm-tab-btn');
  const chipButtons = document.querySelectorAll('#filter-chips .chip');

  // Modals
  const createModal = document.getElementById('modal-create-post');
  const readModal = document.getElementById('modal-read-post');
  const reportModal = document.getElementById('modal-report-post');
  const formCreate = document.getElementById('form-create-post');
  const formReport = document.getElementById('form-report-post');

  // ── 1. LOAD & RENDER POSTS ─────────────────────────────────
  async function loadPosts() {
    if (!postsGrid) return;
    postsGrid.innerHTML = `
      <div style="grid-column:1/-1;text-align:center;padding:48px 0;">
        <div style="font-size:32px;margin-bottom:8px;">⏳</div>
        <div style="color:var(--color-text-secondary);font-size:14px;">Đang tải bài viết cộng đồng Travel Trip...</div>
      </div>
    `;
    if (emptyBox) emptyBox.style.display = 'none';

    try {
      const filters = {};
      if (currentTab !== 'all') filters.post_type = currentTab;
      if (currentCategory !== 'all') filters.category = currentCategory;
      if (currentSearch.trim()) filters.search = currentSearch.trim();
      if (currentSort) filters.sort = currentSort;

      const res = await API.community.list(filters);
      posts = Array.isArray(res) ? res : (res?.data || []);
      renderPosts();
    } catch (err) {
      console.error('Error loading community posts:', err);
      postsGrid.innerHTML = `
        <div style="grid-column:1/-1;text-align:center;padding:40px;color:var(--color-error);">
          Không thể tải dữ liệu cộng đồng. Vui lòng thử lại sau.
        </div>
      `;
    }
  }

  function getCategoryLabel(cat) {
    const map = {
      all: 'Tất cả chủ đề',
      SEA: '🏖️ Biển & Hải đảo',
      MOU: '🏔️ Núi & Cao nguyên',
      ECO: '🌿 Khám phá & Sinh thái',
      HER: '🏛️ Di sản & Văn hóa',
      RIV: '🚤 Sông nước & Miệt vườn',
      URB: '🏙️ Đô thị & Giải trí',
      general: '✨ Tổng hợp / Đa dạng',
      // Tương thích bài viết cũ
      beach: '🏖️ Biển & Hải đảo',
      mountain: '🏔️ Núi & Cao nguyên',
      culture: '🏛️ Di sản & Văn hóa',
      food: '🏙️ Đô thị & Ẩm thực',
      tips: '💡 Kinh nghiệm & Mẹo'
    };
    return map[cat] || cat || 'Tổng hợp';
  }

  function getPostTypeBadge(type) {
    if (type === 'qa') return { label: '💬 Hỏi đáp (Q&A)', class: 'badge-qa' };
    if (type === 'trip') return { label: '🗺️ Lịch trình', class: 'badge-trip' };
    return { label: '📖 Cẩm nang', class: 'badge-blog' };
  }

  function renderPosts() {
    if (!postsGrid) return;

    if (!posts || posts.length === 0) {
      postsGrid.innerHTML = '';
      if (emptyBox) emptyBox.style.display = 'block';
      return;
    }

    if (emptyBox) emptyBox.style.display = 'none';

    postsGrid.innerHTML = posts.map(post => {
      const typeInfo = getPostTypeBadge(post.postType);
      const isOwner = currentUser && (currentUser.id === post.userId || currentUser.role === 'admin');
      const cover = post.coverImage || 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80';
      const initial = post.userName ? post.userName[0].toUpperCase() : 'U';

      return `
        <article class="post-card" data-id="${post.id}">
          <div class="post-card-img-wrap" onclick="openReaderModal(${post.id})" style="cursor:pointer;">
            <img class="post-card-img" src="${cover}" alt="${post.title}" loading="lazy" onerror="this.onerror=null;this.src='https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80';">
            <span class="post-badge-type ${typeInfo.class}">${typeInfo.label}</span>
          </div>
          <div class="post-card-body">
            <div class="post-author-row">
              <div class="author-avatar">${initial}</div>
              <div style="flex:1;overflow:hidden;">
                <div style="font-size:13px;font-weight:700;color:var(--color-text-primary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${post.userName}</div>
                <div style="font-size:11px;color:var(--color-text-secondary);">${post.createdAt ? new Date(post.createdAt).toLocaleDateString('vi-VN') : 'Gần đây'} • ${getCategoryLabel(post.category)}</div>
              </div>
              ${isOwner ? `
                <div style="display:flex;gap:4px;">
                  <button onclick="editPost(${post.id})" style="background:none;border:none;cursor:pointer;font-size:14px;color:var(--color-text-secondary);" title="Sửa bài">✏️</button>
                  <button onclick="deletePost(${post.id})" style="background:none;border:none;cursor:pointer;font-size:14px;color:var(--color-error);" title="Xóa bài">🗑️</button>
                </div>
              ` : ''}
            </div>

            <h3 class="post-card-title" onclick="openReaderModal(${post.id})">${post.title}</h3>
            <p class="post-card-desc" onclick="openReaderModal(${post.id})" style="cursor:pointer;">${post.description || post.content || 'Nhấn để xem chi tiết bài chia sẻ...'}</p>

            <div class="post-card-footer">
              <div style="display:flex;gap:12px;align-items:center;">
                <button class="post-action-btn" onclick="toggleLikePost(${post.id}, this)">
                  <span>❤️</span> <span class="like-cnt">${post.likes || 0}</span>
                </button>
                <button class="post-action-btn" onclick="openReaderModal(${post.id})">
                  <span>💬</span> <span>${post.commentsCount || 0}</span>
                </button>
              </div>
              <div>
                ${post.postType === 'trip' ? `
                  <button class="btn btn-secondary btn-sm" onclick="cloneTrip(${post.id})" style="border-radius:10px;font-size:11px;padding:4px 10px;">
                    📋 Sao chép
                  </button>
                ` : `
                  <button class="post-action-btn" onclick="openReaderModal(${post.id})">
                    Xem tiếp &rsaquo;
                  </button>
                `}
              </div>
            </div>
          </div>
        </article>
      `;
    }).join('');
  }

  // ── 2. TAB & FILTER LISTENERS ──────────────────────────────
  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      tabButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentTab = btn.getAttribute('data-tab');
      loadPosts();
    });
  });

  chipButtons.forEach(chip => {
    chip.addEventListener('click', () => {
      chipButtons.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      currentCategory = chip.getAttribute('data-category');
      loadPosts();
    });
  });

  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      currentSort = e.target.value;
      loadPosts();
    });
  }

  let searchTimeout = null;
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      clearTimeout(searchTimeout);
      searchTimeout = setTimeout(() => {
        currentSearch = e.target.value;
        loadPosts();
      }, 350);
    });
  }

  // ── 3. READER MODAL (FULL POST & COMMENTS) ────────────────
  window.openReaderModal = async function(postId) {
    try {
      const res = await API.community.get(postId);
      currentReadingPost = res?.data || res;
      if (!currentReadingPost) return;

      const typeInfo = getPostTypeBadge(currentReadingPost.postType);
      const initial = currentReadingPost.userName ? currentReadingPost.userName[0].toUpperCase() : 'U';
      const isOwner = currentUser && (currentUser.id === currentReadingPost.userId || currentUser.role === 'admin');

      document.getElementById('reader-post-type-badge').textContent = typeInfo.label;
      document.getElementById('reader-post-type-badge').className = `badge ${typeInfo.class}`;
      document.getElementById('reader-post-category-badge').textContent = getCategoryLabel(currentReadingPost.category);

      document.getElementById('reader-author-avatar').textContent = initial;
      document.getElementById('reader-author-name').textContent = currentReadingPost.userName;
      document.getElementById('reader-post-date').textContent = currentReadingPost.createdAt ? new Date(currentReadingPost.createdAt).toLocaleString('vi-VN') : 'Vừa xong';

      document.getElementById('reader-post-title').textContent = currentReadingPost.title;
      document.getElementById('reader-post-content').textContent = currentReadingPost.content || currentReadingPost.description || '';

      const imgEl = document.getElementById('reader-post-img');
      const imgBox = document.getElementById('reader-cover-box');
      if (currentReadingPost.coverImage) {
        imgEl.src = currentReadingPost.coverImage;
        imgBox.style.display = 'block';
      } else {
        imgBox.style.display = 'none';
      }

      document.getElementById('reader-likes-count').textContent = currentReadingPost.likes || 0;

      // Clone trip button
      const cloneBtn = document.getElementById('reader-btn-clone');
      if (currentReadingPost.postType === 'trip') {
        cloneBtn.style.display = 'inline-flex';
        cloneBtn.onclick = () => cloneTrip(currentReadingPost.id);
      } else {
        cloneBtn.style.display = 'none';
      }

      // Author actions
      const authorActions = document.getElementById('reader-author-actions');
      if (isOwner) {
        authorActions.innerHTML = `
          <button onclick="closeReaderModal(); editPost(${currentReadingPost.id})" class="btn btn-secondary btn-sm" style="border-radius:10px;font-size:12px;">✏️ Sửa bài</button>
          <button onclick="deletePost(${currentReadingPost.id})" class="btn btn-ghost btn-sm" style="color:var(--color-error);border-radius:10px;font-size:12px;">🗑️ Xóa</button>
        `;
      } else {
        authorActions.innerHTML = '';
      }

      // Report button
      document.getElementById('reader-btn-report').onclick = () => {
        openReportModal(currentReadingPost.id);
      };

      // Like button inside reader
      document.getElementById('reader-btn-like').onclick = async () => {
        if (!currentUser) {
          window.toast?.info ? window.toast.info('Vui lòng đăng nhập để thích bài viết') : alert('Vui lòng đăng nhập');
          return;
        }
        try {
          const likeRes = await API.community.like(currentReadingPost.id);
          document.getElementById('reader-likes-count').textContent = likeRes.likes;
          document.getElementById('reader-like-icon').textContent = likeRes.liked ? '❤️' : '🤍';
          loadPosts(); // sync list
        } catch (err) {
          console.error(err);
        }
      };

      // Load comments
      await loadComments(currentReadingPost.id);

      // Open reader modal
      readModal.classList.add('open');
    } catch (err) {
      console.error('Error opening reader modal:', err);
    }
  };

  window.closeReaderModal = function() {
    if (readModal) readModal.classList.remove('open');
    currentReadingPost = null;
  };

  async function loadComments(postId) {
    const listEl = document.getElementById('reader-comments-list');
    const cntEl = document.getElementById('reader-comments-count');
    if (!listEl) return;

    try {
      const comments = await API.community.getComments(postId);
      cntEl.textContent = comments.length;

      if (comments.length === 0) {
        listEl.innerHTML = `<p style="font-size:13px;color:var(--color-text-secondary);font-style:italic;">Chưa có bình luận nào. Hãy là người đầu tiên chia sẻ góc nhìn!</p>`;
        return;
      }

      listEl.innerHTML = comments.map(c => {
        const initial = c.userName ? c.userName[0].toUpperCase() : 'U';
        const isAuthor = currentUser && (currentUser.id === c.userId || currentUser.role === 'admin');

        return `
          <div class="comment-item" id="comment-${c.id}">
            <div class="author-avatar" style="width:34px;height:34px;font-size:12px;">${initial}</div>
            <div style="flex:1;">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
                <span style="font-size:13px;font-weight:700;color:var(--color-text-primary);">${c.userName}</span>
                <div style="display:flex;align-items:center;gap:8px;">
                  <span style="font-size:11px;color:var(--color-text-secondary);">${c.createdAt ? new Date(c.createdAt).toLocaleDateString('vi-VN') : ''}</span>
                  ${isAuthor ? `
                    <button onclick="deleteComment(${postId}, ${c.id})" style="background:none;border:none;color:var(--color-error);cursor:pointer;font-size:12px;" title="Xóa bình luận">✕</button>
                  ` : ''}
                </div>
              </div>
              <div style="font-size:13px;line-height:1.6;color:var(--color-text-primary);white-space:pre-line;">${c.content}</div>
            </div>
          </div>
        `;
      }).join('');
    } catch (err) {
      listEl.innerHTML = `<p style="font-size:13px;color:var(--color-error);">Lỗi tải danh sách bình luận</p>`;
    }
  }

  // Submit comment
  const submitCommentBtn = document.getElementById('btn-submit-comment');
  const commentInput = document.getElementById('comment-input-content');

  if (submitCommentBtn && commentInput) {
    submitCommentBtn.addEventListener('click', async () => {
      if (!currentUser) {
        window.toast?.info ? window.toast.info('Vui lòng đăng nhập để bình luận') : alert('Vui lòng đăng nhập');
        return;
      }
      const text = commentInput.value.trim();
      if (!text) {
        window.toast?.error ? window.toast.error('Nội dung bình luận không được để trống') : null;
        return;
      }

      submitCommentBtn.disabled = true;
      try {
        await API.community.addComment(currentReadingPost.id, text);
        commentInput.value = '';
        await loadComments(currentReadingPost.id);
        loadPosts(); // sync count on cards
        window.toast?.success ? window.toast.success('Đã gửi bình luận thành công!') : null;
      } catch (err) {
        window.toast?.error ? window.toast.error(err.message || 'Lỗi gửi bình luận') : null;
      } finally {
        submitCommentBtn.disabled = false;
      }
    });
  }

  window.deleteComment = async function(postId, commentId) {
    if (!confirm('Bạn có chắc chắn muốn xóa phản hồi này?')) return;
    try {
      await API.community.deleteComment(postId, commentId);
      await loadComments(postId);
      loadPosts();
      window.toast?.success ? window.toast.success('Đã xóa bình luận') : null;
    } catch (err) {
      window.toast?.error ? window.toast.error('Không thể xóa bình luận') : null;
    }
  };

  // ── 4. CREATE & EDIT POST ──────────────────────────────────
  const fileInput = document.getElementById('post-file-input');
  const btnTriggerUpload = document.getElementById('btn-trigger-upload');
  const inputImageUrl = document.getElementById('post-input-image');
  const previewContainer = document.getElementById('post-image-preview-container');
  const previewImg = document.getElementById('post-image-preview');
  const btnRemoveImage = document.getElementById('btn-remove-image');
  const badgeImage = document.getElementById('post-image-badge');

  function showImagePreview(src, label = 'Ảnh đã chọn') {
    if (!previewContainer || !previewImg) return;
    previewImg.src = src;
    if (badgeImage) badgeImage.textContent = label;
    previewContainer.style.display = 'block';
  }

  function hideImagePreview() {
    if (!previewContainer || !previewImg) return;
    previewImg.src = '';
    previewContainer.style.display = 'none';
  }

  if (btnTriggerUpload && fileInput) {
    btnTriggerUpload.addEventListener('click', () => {
      fileInput.click();
    });

    fileInput.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;

      if (!file.type.startsWith('image/')) {
        window.toast?.error ? window.toast.error('Vui lòng chọn file hình ảnh hợp lệ (JPG, PNG, WebP...)') : alert('Vui lòng chọn file ảnh');
        return;
      }

      if (file.size > 10 * 1024 * 1024) {
        window.toast?.error ? window.toast.error('Kích thước ảnh tối đa là 10MB') : alert('Ảnh quá 10MB');
        return;
      }

      const reader = new FileReader();
      reader.onload = async (event) => {
        const base64Data = event.target.result;
        showImagePreview(base64Data, 'Đang tải lên...');
        
        try {
          btnTriggerUpload.disabled = true;
          btnTriggerUpload.innerHTML = '⏳ Đang tải lên...';
          
          const res = await API.upload.image(base64Data, file.name);
          if (res && res.url) {
            if (inputImageUrl) inputImageUrl.value = res.url;
            showImagePreview(res.url, 'Đã tải lên từ thiết bị');
            window.toast?.success ? window.toast.success('Đã tải ảnh lên thành công!') : null;
          }
        } catch (uploadErr) {
          console.warn('Server upload failed, using data URL fallback:', uploadErr);
          if (inputImageUrl) inputImageUrl.value = base64Data;
          showImagePreview(base64Data, 'Ảnh từ thiết bị');
        } finally {
          btnTriggerUpload.disabled = false;
          btnTriggerUpload.innerHTML = '📁 Tải ảnh từ thiết bị';
        }
      };
      reader.readAsDataURL(file);
    });
  }

  if (inputImageUrl) {
    inputImageUrl.addEventListener('input', (e) => {
      const val = e.target.value.trim();
      if (val) {
        showImagePreview(val, 'Ảnh từ liên kết');
      } else {
        hideImagePreview();
      }
    });
  }

  if (btnRemoveImage) {
    btnRemoveImage.addEventListener('click', () => {
      if (inputImageUrl) inputImageUrl.value = '';
      if (fileInput) fileInput.value = '';
      hideImagePreview();
    });
  }

  window.openCreatePostModal = function() {
    currentUser = getLoggedInUser();
    if (!currentUser) {
      window.toast?.info ? window.toast.info('Vui lòng đăng nhập để tạo bài viết mới') : alert('Vui lòng đăng nhập');
      setTimeout(() => {
        window.location.href = `/login.html?redirect=${encodeURIComponent(window.location.pathname)}`;
      }, 1000);
      return;
    }
    document.getElementById('modal-create-title').textContent = '✍️ Tạo bài viết mới';
    document.getElementById('edit-post-id').value = '';
    formCreate.reset();
    hideImagePreview();
    createModal.classList.add('open');
  };

  window.closeCreatePostModal = function() {
    if (createModal) createModal.classList.remove('open');
  };

  document.getElementById('btn-open-create-post')?.addEventListener('click', openCreatePostModal);

  window.editPost = function(postId) {
    const post = posts.find(p => p.id === postId) || currentReadingPost;
    if (!post) return;

    document.getElementById('modal-create-title').textContent = '✏️ Chỉnh sửa bài viết';
    document.getElementById('edit-post-id').value = post.id;
    document.getElementById('post-input-title').value = post.title || '';
    document.getElementById('post-input-category').value = post.category || 'general';
    document.getElementById('post-input-destination').value = Array.isArray(post.destinations) ? post.destinations.join(', ') : (post.destinations || '');
    document.getElementById('post-input-image').value = post.coverImage || '';
    document.getElementById('post-input-content').value = post.content || post.description || '';

    if (post.coverImage) {
      showImagePreview(post.coverImage, 'Ảnh bìa hiện tại');
    } else {
      hideImagePreview();
    }

    const radios = document.getElementsByName('post_type');
    radios.forEach(r => {
      if (r.value === post.postType) r.checked = true;
    });

    createModal.classList.add('open');
  };

  window.deletePost = async function(postId) {
    if (!confirm('Bạn có chắc chắn muốn xóa bài viết này khỏi cộng đồng?')) return;
    try {
      await API.community.delete(postId);
      window.toast?.success ? window.toast.success('Đã xóa bài viết thành công') : null;
      if (readModal.classList.contains('open')) closeReaderModal();
      loadPosts();
    } catch (err) {
      window.toast?.error ? window.toast.error(err.message || 'Lỗi khi xóa bài viết') : null;
    }
  };

  if (formCreate) {
    formCreate.addEventListener('submit', async (e) => {
      e.preventDefault();
      const editId = document.getElementById('edit-post-id').value;
      const title = document.getElementById('post-input-title').value.trim();
      const content = document.getElementById('post-input-content').value.trim();
      const category = document.getElementById('post-input-category').value;
      const destination = document.getElementById('post-input-destination').value.trim();
      const coverImage = document.getElementById('post-input-image').value.trim();
      
      const postTypeRadio = document.querySelector('input[name="post_type"]:checked');
      const postType = postTypeRadio ? postTypeRadio.value : 'blog';

      const payload = {
        title,
        content,
        postType,
        category,
        destinations: destination ? [destination] : [],
        coverImage: coverImage || 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80',
        description: content.slice(0, 180) + (content.length > 180 ? '...' : '')
      };

      const submitBtn = document.getElementById('btn-submit-post');
      submitBtn.disabled = true;
      submitBtn.textContent = 'Đang lưu...';

      try {
        if (editId) {
          await API.community.update(editId, payload);
          window.toast?.success ? window.toast.success('Đã cập nhật bài viết thành công!') : null;
        } else {
          await API.community.create(payload);
          window.toast?.success ? window.toast.success('Đã đăng bài viết thành công!') : null;
        }
        closeCreatePostModal();
        loadPosts();
      } catch (err) {
        window.toast?.error ? window.toast.error(err.message || 'Lỗi lưu bài viết') : null;
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Đăng bài viết';
      }
    });
  }

  // ── 5. LIKE & CLONE & REPORT ───────────────────────────────
  window.toggleLikePost = async function(postId, btnEl) {
    currentUser = getLoggedInUser();
    if (!currentUser) {
      window.toast?.info ? window.toast.info('Vui lòng đăng nhập để thích bài viết') : alert('Vui lòng đăng nhập');
      return;
    }
    try {
      const res = await API.community.like(postId);
      const cntSpan = btnEl.querySelector('.like-cnt');
      if (cntSpan) cntSpan.textContent = res.likes;
      if (res.liked) btnEl.classList.add('active-like');
      else btnEl.classList.remove('active-like');
    } catch (err) {
      console.error(err);
    }
  };

  window.cloneTrip = async function(postId) {
    currentUser = getLoggedInUser();
    if (!currentUser) {
      window.toast?.info ? window.toast.info('Vui lòng đăng nhập để sao chép lịch trình') : alert('Vui lòng đăng nhập');
      setTimeout(() => {
        window.location.href = `/login.html?redirect=${encodeURIComponent(window.location.pathname)}`;
      }, 1000);
      return;
    }
    try {
      const res = await API.community.clone(postId);
      window.toast?.success ? window.toast.success('Đã sao chép lịch trình vào danh sách Chuyến đi của bạn!') : alert('Đã sao chép thành công!');
      setTimeout(() => {
        window.location.href = '/my-trips.html';
      }, 1000);
    } catch (err) {
      window.toast?.error ? window.toast.error(err.message || 'Không thể sao chép lịch trình') : null;
    }
  };

  // Report Modal
  window.openReportModal = function(postId) {
    currentUser = getLoggedInUser();
    if (!currentUser) {
      window.toast?.info ? window.toast.info('Vui lòng đăng nhập để gửi báo cáo vi phạm') : alert('Vui lòng đăng nhập');
      return;
    }
    document.getElementById('report-target-id').value = postId;
    reportModal.classList.add('open');
  };

  window.closeReportModal = function() {
    if (reportModal) reportModal.classList.remove('open');
  };

  if (formReport) {
    formReport.addEventListener('submit', async (e) => {
      e.preventDefault();
      const targetId = document.getElementById('report-target-id').value;
      const reasonRadio = document.querySelector('input[name="report_reason"]:checked');
      const note = document.getElementById('report-note').value.trim();
      const fullReason = reasonRadio ? (reasonRadio.value + (note ? `: ${note}` : '')) : 'Khác';

      try {
        await API.community.report(targetId, fullReason);
        window.toast?.success ? window.toast.success('Cảm ơn bạn! Ban quản trị sẽ kiểm duyệt bài viết này sớm nhất.') : alert('Đã gửi báo cáo!');
        closeReportModal();
      } catch (err) {
        window.toast?.error ? window.toast.error(err.message || 'Lỗi gửi báo cáo vi phạm') : null;
      }
    });
  }

  // Initial load
  loadPosts();
});
