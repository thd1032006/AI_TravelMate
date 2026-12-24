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
  const pageSize = 12;
  let visiblePosts = pageSize;
  const more = document.getElementById('community-more');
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
  let feedVersion=0;
  async function loadPosts() {
    const version=++feedVersion;
    more.hidden = true;
    for (const tab of tabButtons) tab.setAttribute('aria-pressed', String(tab.dataset.tab === currentTab));
    document.getElementById('active-topic').textContent = currentCategory === 'all' ? '' : getCategoryLabel(currentCategory);
    document.getElementById('community-popular').hidden = true;
    document.getElementById('community-authors').hidden = true;
    if (!postsGrid) return;
    postsGrid.innerHTML = `
      <div style="grid-column:1/-1;text-align:center;padding:48px 0;">
        <div style="font-size:28px;margin-bottom:8px;color:var(--color-primary);"><i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i></div>
        <div style="color:var(--color-text-secondary);font-size:14px;">Đang tải bài viết cộng đồng Travel Trip...</div>
      </div>
    `;
    if (emptyBox) emptyBox.style.display = 'none';

    try {
      const filters = {};
      if (['mine','saved'].includes(currentTab)) filters[currentTab] = '1';
      else if (currentTab !== 'all') filters.post_type = currentTab;
      if (currentCategory !== 'all') filters.category = currentCategory;
      if (currentSearch.trim()) filters.search = currentSearch.trim();
      if (currentSort) filters.sort = currentSort;

      const res = await API.community.list(filters);
      if (version!==feedVersion) return;
      posts = Array.isArray(res) ? res : (res?.data || []);
      renderPosts();
      renderSuggestions();
    } catch (err) {
      if (version!==feedVersion) return;
      console.error('Error loading community posts:', err);
      postsGrid.innerHTML = `
        <div style="grid-column:1/-1;text-align:center;padding:40px;color:var(--color-error);">
          Không thể tải dữ liệu cộng đồng. <button class="btn btn-secondary btn-sm">Thử lại</button>
        </div>
      `;
      postsGrid.querySelector('button').onclick=loadPosts;
    }
  }

  function getCategoryLabel(cat) {
    const map = {
      all: 'Tất cả chủ đề',
      SEA: 'Biển & Hải đảo',
      MOU: 'Núi & Cao nguyên',
      ECO: 'Khám phá & Sinh thái',
      HER: 'Di sản & Văn hóa',
      RIV: 'Sông nước & Miệt vườn',
      URB: 'Đô thị & Giải trí',
      SPI: 'Tâm linh & Tín ngưỡng',
      CRA: 'Làng nghề & Trải nghiệm',
      MAP: 'Bản đồ điểm đến',
      general: 'Tổng hợp / Đa dạng',
      // Tương thích bài viết cũ
      beach: 'Biển & Hải đảo',
      mountain: 'Núi & Cao nguyên',
      culture: 'Di sản & Văn hóa',
      food: 'Đô thị & Ẩm thực',
      tips: 'Kinh nghiệm & Mẹo'
    };
    return map[cat] || cat || 'Tổng hợp';
  }

  function getPostTypeBadge(post) {
    const type = post.postType;
    if (post.rating && type !== 'trip') return { icon: '<i class="fa-solid fa-star" aria-hidden="true"></i>', label: 'Đánh giá trải nghiệm', class: 'badge-review' };
    if (type === 'qa') return { icon: '<i class="fa-regular fa-comments" aria-hidden="true"></i>', label: 'Hỏi đáp (Q&A)', class: 'badge-qa' };
    if (type === 'trip') return { icon: '<i class="fa-regular fa-map" aria-hidden="true"></i>', label: TravelPostReader.tripLabel(post), class: 'badge-trip' };
    return { icon: '<i class="fa-solid fa-book-open" aria-hidden="true"></i>', label: 'Cẩm nang trải nghiệm', class: 'badge-blog' };
  }

  function normalizeTopicCode(code) {
    if (window.TOURISM_TYPES_CONFIG?.normalizeCode) {
      return window.TOURISM_TYPES_CONFIG.normalizeCode(code);
    }
    return String(code || '').trim().toUpperCase();
  }

  function getPostTopicsList(post) {
    if (!post || post.category === 'MAP' || (Array.isArray(post.tags) && post.tags.includes('travel_map_share'))) {
      return [];
    }
    const raw = Array.isArray(post.tourismTypes) && post.tourismTypes.length
      ? post.tourismTypes
      : (post.category ? [post.category] : []);
    const seen = new Set();
    return raw.map(normalizeTopicCode).filter(c => {
      if (!c || c === 'MAP' || c === 'GENERAL' || seen.has(c)) return false;
      seen.add(c);
      return true;
    });
  }

  function renderTopicTagsHtml(codes) {
    return (codes || []).map(code => {
      const iconCls = window.TOURISM_TYPES_CONFIG?.getIconClass?.(code) || 'fa-solid fa-tag';
      const label = getCategoryLabel(code);
      return `<span class="post-topic-tag"><i class="${escapeText(iconCls)}" aria-hidden="true"></i> ${escapeText(label)}</span>`;
    }).join('');
  }

  function displayAuthor(userId, rawName) {
    if (window.TravelPostReader?.displayAuthorName) {
      return window.TravelPostReader.displayAuthorName(userId, rawName);
    }
    const me = getLoggedInUser();
    if (me && userId != null && Number(me.id) === Number(userId)) return 'Tôi';
    return rawName || 'Thành viên';
  }

  function escapeText(value) {
    return String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }
  function renderSuggestions() {
    const trending = document.getElementById('community-popular');
    const authorBox = document.getElementById('community-authors');
    const popular = posts.filter(p => p.commentsCount > 0)
      .sort((a,b) => b.commentsCount - a.commentsCount).slice(0, 3);
    trending.hidden = !popular.length;
    trending.querySelector('div').innerHTML = popular.map(p => `
      <button type="button" onclick="openReaderModal(${p.id})">
        ${p.coverImage ? `<img ${ReviewMedia.attrs(p)} alt="" width="88" height="60" loading="lazy" src="${escapeText(p.coverImage)}" onerror="this.remove()">` : ''}
        <span><strong>${escapeText(p.title)}</strong><small>${Number(p.commentsCount)} bình luận</small></span>
      </button>`).join('');
    const authors = new Map();
    for (const p of [...posts].sort((a,b) => b.id - a.id)) {
      if (p.userId && p.userId !== currentUser?.id && !authors.has(p.userId)) authors.set(p.userId, p);
      if (authors.size === 4) break;
    }
    authorBox.hidden = !authors.size;
    authorBox.querySelector('div').innerHTML = [...authors.values()]
      .map(p => TravelPostReader.authorLink(p.userId, p.userName, p.userAvatar, 40)).join('');
  }

  function restartFeed() {
    visiblePosts = pageSize;
    const url = new URL(location.href);
    for (const [key, value] of Object.entries({tab:currentTab, sort:currentSort, category:currentCategory, q:currentSearch})) {
      if (value && (key === 'q' || (value !== 'all' && value !== 'newest'))) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    url.searchParams.delete('post');
    history.replaceState(null, '', url);
    loadPosts();
  }

  more.addEventListener('click', () => {
    const next = visiblePosts;
    visiblePosts += pageSize;
    renderPosts();
    postsGrid.children[next]?.querySelector('.post-card-title button')?.focus({preventScroll:true});
  });

  postsGrid.addEventListener('click', async event => {
    const control = event.target.closest('[data-share],[data-save]');
    if (!control || control.disabled) return;
    const post = posts.find(p => p.id === Number(control.dataset.share || control.dataset.save));
    if (!post) return;
    control.disabled = true;
    try {
      if (control.dataset.share) {
        const url = new URL('/community.html?post=' + post.id, location.origin).href;
        if (navigator.share) await navigator.share({title:post.title, url});
        else if (navigator.clipboard) {
          await navigator.clipboard.writeText(url);
          window.toast?.success('Đã sao chép liên kết bài viết.');
        } else window.prompt('Sao chép liên kết để chia sẻ', url);
      } else {
        const res = await API.community.save(post.id);
        post.saved = res.saved;
        control.title = post.saved ? 'Bỏ lưu' : 'Lưu bài viết';
        control.setAttribute('aria-pressed', String(post.saved));
        control.querySelector('i').className = (post.saved ? 'fa-solid' : 'fa-regular') + ' fa-bookmark';
        window.toast?.success(post.saved ? 'Đã lưu bài viết.' : 'Đã bỏ lưu bài viết.');
        if (!post.saved && currentTab === 'saved') loadPosts();
      }
    } catch(error) {
      if (error.name !== 'AbortError') window.toast?.error(error.message || 'Không thể thực hiện thao tác này.');
    } finally { control.disabled = false; }
  });

  function renderPosts() {
    if (!postsGrid) return;

    if (!posts || posts.length === 0) {
      postsGrid.innerHTML = '';
      if (emptyBox) emptyBox.style.display = 'block';
      return;
    }

    if (emptyBox) emptyBox.style.display = 'none';

    more.hidden = posts.length <= visiblePosts;
    postsGrid.innerHTML = posts.slice(0,visiblePosts).map(post => {
      const typeInfo = getPostTypeBadge(post);
      const isAuthor = Boolean(currentUser && Number(currentUser.id) === Number(post.userId));
      const canModerate = Boolean(currentUser && currentUser.role === 'admin' && currentUser.authPortal === 'admin' && (!Array.isArray(currentUser.permissions) || currentUser.permissions.includes('community.moderate')));
      const canDelete = isAuthor || canModerate;
      const cover = post.coverImage;
      const shownAuthor = displayAuthor(post.userId, post.userName);
      const imgCount = ReviewMedia.gallery(post).length;
      const locParts = [post.placeName, ...(Array.isArray(post.destinations) ? post.destinations : [])]
        .map(s => String(s || '').trim())
        .filter((s, idx, arr) => s && arr.findIndex(x => x.toLowerCase() === s.toLowerCase()) === idx);
      const locText = [...locParts,ReviewMedia.month(post)].filter(Boolean).join(' · ');
      const isMapSharePost = post.category === 'MAP' || (Array.isArray(post.tags) && post.tags.includes('travel_map_share'));
      const topicCodes = getPostTopicsList(post);
      const metaSubText = isMapSharePost ? 'Bản đồ điểm đến'
        : (locText || (topicCodes.length ? '' : getCategoryLabel(post.category)));
      const ratingNum = Number(post.rating);
      const hasRating = Number.isFinite(ratingNum) && ratingNum >= 1 && ratingNum <= 5;
      const ratingPillHtml = hasRating
        ? (window.TravelPostReader?.formatRatingPillHtml
          ? window.TravelPostReader.formatRatingPillHtml(ratingNum)
          : `<span class="tt-rating-pill">${ratingNum.toFixed(1)}/5 ★</span>`)
        : '';
      const showMetaPillsRow = hasRating || topicCodes.length > 0;

      return `
        <article class="post-card" data-id="${post.id}">
          <div class="post-card-body">
            <div class="post-author-row">
              ${TravelPostReader.avatarMarkup(post.userAvatar, post.userName, 44)}
              <div style="flex:1;overflow:hidden;">
                <a class="post-author-name" href="/traveler.html?id=${Number(post.userId)}">${escapeText(shownAuthor)}</a>
                <div style="font-size:11px;color:var(--color-text-secondary);">${post.createdAt ? new Date(post.createdAt).toLocaleDateString('vi-VN') : 'Gần đây'}${metaSubText ? ' • ' + escapeText(metaSubText) : ''}</div>
              </div>
              ${(isAuthor || canDelete) ? `
                <div style="display:flex;gap:4px;">
                  ${isAuthor ? `<button onclick="editPost(${post.id})" style="background:none;border:none;cursor:pointer;font-size:14px;color:var(--color-text-secondary);" title="Sửa bài" aria-label="Sửa bài"><i class="fa-regular fa-pen-to-square" aria-hidden="true"></i></button>` : ''}
                  ${canDelete ? `<button onclick="deletePost(${post.id})" style="background:none;border:none;cursor:pointer;font-size:14px;color:var(--color-error);" title="Xóa bài" aria-label="Xóa bài"><i class="fa-regular fa-trash-can" aria-hidden="true"></i></button>` : ''}
                </div>
              ` : ''}
            </div>

            <h2 class="post-card-title"><button type="button" onclick="openReaderModal(${post.id})">${escapeText(post.title)}</button></h2>
            <p class="post-card-desc">${escapeText(post.description || post.content)}</p>
            ${showMetaPillsRow ? `<div class="post-topics-row">${ratingPillHtml}${renderTopicTagsHtml(topicCodes)}</div>` : ''}
            ${cover ? `<button type="button" class="post-card-img-wrap" onclick="openReaderModal(${post.id})" aria-label="Xem ảnh bài viết">
              <img ${ReviewMedia.attrs(post)} class="post-card-img" src="${escapeText(cover)}" alt="${escapeText(post.title)}" width="1000" height="500" loading="lazy" onerror="this.parentElement.remove()">
              ${imgCount > 1 ? `<span class="post-photo-count"><i class="fa-regular fa-images" aria-hidden="true"></i> ${imgCount}</span>` : ''}
            </button>` : ''}
            <div class="post-card-footer">
              <div class="post-tools">
                <button aria-label="Yêu thích" aria-pressed="${!!post.liked}" class="post-action-btn${post.liked ? ' active-like' : ''}" onclick="toggleLikePost(${post.id}, this)">
                  <i class="${post.liked ? 'fa-solid' : 'fa-regular'} fa-heart" aria-hidden="true"></i> <span class="like-cnt">${post.likes || 0}</span>
                </button>
                <button class="post-action-btn" aria-label="Bình luận" onclick="openReaderModal(${post.id})">
                  <i class="fa-regular fa-comment" aria-hidden="true"></i> <span>${post.commentsCount || 0}</span>
                </button>
                <button class="post-action-btn" aria-label="Chia sẻ bài viết" title="Chia sẻ bài viết" data-share="${post.id}"><i class="fa-solid fa-share-nodes" aria-hidden="true"></i></button>
              </div>
              <div class="post-tools">
                <span class="post-kind">${typeInfo.icon} ${typeInfo.label}</span>
                <button class="post-action-btn" title="${post.saved ? 'Bỏ lưu' : 'Lưu bài viết'}" aria-label="Lưu bài viết" aria-pressed="${!!post.saved}" data-save="${post.id}">
                  <i class="${post.saved ? 'fa-solid' : 'fa-regular'} fa-bookmark" aria-hidden="true"></i>
                </button>
                ${post.postType === 'trip' && post.canClone ? `
                  <button class="btn btn-secondary btn-sm" onclick="cloneTrip(${post.id})" style="border-radius:10px;font-size:11px;padding:4px 10px;">
                    <i class="fa-regular fa-copy" aria-hidden="true"></i> Sao chép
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
      restartFeed();
    });
  });

  chipButtons.forEach(chip => {
    chip.addEventListener('click', () => {
      chipButtons.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      currentCategory = chip.getAttribute('data-category');
      restartFeed();
    });
  });

  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      currentSort = e.target.value;
      restartFeed();
    });
  }

  let searchTimeout = null;
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      clearTimeout(searchTimeout);
      searchTimeout = setTimeout(() => {
        currentSearch = e.target.value;
        restartFeed();
      }, 350);
    });
  }

  // ── 3. READER MODAL (FULL POST & COMMENTS) ────────────────
  window.openReaderModal = async function(postId) {
    try {
      currentUser = getLoggedInUser();
      const res = await API.community.get(postId);
      currentReadingPost = res?.data || res;
      if (!currentReadingPost) return;

      const typeInfo = getPostTypeBadge(currentReadingPost);
      const shownAuthor = displayAuthor(currentReadingPost.userId, currentReadingPost.userName);
      const isAuthor = Boolean(currentUser && Number(currentUser.id) === Number(currentReadingPost.userId));
      const canModerate = Boolean(currentUser && currentUser.role === 'admin' && currentUser.authPortal === 'admin' && (!Array.isArray(currentUser.permissions) || currentUser.permissions.includes('community.moderate')));
      const isOwner = isAuthor || canModerate;

      document.getElementById('reader-post-type-badge').innerHTML = `${typeInfo.icon} ${typeInfo.label}`;
      document.getElementById('reader-post-type-badge').className = `badge ${typeInfo.class}`;
      const locInfo = [currentReadingPost.placeName, ...(Array.isArray(currentReadingPost.destinations) ? currentReadingPost.destinations : [])]
        .map(s => String(s || '').trim())
        .filter((s, idx, arr) => s && arr.findIndex(x => x.toLowerCase() === s.toLowerCase()) === idx);
      const isReaderMapShare = currentReadingPost.category === 'MAP' || (Array.isArray(currentReadingPost.tags) && currentReadingPost.tags.includes('travel_map_share'));
      const readerCatBadge = document.getElementById('reader-post-category-badge');
      if (readerCatBadge) {
        if (!locInfo.length && (isReaderMapShare || getPostTopicsList(currentReadingPost).length)) {
          readerCatBadge.style.display = 'none';
          readerCatBadge.textContent = '';
        } else {
          readerCatBadge.style.display = '';
          readerCatBadge.textContent = locInfo.length
            ? locInfo.join(' • ')
            : getCategoryLabel(currentReadingPost.category);
        }
      }
      const ratingBadgeEl = document.getElementById('reader-post-rating-badge');
      if (ratingBadgeEl) {
        const rNum = Number(currentReadingPost.rating);
        const rHtml = (Number.isFinite(rNum) && rNum >= 1 && rNum <= 5 && window.TravelPostReader?.formatRatingPillHtml)
          ? window.TravelPostReader.formatRatingPillHtml(rNum)
          : '';
        const tHtml = renderTopicTagsHtml(getPostTopicsList(currentReadingPost));
        ratingBadgeEl.innerHTML = [rHtml, tHtml, escapeText(ReviewMedia.month(currentReadingPost))].filter(Boolean).join(' ');
      }

      document.getElementById('reader-author-avatar').innerHTML = TravelPostReader.avatarMarkup(currentReadingPost.userAvatar, currentReadingPost.userName, 44);
      document.getElementById('reader-current-user-avatar').innerHTML = TravelPostReader.avatarMarkup(currentUser?.avatar, currentUser?.name, 36);
      document.getElementById('reader-author-name').href = '/traveler.html?id=' + Number(currentReadingPost.userId);
      document.getElementById('reader-author-name').textContent = shownAuthor;
      document.getElementById('reader-post-date').textContent = currentReadingPost.createdAt ? new Date(currentReadingPost.createdAt).toLocaleString('vi-VN') : 'Vừa xong';

      document.getElementById('reader-post-title').textContent = currentReadingPost.title;
      const contentEl = document.getElementById('reader-post-content');
      contentEl.textContent = currentReadingPost.content || currentReadingPost.description || '';

      let mapShareCta = document.getElementById('reader-map-share-cta');
      if (!mapShareCta && contentEl?.parentNode) {
        mapShareCta = document.createElement('div');
        mapShareCta.id = 'reader-map-share-cta';
        mapShareCta.style.display = 'none';
        contentEl.parentNode.insertBefore(mapShareCta, contentEl.nextSibling);
      }
      const mapTokenTag = (Array.isArray(currentReadingPost.tags) ? currentReadingPost.tags : [])
        .map(t => /^map_share:([a-zA-Z0-9_-]+)$/.exec(String(t)))
        .find(Boolean);
      if (mapShareCta) {
        if (mapTokenTag) {
          mapShareCta.style.cssText = 'display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;padding:14px 18px;margin:-12px 0 24px;border-radius:14px;border:1px solid var(--color-border);background:var(--color-surface-2);';
          mapShareCta.innerHTML = `
            <span style="font-size:13.5px;color:var(--color-text-secondary);display:flex;align-items:center;gap:8px;">
              <i class="fa-regular fa-map" style="color:var(--color-primary);" aria-hidden="true"></i>
              <strong>Bản đồ điểm đánh dấu công khai của tác giả</strong>
            </span>
            <a href="/my-travel-map.html?share=${encodeURIComponent(mapTokenTag[1])}" class="btn btn-primary btn-sm" style="border-radius:10px;text-decoration:none;">
              <i class="fa-solid fa-up-right-from-square" aria-hidden="true"></i> Xem bản đồ
            </a>
          `;
        } else {
          mapShareCta.style.display = 'none';
          mapShareCta.innerHTML = '';
        }
      }

      const imgBox = document.getElementById('reader-cover-box');
      const imgs = ReviewMedia.gallery(currentReadingPost);
      if (window.TravelPostReader?.renderHorizontalGallery) {
        window.TravelPostReader.renderHorizontalGallery(imgBox, imgs, currentReadingPost.title,currentReadingPost);
      } else {
        const imgEl = document.getElementById('reader-post-img');
        if (imgEl && imgs[0]) { imgEl.src = imgs[0]; imgBox.style.display = 'block'; }
        else { imgBox.style.display = 'none'; }
      }

      document.getElementById('reader-likes-count').textContent = currentReadingPost.likes || 0;
      document.getElementById('reader-like-icon').innerHTML = currentReadingPost.liked
        ? '<i class="fa-solid fa-heart" style="color:var(--color-error,#ef4444);" aria-hidden="true"></i>'
        : '<i class="fa-regular fa-heart" aria-hidden="true"></i>';

      // Clone trip button
      const cloneBtn = document.getElementById('reader-btn-clone');
      if (currentReadingPost.postType === 'trip' && currentReadingPost.canClone) {
        cloneBtn.style.display = 'inline-flex';
        cloneBtn.onclick = () => cloneTrip(currentReadingPost.id);
      } else {
        cloneBtn.style.display = 'none';
      }

      // Author actions (chỉ tác giả mới được sửa bài; admin kiểm duyệt chỉ được xóa bài)
      const authorActions = document.getElementById('reader-author-actions');
      if (isAuthor || canModerate) {
        authorActions.innerHTML = `
          ${isAuthor ? `<button onclick="closeReaderModal(); editPost(${currentReadingPost.id})" class="btn btn-secondary btn-sm" style="border-radius:10px;font-size:12px;"><i class="fa-regular fa-pen-to-square" aria-hidden="true"></i> Sửa bài</button>` : ''}
          <button onclick="deletePost(${currentReadingPost.id})" class="btn btn-ghost btn-sm" style="color:var(--color-error);border-radius:10px;font-size:12px;"><i class="fa-regular fa-trash-can" aria-hidden="true"></i> Xóa</button>
        `;
      } else {
        authorActions.innerHTML = '';
      }

      // Report button: NEVER show for the post author (cannot self-report)
      const reportBtn = document.getElementById('reader-btn-report');
      if (reportBtn) {
        if (isAuthor) {
          reportBtn.hidden = true;
          reportBtn.style.display = 'none';
          reportBtn.onclick = null;
        } else {
          reportBtn.hidden = false;
          reportBtn.style.display = '';
          reportBtn.onclick = () => {
            openReportModal(currentReadingPost.id);
          };
        }
      }

      // Like button inside reader
      document.getElementById('reader-btn-like').onclick = async () => {
        if (!currentUser) {
          window.appAlert?.('Vui lòng đăng nhập để thích bài viết', 'info');
          return;
        }
        try {
          const likeRes = await API.community.like(currentReadingPost.id);
          document.getElementById('reader-likes-count').textContent = likeRes.likes;
          document.getElementById('reader-like-icon').innerHTML = likeRes.liked
            ? '<i class="fa-solid fa-heart" style="color:var(--color-error,#ef4444);" aria-hidden="true"></i>'
            : '<i class="fa-regular fa-heart" aria-hidden="true"></i>';
          loadPosts(); // sync list
        } catch (err) {
          console.error(err);
        }
      };

      await showModeration(currentReadingPost.id);
      // Load comments
      await loadComments(currentReadingPost.id);

      // Open reader modal
      readModal.classList.add('open');
      if (/^#comment-\d+$/.test(location.hash)) document.getElementById(location.hash.slice(1))?.scrollIntoView({block:'center'});
    } catch (err) {
      const notice=document.getElementById('community-reader-status'); notice.hidden=false; notice.textContent=err.message;
      notice.append(button('Thử lại',()=>openReaderModal(postId)));
      if (currentUser?.role==='admin' && new URLSearchParams(location.search).has('report')) {
        const back=document.createElement('a'); back.href='/admin-dashboard.html#reports'; back.textContent=' Xem lịch sử xử lý'; notice.append(back);
      }
    }
  };

  window.closeReaderModal = function() {
    if (readModal) readModal.classList.remove('open');
    currentReadingPost = null;
  };

  function button(label, click, className = 'btn btn-secondary btn-sm') {
    const b = document.createElement('button');
    b.type='button'; b.className=className; b.textContent=label; b.onclick=click;
    return b;
  }
  function commentActionButton(iconClass, text, click, extraClass = '') {
    const b = document.createElement('button');
    b.type='button';
    b.className=extraClass ? `comment-action-btn ${extraClass}` : 'comment-action-btn';
    const icon=document.createElement('i');
    icon.className=iconClass;
    icon.setAttribute('aria-hidden','true');
    const span=document.createElement('span');
    span.textContent=text;
    b.append(icon,span);
    b.onclick=click;
    return b;
  }
  function requireMember() {
    if (getLoggedInUser()) return true;
    window.toast?.info('Vui lòng đăng nhập để tương tác'); return false;
  }
  function commentNode(c,postId) {
    const activeUser=getLoggedInUser();
    currentUser=activeUser;
    const isCommentAuthor=Boolean(activeUser && Number(activeUser.id)===Number(c.userId));
    const isPostAuthor=Boolean(activeUser && currentReadingPost && Number(activeUser.id)===Number(currentReadingPost.userId));

    const node=document.createElement('article');
    node.id='comment-'+c.id;
    node.className=c.isHidden ? 'discussion-comment is-hidden' : 'discussion-comment';
    const header=document.createElement('div');
    header.className='discussion-comment-header';
    const name=document.createElement('strong'), body=document.createElement('p'), time=document.createElement('small');
    name.innerHTML=TravelPostReader.authorLink(c.userId, c.userName, c.userAvatar, 30); body.textContent=c.content; time.textContent=new Date(c.createdAt).toLocaleString('vi-VN');
    header.append(name,time);
    if (c.isHidden) {
      const hiddenBadge=document.createElement('span');
      hiddenBadge.className='comment-hidden-badge';
      hiddenBadge.textContent='Đã ẩn khỏi người xem';
      header.append(hiddenBadge);
    }
    const controls=document.createElement('div'); controls.className='discussion-actions';
    const editor=document.createElement('div'), children=document.createElement('div');
    children.className='comment-children';
    if (!c.isHidden) {
      const reply=commentActionButton('fa-regular fa-comment','Trả lời',() => {
        if (!requireMember()) return;
        if (editor.firstChild) return editor.querySelector('textarea').focus();
        const form=document.createElement('form'),label=document.createElement('label'),input=document.createElement('textarea');
        label.textContent='Trả lời '+c.userName; input.className='form-input'; input.required=true; input.maxLength=6000;
        label.append(input); const submit=button('Gửi',null,'btn btn-primary btn-sm'); submit.type='submit';
        const cancel=button('Huỷ',()=>editor.replaceChildren(),'btn btn-secondary btn-sm');
        let key=crypto.randomUUID();
        input.oninput=()=>{key=crypto.randomUUID();};
        form.append(label,submit,cancel); editor.append(form); input.focus();
        form.onsubmit=async e=>{
          e.preventDefault(); if (submit.disabled || !input.value.trim()) return;
          submit.disabled=cancel.disabled=input.disabled=true;
          try {
            await API.community.addComment(postId,input.value.trim(),c.id,key);
            await loadComments(postId); loadPosts();
          } catch(err) { window.toast?.error(err.message); }
          finally { submit.disabled=cancel.disabled=input.disabled=false; }
        };
      });
      controls.append(reply);

      const isLoved=c.myReaction==='love';
      const loveCount=c.reactions?.love || 0;
      const loveBtn=commentActionButton(
        isLoved ? 'fa-solid fa-heart' : 'fa-regular fa-heart',
        `Yêu thích ${loveCount}`,
        async () => {
          if (!requireMember()) return;
          const buttons=controls.querySelectorAll('button');
          buttons.forEach(el=>el.disabled=true);
          try {
            await API.request('/community/' + postId + '/comments/' + c.id + '/reaction', {
              method: 'PUT',
              body: JSON.stringify({ kind: isLoved ? null : 'love' })
            });
            await loadComments(postId);
          } catch (err) { window.toast?.error(err.message); }
          finally { buttons.forEach(el=>el.disabled=false); }
        },
        'comment-action-btn--love'
      );
      loveBtn.setAttribute('aria-pressed', String(isLoved));
      controls.append(loveBtn);
    }
    if (isPostAuthor && !isCommentAuthor) {
      controls.append(commentActionButton(
        c.isHidden ? 'fa-regular fa-eye' : 'fa-regular fa-eye-slash',
        c.isHidden ? 'Hiện bình luận' : 'Ẩn bình luận',
        ()=>toggleHideComment(postId,c.id,!c.isHidden),
        'comment-action-btn--hide'
      ));
    }
    if (isCommentAuthor) {
      controls.append(commentActionButton(
        'fa-regular fa-trash-can',
        'Xoá bình luận',
        ()=>deleteComment(postId,c.id),
        'comment-action-btn--danger'
      ));
    }
    node.append(header,body,controls,editor,children);
    return { node,children };
  }
  let commentLoad=0;
  async function loadComments(postId) {
    const list=document.getElementById('reader-comments-list'), generation=++commentLoad;
    try {
      const comments=await API.community.getComments(postId);
      if (generation!==commentLoad || currentReadingPost?.id!==postId) return;
      document.getElementById('reader-comments-count').textContent=comments.filter(c=>!c.isHidden).length;
      list.textContent=comments.length?'':'Chưa có bình luận nào.';
      const branches=new Map();
      for (const c of comments) {
        const branch=commentNode(c,postId);
        (branches.get(c.parentId)?.children || list).append(branch.node);
        branches.set(c.id,branch);
      }
    } catch(err) {
      if (generation!==commentLoad) return;
      list.textContent='Không tải được bình luận. '; list.append(button('Thử lại',()=>loadComments(postId)));
    }
  }

  async function showModeration(postId) {
    const panel=document.getElementById('reader-moderation');
    panel.replaceChildren(); panel.hidden=true;
    const id=Number(new URLSearchParams(location.search).get('report'));
    if (!id || currentUser?.role!=='admin') return;
    const {data:r}=await API.request('/admin/reports/'+id);
    if (r.item_id!==postId || currentReadingPost?.id!==postId) return;
    panel.hidden=false;
    const text=document.createElement('p');
    text.textContent='Báo cáo #'+id+' · '+r.reason+(r.description?' · '+r.description:''); panel.append(text);
    if (r.status!=='pending') { panel.append('Đã xử lý · '+(r.handling_reason || 'Xem lịch sử quản trị')); return; }
    const reason=document.createElement('textarea');
    reason.className='form-input'; reason.placeholder='Lý do xoá bài viết'; reason.setAttribute('aria-label',reason.placeholder);
    const status=document.createElement('p'); status.setAttribute('role','status');
    const handle=async action=>{
      if (action==='delete' && !reason.value.trim()) { status.textContent='Vui lòng nhập lý do xoá bài.'; reason.focus(); return; }
      if (action==='delete' && !(await window.appConfirm('Xác nhận xoá bài viết và thông báo kết quả?', { title: 'Xóa bài viết', confirmText: 'Xóa bài viết', danger: true }))) return;
      const buttons=panel.querySelectorAll('button'); buttons.forEach(b=>b.disabled=true);
      try { await API.admin.resolveReport(id,action,reason.value.trim()); location.assign('/admin-dashboard.html#reports'); }
      catch(err) { status.textContent=err.message; buttons.forEach(b=>b.disabled=false); }
    };
    panel.append(reason,button('Xoá bài viết',()=>handle('delete')),button('Duyệt bài viết – Không phát hiện vi phạm',()=>handle('dismiss')),status);
  }
  // Submit comment
  const submitCommentBtn = document.getElementById('btn-submit-comment');
  const commentInput = document.getElementById('comment-input-content');

  let commentKey=crypto.randomUUID();
  if (submitCommentBtn && commentInput) {
    commentInput.oninput=()=>{commentKey=crypto.randomUUID();};
    submitCommentBtn.addEventListener('click', async () => {
      if (!currentUser) {
        window.appAlert?.('Vui lòng đăng nhập để bình luận', 'info');
        return;
      }
      const text = commentInput.value.trim();
      if (!text) {
        window.toast?.error ? window.toast.error('Nội dung bình luận không được để trống') : null;
        return;
      }

      submitCommentBtn.disabled = true;
      try {
        await API.community.addComment(currentReadingPost.id, text, null, commentKey);
        commentKey=crypto.randomUUID();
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

  window.toggleHideComment = async function(postId, commentId, hidden = true) {
    try {
      const res = await API.community.hideComment(postId, commentId, hidden);
      await loadComments(postId);
      loadPosts();
      window.toast?.success ? window.toast.success(res?.message || (hidden ? 'Đã ẩn bình luận' : 'Đã hiện lại bình luận')) : null;
    } catch (err) {
      window.toast?.error ? window.toast.error(err.message || 'Không thể cập nhật trạng thái bình luận') : null;
    }
  };

  window.deleteComment = async function(postId, commentId) {
    if (!(await window.appConfirm('Bạn có chắc chắn muốn xóa phản hồi này?', { title: 'Xóa bình luận', confirmText: 'Xóa', danger: true }))) return;
    try {
      await API.community.deleteComment(postId, commentId);
      await loadComments(postId);
      loadPosts();
      window.toast?.success ? window.toast.success('Đã xóa bình luận') : null;
    } catch (err) {
      window.toast?.error ? window.toast.error(err.message || 'Không thể xóa bình luận') : null;
    }
  };

  // ── 4. CREATE & EDIT POST ──────────────────────────────────
  const fileInput = document.getElementById('post-file-input');
  const btnTriggerUpload = document.getElementById('btn-trigger-upload');
  const inputImageUrl = document.getElementById('post-input-image');
  const previewContainer = document.getElementById('post-image-preview-container');
  const previewStrip = document.getElementById('post-image-preview-strip');
  const previewImg = document.getElementById('post-image-preview');
  const btnRemoveImage = document.getElementById('btn-remove-image');
  const badgeImage = document.getElementById('post-image-badge');
  let uploadedPostImages = [];
  let reviewRequestId;

  function renderPostImagePreviews(label = '') {
    if (!previewContainer) return;
    if (inputImageUrl) inputImageUrl.value = uploadedPostImages[0] || '';
    if (!uploadedPostImages.length) {
      previewContainer.style.display = 'none';
      if (previewStrip) previewStrip.innerHTML = '';
      if (previewImg) previewImg.src = '';
      return;
    }
    previewContainer.style.display = 'block';
    if (badgeImage) badgeImage.textContent = label || `${uploadedPostImages.length} ảnh của bạn`;
    if (previewStrip) {
      previewStrip.replaceChildren();
      uploadedPostImages.forEach((src, idx) => {
        const tile = document.createElement('div');
        tile.className = 'review-image-item';
        const img = document.createElement('img');
        img.src = src;
        img.alt = `Ảnh ${idx + 1}`;
        const rmBtn = document.createElement('button');
        rmBtn.type = 'button';
        rmBtn.className = 'review-image-remove';
        rmBtn.style.opacity = '1';
        rmBtn.setAttribute('aria-label', 'Xóa ảnh');
        rmBtn.innerHTML = '<i class="fa-solid fa-xmark" aria-hidden="true"></i>';
        rmBtn.addEventListener('click', () => {
          uploadedPostImages.splice(idx, 1);
          renderPostImagePreviews();
        });
        tile.append(img, rmBtn);
        if (idx === 0 && getSelectedPostType() !== 'review') {
          const tag = document.createElement('span');
          tag.className = 'review-cover-tag';
          tag.textContent = 'Ảnh bìa';
          tile.append(tag);
        }
        previewStrip.append(tile);
      });
    } else if (previewImg) {
      previewImg.src = uploadedPostImages[0];
    }
  }

  function showImagePreview(src, label = 'Ảnh đã chọn') {
    uploadedPostImages = src ? (Array.isArray(src) ? src.filter(Boolean) : [src]) : [];
    renderPostImagePreviews(label);
  }

  function hideImagePreview() {
    uploadedPostImages = [];
    renderPostImagePreviews();
  }

  if (btnTriggerUpload && fileInput) {
    btnTriggerUpload.addEventListener('click', () => {
      fileInput.click();
    });

    fileInput.addEventListener('change', async (e) => {
      const files = Array.from(e.target.files || []);
      if (!files.length) return;
      if (uploadedPostImages.length + files.length > 10) {
        window.toast?.error?.('Tối đa 10 ảnh cho mỗi bài viết');
        fileInput.value = '';
        return;
      }

      btnTriggerUpload.disabled = true;
      btnTriggerUpload.innerHTML = '<i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i> Đang tải lên...';
      try {
        for (const file of files) {
          if (!file.type.startsWith('image/')) {
            window.toast?.error?.('Vui lòng chọn file hình ảnh hợp lệ (JPG, PNG, WebP...)');
            continue;
          }
          if (file.size > 5 * 1024 * 1024) {
            window.toast?.error?.(`Ảnh "${file.name}" vượt quá 5MB`);
            continue;
          }
          const base64Data = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = ev => resolve(ev.target.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
          });
          const res = await API.upload.image(base64Data, file.name);
          if (res?.url) uploadedPostImages.push(res.url);
        }
        renderPostImagePreviews();
        if (uploadedPostImages.length) {
          window.toast?.success?.('Đã tải ảnh lên thành công!');
        }
      } catch (uploadErr) {
        console.warn('Server upload failed:', uploadErr);
        window.toast?.error?.(uploadErr.message || 'Không thể tải ảnh lên máy chủ');
      } finally {
        fileInput.value = '';
        btnTriggerUpload.disabled = false;
        btnTriggerUpload.innerHTML = '<i class="fa-regular fa-folder-open" aria-hidden="true"></i> Tải ảnh từ thiết bị';
      }
    });
  }

  if (btnRemoveImage) {
    btnRemoveImage.addEventListener('click', () => {
      if (fileInput) fileInput.value = '';
      hideImagePreview();
    });
  }

  const VALID_COMMUNITY_CATEGORIES = new Set(['SEA', 'MOU', 'ECO', 'HER', 'RIV', 'URB', 'SPI', 'CRA']);
  const LEGACY_CATEGORY_MAP = {
    beach: 'SEA',
    mountain: 'MOU',
    culture: 'HER',
    food: 'URB'
  };

  function setCategoryValidationError(message) {
    const selectEl = document.getElementById('post-input-category');
    const errEl = document.getElementById('post-category-error');
    if (selectEl) {
      selectEl.style.borderColor = message ? 'var(--color-error, #ef4444)' : '';
      selectEl.setAttribute('aria-invalid', message ? 'true' : 'false');
    }
    if (errEl) {
      errEl.textContent = message || '';
      errEl.style.display = message ? 'block' : 'none';
    }
  }

  document.getElementById('post-input-category')?.addEventListener('change', () => {
    setCategoryValidationError('');
  });

  let editingMapSharePost = false;
  let editingTripReview = false;
  let selectedPostRating = 0;
  let selectedPlaceTopics = [];
  let selectedPlaceMeta = { placeId: '', placeName: '', destinationId: '', destinationName: '' };
  let placeAcTimer = null;
  let placeAcAbort = null;
  let latestPlaceResults = [];

  const RATING_TEXT_LABELS = {
    1: '1/5 sao - Tệ',
    2: '2/5 sao - Chưa hài lòng',
    3: '3/5 sao - Bình thường',
    4: '4/5 sao - Rất tốt',
    5: '5/5 sao - Tuyệt vời'
  };

  function getSelectedPostType() {
    if (editingMapSharePost) return 'blog';
    const checked = document.querySelector('input[name="post_type"]:checked');
    return checked ? checked.value : 'blog';
  }

  function setRatingValidationError(message) {
    const errEl = document.getElementById('post-rating-error');
    if (errEl) {
      errEl.textContent = message || '';
      errEl.style.display = message ? 'block' : 'none';
    }
  }

  function setDestValidationError(message) {
    const inputEl = document.getElementById('post-input-destination');
    const errEl = document.getElementById('post-dest-error');
    if (inputEl) {
      inputEl.style.borderColor = message ? 'var(--color-error, #ef4444)' : '';
    }
    if (errEl) {
      errEl.textContent = message || '';
      errEl.style.display = message ? 'block' : 'none';
    }
  }

  function renderPostStarPicker(ratingVal) {
    const num = Number(ratingVal);
    selectedPostRating = (Number.isFinite(num) && num >= 1 && num <= 5) ? num : 0;
    const ratingInput = document.getElementById('post-input-rating');
    const ratingText = document.getElementById('post-rating-text');
    if (ratingInput) ratingInput.value = selectedPostRating ? String(selectedPostRating) : '';
    if (ratingText) {
      ratingText.textContent = selectedPostRating
        ? RATING_TEXT_LABELS[selectedPostRating] || selectedPostRating + '/5'
        : 'Chọn số sao (1 - 5 sao)';
    }
    document.querySelectorAll('#post-star-picker .comm-star-btn').forEach(btn => {
      const starVal = Number(btn.getAttribute('data-rating'));
      btn.classList.toggle('active', starVal <= selectedPostRating);
      btn.setAttribute('aria-pressed', starVal === selectedPostRating ? 'true' : 'false');
    });
    if (selectedPostRating > 0) setRatingValidationError('');
  }

  document.querySelectorAll('#post-star-picker .comm-star-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      renderPostStarPicker(btn.getAttribute('data-rating'));
    });
  });

  function clearSelectedPlaceMeta() {
    selectedPlaceMeta = { placeId: '', placeName: '', destinationId: '', destinationName: '' };
    const placeIdEl = document.getElementById('post-input-place-id');
    const placeNameEl = document.getElementById('post-input-place-name');
    const destIdEl = document.getElementById('post-input-dest-id');
    if (placeIdEl) placeIdEl.value = '';
    if (placeNameEl) placeNameEl.value = '';
    if (destIdEl) destIdEl.value = '';
  }

  function renderAutoTopics(codes, modeNote = '') {
    const seen = new Set();
    const valid = (Array.isArray(codes) ? codes : [])
      .map(normalizeTopicCode)
      .filter(c => {
        if (!c || !VALID_COMMUNITY_CATEGORIES.has(c) || seen.has(c)) return false;
        seen.add(c);
        return true;
      });
    selectedPlaceTopics = valid;

    const wrap = document.getElementById('post-auto-topics-wrap');
    const pills = document.getElementById('post-auto-topics-pills');
    const note = document.getElementById('post-auto-topics-note');
    const catSelect = document.getElementById('post-input-category');
    const isReview = getSelectedPostType() === 'review' && !editingMapSharePost;

    if (!wrap || !pills || !catSelect) return;

    if (!isReview) {
      wrap.style.display = 'none';
      pills.innerHTML = '';
      if (note) note.textContent = '';
      catSelect.style.display = '';
      if (!editingMapSharePost) catSelect.setAttribute('required', 'required');
      return;
    }

    if (valid.length > 0) {
      pills.innerHTML = valid.map(code => {
        const iconCls = window.TOURISM_TYPES_CONFIG?.getIconClass?.(code) || 'fa-solid fa-tag';
        return `<span class="comm-topic-pill"><i class="${escapeText(iconCls)}" aria-hidden="true"></i> ${escapeText(getCategoryLabel(code))}</span>`;
      }).join('');
      if (note) {
        note.textContent = modeNote || `Tự động hiển thị ${valid.length} chủ đề gắn với địa danh này.`;
      }
      wrap.style.display = 'block';
      catSelect.value = valid[0];
      catSelect.style.display = 'none';
      catSelect.removeAttribute('required');
      setCategoryValidationError('');
    } else if (modeNote === 'manual_fallback') {
      pills.innerHTML = '';
      if (note) note.textContent = 'Chưa tìm thấy địa danh sẵn có — bạn hãy chọn chủ đề bên dưới.';
      wrap.style.display = 'block';
      catSelect.style.display = '';
      catSelect.setAttribute('required', 'required');
    } else {
      pills.innerHTML = '';
      if (note) note.textContent = 'Nhập tên địa danh ở mục Điểm đến chính để tự động hiển thị chủ đề.';
      wrap.style.display = 'block';
      catSelect.style.display = '';
      catSelect.setAttribute('required', 'required');
    }
  }

  function applyPlaceSuggestion(placeItem) {
    if (!placeItem) return;
    const placeName = String(placeItem.name || '').trim();
    const destName = String(placeItem.destination_name || '').trim();
    const destInput = document.getElementById('post-input-destination');
    const sugBox = document.getElementById('post-dest-suggestions');

    selectedPlaceMeta = {
      placeId: placeItem.place_id ? String(placeItem.place_id) : '',
      placeName,
      destinationId: placeItem.destination_id ? String(placeItem.destination_id) : '',
      destinationName: destName
    };

    const placeIdEl = document.getElementById('post-input-place-id');
    const placeNameEl = document.getElementById('post-input-place-name');
    const destIdEl = document.getElementById('post-input-dest-id');
    if (placeIdEl) placeIdEl.value = selectedPlaceMeta.placeId;
    if (placeNameEl) placeNameEl.value = placeName;
    if (destIdEl) destIdEl.value = selectedPlaceMeta.destinationId;

    if (destInput) destInput.value = placeName;
    if (sugBox) {
      sugBox.classList.remove('open');
      sugBox.innerHTML = '';
    }
    setDestValidationError('');

    const topics = Array.isArray(placeItem.tourism_types) ? placeItem.tourism_types : [];
    const sourceLabel = destName
      ? `Chủ đề của "${placeName}" (${destName})`
      : `Chủ đề của "${placeName}"`;
    renderAutoTopics(topics, topics.length ? sourceLabel : 'manual_fallback');
  }

  function renderPlaceSuggestions(items) {
    const sugBox = document.getElementById('post-dest-suggestions');
    if (!sugBox) return;
    latestPlaceResults = Array.isArray(items) ? items : [];
    if (!latestPlaceResults.length) {
      sugBox.classList.remove('open');
      sugBox.innerHTML = '';
      return;
    }
    sugBox.innerHTML = latestPlaceResults.map((item, idx) => {
      const topicLabels = (Array.isArray(item.tourism_types) ? item.tourism_types : [])
        .map(getCategoryLabel)
        .filter(Boolean)
        .join(' · ');
      const provinceText = item.destination_name || item.official_name || '';
      return `
        <button type="button" class="comm-place-ac-item" data-idx="${idx}" role="option">
          <span class="comm-place-ac-name">${escapeText(item.name)}</span>
          <span class="comm-place-ac-meta">
            ${provinceText ? `<span><i class="fa-solid fa-location-dot" aria-hidden="true"></i> ${escapeText(provinceText)}</span>` : ''}
            ${topicLabels ? `<span>• ${escapeText(topicLabels)}</span>` : ''}
          </span>
        </button>
      `;
    }).join('');
    sugBox.classList.add('open');

    sugBox.querySelectorAll('.comm-place-ac-item').forEach(btn => {
      btn.addEventListener('mousedown', (e) => {
        e.preventDefault();
        const picked = latestPlaceResults[Number(btn.getAttribute('data-idx'))];
        applyPlaceSuggestion(picked);
      });
    });
  }

  async function lookupPlacesForInput(query, autoMatchIfExact = false) {
    const q = String(query || '').trim();
    if (q.length < 2) {
      renderPlaceSuggestions([]);
      if (getSelectedPostType() === 'review') renderAutoTopics([]);
      return [];
    }
    try {
      const res = await API.request(`/places/search?q=${encodeURIComponent(q)}&scope=all&limit=8`);
      const items = Array.isArray(res?.data) ? res.data : (Array.isArray(res) ? res : []);
      renderPlaceSuggestions(items);
      const qNorm = q.toLowerCase();
      const exact = items.find(it => String(it.name || '').trim().toLowerCase() === qNorm);
      if (exact) {
        if (autoMatchIfExact) {
          applyPlaceSuggestion(exact);
        } else if (getSelectedPostType() === 'review' && Array.isArray(exact.tourism_types) && exact.tourism_types.length) {
          selectedPlaceMeta = {
            placeId: exact.place_id ? String(exact.place_id) : '',
            placeName: exact.name || q,
            destinationId: exact.destination_id ? String(exact.destination_id) : '',
            destinationName: exact.destination_name || ''
          };
          renderAutoTopics(exact.tourism_types, exact.destination_name ? `Chủ đề của "${exact.name}" (${exact.destination_name})` : `Chủ đề của "${exact.name}"`);
        }
      } else if (autoMatchIfExact && items.length === 1) {
        applyPlaceSuggestion(items[0]);
      } else if (autoMatchIfExact && !items.length && getSelectedPostType() === 'review') {
        renderAutoTopics([], 'manual_fallback');
      }
      return items;
    } catch (_) {
      return [];
    }
  }

  const destAcInput = document.getElementById('post-input-destination');
  if (destAcInput) {
    destAcInput.addEventListener('input', () => {
      const val = destAcInput.value;
      clearSelectedPlaceMeta();
      setDestValidationError('');
      if (getSelectedPostType() === 'review') {
        renderAutoTopics([]);
      }
      clearTimeout(placeAcTimer);
      placeAcTimer = setTimeout(() => {
        lookupPlacesForInput(val, false);
      }, 120);
    });
    destAcInput.addEventListener('focus', () => {
      if (destAcInput.value.trim().length >= 2 && latestPlaceResults.length && !selectedPlaceMeta.placeName) {
        renderPlaceSuggestions(latestPlaceResults);
      }
    });
    destAcInput.addEventListener('blur', () => {
      setTimeout(() => {
        const sugBox = document.getElementById('post-dest-suggestions');
        if (sugBox) sugBox.classList.remove('open');
        const val = destAcInput.value.trim();
        if (val.length >= 2 && !selectedPlaceMeta.placeName && getSelectedPostType() === 'review') {
          lookupPlacesForInput(val, true);
        }
      }, 180);
    });
  }

  function applyReviewFormMode(postType) {
    const isReview = postType === 'review' && !editingMapSharePost;
    const ratingGroup = document.getElementById('post-review-rating-group');
    const rowEl = document.getElementById('post-category-dest-row');
    const destLabel = document.getElementById('post-dest-label');
    const destInput = document.getElementById('post-input-destination');
    const destHint = document.getElementById('post-dest-hint');

    if (ratingGroup) ratingGroup.style.display = isReview ? 'block' : 'none';
    if (rowEl) rowEl.classList.toggle('review-mode', isReview);
    if (destLabel) {
      destLabel.innerHTML = isReview
        ? 'Địa danh / Điểm đến chính <span style="color:var(--color-error);">*</span>'
        : 'Điểm đến chính';
    }
    if (destInput) {
      destInput.placeholder = isReview
        ? 'Nhập tên địa danh (VD: Hồ Hoàn Kiếm, Bà Nà Hills...)'
        : 'Ví dụ: Hà Giang, Đà Lạt...';
    }
    if (destHint) {
      destHint.textContent = 'Nhập tên địa danh cụ thể để tự động nhận diện chủ đề.';
      destHint.style.display = isReview ? 'block' : 'none';
    }
    renderAutoTopics(isReview ? selectedPlaceTopics : []);
  }

  document.querySelectorAll('input[name="post_type"]').forEach(radio => {
    radio.addEventListener('change', () => {
      applyReviewFormMode(getSelectedPostType());
    });
  });

  function setPostFormError(message) {
    const el = document.getElementById('post-form-status');
    if (!el) return;
    if (!message) {
      el.style.display = 'none';
      el.innerHTML = '';
      return;
    }
    el.style.display = 'block';
    el.innerHTML = `<i class="fa-solid fa-circle-exclamation" style="color:#ef4444;margin-right:6px;" aria-hidden="true"></i>${escapeText(message)}`;
    el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function setCreateFormMapShareMode(isMapShare) {
    editingMapSharePost = Boolean(isMapShare);
    editingTripReview = false;
    document.getElementById('post-input-destination').readOnly = false;
    const typeGroup = document.getElementById('post-type-selector-group');
    const catDestRow = document.getElementById('post-category-dest-row');
    const catSelect = document.getElementById('post-input-category');
    if (typeGroup) typeGroup.style.display = editingMapSharePost ? 'none' : '';
    if (catDestRow) catDestRow.style.display = editingMapSharePost ? 'none' : 'grid';
    if (catSelect) {
      if (editingMapSharePost) catSelect.removeAttribute('required');
      else catSelect.setAttribute('required', 'required');
    }
    if (editingMapSharePost) applyReviewFormMode('blog');
  }

  window.openCreatePostModal = function() {
    currentUser = getLoggedInUser();
    if (!currentUser) {
      window.appAlert?.('Vui lòng đăng nhập để tạo bài viết mới', 'info');
      setTimeout(() => {
        window.location.href = `/login.html?redirect=${encodeURIComponent(window.location.pathname)}`;
      }, 1000);
      return;
    }
    document.getElementById('modal-create-title').innerHTML = '<i class="fa-regular fa-pen-to-square" aria-hidden="true"></i> Tạo bài viết mới';
    document.getElementById('edit-post-id').value = '';
    formCreate.reset();
    reviewRequestId = crypto.randomUUID();
    clearSelectedPlaceMeta();
    selectedPlaceTopics = [];
    renderPostStarPicker(0);
    setRatingValidationError('');
    setDestValidationError('');
    renderPlaceSuggestions([]);
    setCreateFormMapShareMode(false);
    applyReviewFormMode('blog');
    setPostFormError('');
    const catSelect = document.getElementById('post-input-category');
    if (catSelect) catSelect.value = '';
    setCategoryValidationError('');
    if (inputImageUrl) inputImageUrl.value = '';
    if (fileInput) fileInput.value = '';
    hideImagePreview();
    createModal.classList.add('open');
  };

  window.closeCreatePostModal = function() {
    if (createModal) createModal.classList.remove('open');
  };

  document.getElementById('btn-open-create-post')?.addEventListener('click', openCreatePostModal);

  window.editPost = function(postId) {
    currentUser = getLoggedInUser();
    const post = posts.find(p => p.id === postId) || currentReadingPost;
    if (!post) return;
    if (!currentUser || Number(post.userId) !== Number(currentUser.id)) {
      window.toast?.error?.('Bạn chỉ có quyền chỉnh sửa bài viết của chính mình.');
      return;
    }

    const isMapShare = post.category === 'MAP' || (Array.isArray(post.tags) && post.tags.includes('travel_map_share'));
    setCreateFormMapShareMode(isMapShare);
    setPostFormError('');
    setRatingValidationError('');
    setDestValidationError('');
    renderPlaceSuggestions([]);

    document.getElementById('modal-create-title').innerHTML = '<i class="fa-regular fa-pen-to-square" aria-hidden="true"></i> Chỉnh sửa bài viết';
    document.getElementById('edit-post-id').value = post.id;
    document.getElementById('post-input-title').value = post.title || '';
    const mappedCat = LEGACY_CATEGORY_MAP[post.category] || (VALID_COMMUNITY_CATEGORIES.has(post.category) ? post.category : '');
    document.getElementById('post-input-category').value = mappedCat;
    setCategoryValidationError((isMapShare || mappedCat) ? '' : 'Bài viết cũ chưa có chủ đề chuẩn. Vui lòng chọn chủ đề trước khi lưu.');

    const placeLabel = post.placeName || (Array.isArray(post.destinations) ? post.destinations.join(', ') : (post.destinations || ''));
    document.getElementById('post-input-destination').value = isMapShare ? '' : placeLabel;
    selectedPlaceMeta = {
      placeId: post.placeId ? String(post.placeId) : '',
      placeName: post.placeName || '',
      destinationId: post.destinationId ? String(post.destinationId) : '',
      destinationName: Array.isArray(post.destinations) && post.destinations.length ? String(post.destinations[0]) : ''
    };
    const placeIdEl = document.getElementById('post-input-place-id');
    const placeNameEl = document.getElementById('post-input-place-name');
    const destIdEl = document.getElementById('post-input-dest-id');
    if (placeIdEl) placeIdEl.value = selectedPlaceMeta.placeId;
    if (placeNameEl) placeNameEl.value = selectedPlaceMeta.placeName;
    if (destIdEl) destIdEl.value = selectedPlaceMeta.destinationId;

    document.getElementById('post-input-image').value = '';
    document.getElementById('post-input-content').value = post.content || post.description || '';

    const existingImgs = post.images || [];
    if (existingImgs.length) {
      showImagePreview(existingImgs, 'Ảnh của bạn');
    } else {
      hideImagePreview();
    }

    const effectiveType = isMapShare ? 'blog' : ((post.postType === 'review' || post.rating) ? 'review' : (post.postType || 'blog'));
    const radios = document.getElementsByName('post_type');
    radios.forEach(r => {
      if (r.value === effectiveType) r.checked = true;
    });

    selectedPlaceTopics = Array.isArray(post.tourismTypes) && post.tourismTypes.length
      ? post.tourismTypes.map(normalizeTopicCode).filter(c => VALID_COMMUNITY_CATEGORIES.has(c))
      : (mappedCat ? [mappedCat] : []);
    renderPostStarPicker(post.rating || 0);
    applyReviewFormMode(effectiveType);
    editingTripReview = post.postType === 'trip' && Boolean(post.rating);
    if (post.rating) {
      renderPostImagePreviews();
      document.getElementById('post-type-selector-group').style.display = 'none';
      document.getElementById('post-input-destination').readOnly = true;
      document.getElementById('post-dest-hint').style.display = 'none';
    }

    createModal.classList.add('open');
  };

  window.deletePost = async function(postId) {
    if (!(await window.appConfirm('Bạn có chắc chắn muốn xóa bài viết này khỏi cộng đồng?', { title: 'Xóa bài viết', confirmText: 'Xóa bài', danger: true }))) return;
    try {
      const post=posts.find(p=>p.id===postId) || currentReadingPost;
      const reason=currentUser?.role==='admin' && post?.userId!==currentUser.id
        ? await window.appPrompt('Lý do xoá bài viết:', '', { title: 'Xóa bài viết vi phạm', required: true, multiline: true, placeholder: 'Nhập lý do...' })
        : undefined;
      if (reason === null) return;
      await API.community.delete(postId,reason);
      window.toast?.success ? window.toast.success('Đã xóa bài viết thành công') : null;
      if (readModal.classList.contains('open')) closeReaderModal();
      loadPosts();
    } catch (err) {
      window.toast?.error ? window.toast.error(err.message || 'Lỗi khi xóa bài viết') : null;
    }
  };

  if (formCreate) {
    formCreate.setAttribute('novalidate', 'novalidate');
    formCreate.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (document.getElementById('btn-submit-post').disabled) return;
      const editId = document.getElementById('edit-post-id').value;
      const title = document.getElementById('post-input-title').value.trim();
      const content = document.getElementById('post-input-content').value.trim();
      const categoryEl = document.getElementById('post-input-category');
      const category = (categoryEl?.value || '').trim();
      const destination = document.getElementById('post-input-destination').value.trim();
      const coverImage = document.getElementById('post-input-image').value.trim();
      const postType = getSelectedPostType();
      const isReview = postType === 'review' && !editingMapSharePost;

      setPostFormError('');
      setRatingValidationError('');
      setDestValidationError('');

      if (isReview && !editingTripReview && destination.length >= 2 && !selectedPlaceTopics.length) {
        await lookupPlacesForInput(destination, true);
      }

      if (isReview && (!selectedPostRating || selectedPostRating < 1 || selectedPostRating > 5)) {
        const msg = 'Vui lòng chọn số sao đánh giá (1 - 5 sao).';
        setRatingValidationError(msg);
        setPostFormError(msg);
        window.toast?.error?.(msg);
        return;
      }
      if (!title) {
        const msg = 'Vui lòng nhập tiêu đề bài viết.';
        setPostFormError(msg);
        window.toast?.error?.(msg);
        document.getElementById('post-input-title')?.focus();
        return;
      }
      if (isReview && !editingTripReview && !destination) {
        const msg = 'Vui lòng nhập tên địa danh / điểm đến đánh giá.';
        setDestValidationError(msg);
        setPostFormError(msg);
        window.toast?.error?.(msg);
        document.getElementById('post-input-destination')?.focus();
        return;
      }

      const resolvedCategory = (category && VALID_COMMUNITY_CATEGORIES.has(category))
        ? category
        : (selectedPlaceTopics[0] || '');
      const finalTopics = isReview
        ? (selectedPlaceTopics.length ? selectedPlaceTopics : (resolvedCategory ? [resolvedCategory] : []))
        : (resolvedCategory ? [resolvedCategory] : []);

      if (!editingMapSharePost && !finalTopics.length) {
        const msg = isReview
          ? 'Vui lòng chọn địa danh từ gợi ý hoặc chọn chủ đề cho đánh giá.'
          : 'Vui lòng chọn chủ đề cho bài viết.';
        setCategoryValidationError(msg);
        setPostFormError(msg);
        window.toast?.error?.(msg);
        categoryEl?.focus();
        return;
      }
      setCategoryValidationError('');
      if (!content) {
        const msg = 'Vui lòng nhập nội dung chi tiết bài viết.';
        setPostFormError(msg);
        window.toast?.error?.(msg);
        document.getElementById('post-input-content')?.focus();
        return;
      }

      if (isReview && !editingTripReview && (!editId || posts.find(p => p.id === Number(editId))?.content !== content) && (content.length < 50 || content.length > 2000)) {
        setPostFormError('Nội dung đánh giá cần từ 50 đến 2.000 ký tự.');
        return;
      }
      const finalDestinations = editingMapSharePost
        ? []
        : (selectedPlaceMeta.destinationName
          ? [selectedPlaceMeta.destinationName]
          : (destination ? [destination] : []));

      const payload = {
        title,
        content,
        postType: editingTripReview ? 'trip' : postType,
        category: editingMapSharePost ? 'MAP' : finalTopics[0],
        ...(isReview ? {
          requestId: editId ? undefined : reviewRequestId,
          rating: selectedPostRating,
          categories: finalTopics,
          tourismTypes: finalTopics,
          placeId: selectedPlaceMeta.placeId || undefined,
          placeName: selectedPlaceMeta.placeName || destination,
          destinationId: selectedPlaceMeta.destinationId || undefined
        } : {}),
        destinations: finalDestinations,
        ...(!isReview ? {coverImage: uploadedPostImages[0] || coverImage || null} : {}),
        images: isReview || uploadedPostImages.length ? uploadedPostImages : (coverImage ? [coverImage] : []),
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
          const createdRes = await API.community.create(payload);
          const isPending = Boolean(createdRes?.requiresApproval || createdRes?.moderationStatus === 'pending' || createdRes?.data?.status === 'pending');
          if (isPending) {
            window.toast?.info ? window.toast.info('Bài viết chờ được phê duyệt') : null;
            const statusBanner = document.getElementById('community-reader-status');
            if (statusBanner) {
              statusBanner.hidden = false;
              statusBanner.style.cssText = 'padding:12px 16px;border-radius:14px;background:rgba(245,158,11,0.14);border:1px solid rgba(245,158,11,0.35);color:var(--color-text-primary);margin-bottom:18px;font-weight:600;';
              statusBanner.textContent = 'Bài viết chờ được phê duyệt. Sau khi Quản trị viên duyệt, bài viết sẽ tự động hiển thị trên Cộng đồng.';
            }
          } else {
            window.toast?.success ? window.toast.success('Đã đăng bài viết thành công!') : null;
            if (currentTab !== 'all' && currentTab !== postType) {
              currentTab = postType;
              tabButtons.forEach(b => b.classList.toggle('active', b.getAttribute('data-tab') === currentTab));
            }
          }
        }
        closeCreatePostModal();
        loadPosts();
      } catch (err) {
        const msg = err.message || 'Lỗi lưu bài viết';
        setPostFormError(msg);
        API.showExistingPost(err, document.getElementById('post-form-status'));
        window.toast?.error ? window.toast.error(msg) : null;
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
      window.appAlert?.('Vui lòng đăng nhập để thích bài viết', 'info');
      return;
    }
    try {
      btnEl.disabled = true;
      const res = await API.community.like(postId);
      const post = posts.find(p => p.id === postId);
      if (post) Object.assign(post, {liked:res.liked, likes:res.likes});
      btnEl.setAttribute('aria-pressed', String(res.liked));
      const cntSpan = btnEl.querySelector('.like-cnt');
      if (cntSpan) cntSpan.textContent = res.likes;
      const iconEl = btnEl.querySelector('i');
      if (iconEl) {
        iconEl.className = res.liked ? 'fa-solid fa-heart' : 'fa-regular fa-heart';
        iconEl.style.color = res.liked ? 'var(--color-error,#ef4444)' : '';
      }
      if (res.liked) btnEl.classList.add('active-like');
      else btnEl.classList.remove('active-like');
    } catch (err) {
      window.toast?.error(err.message || 'Không thể cập nhật lượt thích.');
    } finally { btnEl.disabled = false; }
  };

  window.cloneTrip = async function(postId) {
    currentUser = getLoggedInUser();
    if (!currentUser) {
      window.appAlert?.('Vui lòng đăng nhập để sao chép lịch trình', 'info');
      setTimeout(() => {
        window.location.href = `/login.html?redirect=${encodeURIComponent(window.location.pathname)}`;
      }, 1000);
      return;
    }
    try {
      const res = await API.community.clone(postId);
      window.appAlert?.('Đã sao chép lịch trình vào danh sách Chuyến đi của bạn!', 'success');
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
      window.appAlert?.('Vui lòng đăng nhập để gửi báo cáo vi phạm', 'info');
      return;
    }
    const targetPost = (currentReadingPost && Number(currentReadingPost.id) === Number(postId))
      ? currentReadingPost
      : posts.find(p => Number(p.id) === Number(postId));
    if (targetPost && Number(targetPost.userId) === Number(currentUser.id)) {
      window.toast?.error ? window.toast.error('Bạn không thể tự báo cáo bài viết của chính mình.') : null;
      return;
    }
    formReport.reset();
    formReport.dataset.key=crypto.randomUUID();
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
      const submit=formReport.querySelector('[type=submit]');
      if (submit.disabled) return;
      submit.disabled=true;
      try {
        await API.community.report(targetId, reasonRadio?.value || 'Khác', note, formReport.dataset.key);
        window.appAlert?.('Cảm ơn bạn! Ban quản trị sẽ kiểm duyệt bài viết này sớm nhất.', 'success');
        closeReportModal();
      } catch (err) {
        window.toast?.error ? window.toast.error(err.message || 'Lỗi gửi báo cáo vi phạm') : null;
      } finally { submit.disabled=false; }
    });
  }

  const urlParams = new URLSearchParams(location.search);
  const urlTab = String(urlParams.get('tab') || '').trim().toLowerCase();
  if (['all', 'blog', 'review', 'qa', 'trip', 'mine', 'saved'].includes(urlTab)) {
    currentTab = urlTab;
    tabButtons.forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-tab') === urlTab);
    });
  }
  currentSearch = searchInput.value = urlParams.get('q') || '';
  const sort = urlParams.get('sort');
  if ([...sortSelect.options].some(o => o.value === sort)) currentSort = sortSelect.value = sort;
  const category = urlParams.get('category');
  if ([...chipButtons].some(b => b.dataset.category === category)) {
    currentCategory = category;
    chipButtons.forEach(b => b.classList.toggle('active', b.dataset.category === category));
  }

  const dialogs = [createModal,readModal,reportModal];
  dialogs.forEach(modal => {
    let trigger;
    new MutationObserver(() => {
      if (modal === reportModal) readModal.inert = reportModal.classList.contains('open');
      if (modal.classList.contains('open')) {
        trigger = document.activeElement;
        modal.querySelector('button[aria-label="Đóng"]')?.focus({preventScroll:true});
      } else if (trigger?.isConnected) trigger.focus({preventScroll:true});
    }).observe(modal, {attributes:true, attributeFilter:['class']});
  });
  document.addEventListener('keydown', event => {
    const modal = dialogs.findLast(el => el.classList.contains('open'));
    if (!modal || document.querySelector('dialog[open], .app-dialog-backdrop') || !modal.contains(event.target)) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      if (modal === reportModal) closeReportModal();
      else if (modal === readModal) closeReaderModal();
      else closeCreatePostModal();
    }
  }, true);

  const directPost = Number(urlParams.get('post'));
  if (directPost) openReaderModal(directPost);
  // Initial load
  loadPosts();
});
