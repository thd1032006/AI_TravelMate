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
  let feedVersion=0;
  async function loadPosts() {
    const version=++feedVersion;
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
      if (currentTab !== 'all') filters.post_type = currentTab;
      if (currentCategory !== 'all') filters.category = currentCategory;
      if (currentSearch.trim()) filters.search = currentSearch.trim();
      if (currentSort) filters.sort = currentSort;

      const res = await API.community.list(filters);
      if (version!==feedVersion) return;
      posts = Array.isArray(res) ? res : (res?.data || []);
      renderPosts();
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

  function getPostTypeBadge(type) {
    if (type === 'qa') return { icon: '<i class="fa-regular fa-comments" aria-hidden="true"></i>', label: 'Hỏi đáp (Q&A)', class: 'badge-qa' };
    if (type === 'trip') return { icon: '<i class="fa-regular fa-map" aria-hidden="true"></i>', label: 'Lịch trình', class: 'badge-trip' };
    return { icon: '<i class="fa-solid fa-book-open" aria-hidden="true"></i>', label: 'Cẩm nang trải nghiệm', class: 'badge-blog' };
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
      const isAuthor = Boolean(currentUser && Number(currentUser.id) === Number(post.userId));
      const canModerate = Boolean(currentUser && currentUser.role === 'admin' && currentUser.authPortal === 'admin' && (!Array.isArray(currentUser.permissions) || currentUser.permissions.includes('community.moderate')));
      const canDelete = isAuthor || canModerate;
      const cover = post.coverImage;
      const shownAuthor = displayAuthor(post.userId, post.userName);
      const initial = shownAuthor ? shownAuthor[0].toUpperCase() : 'U';
      const imgCount = Array.isArray(post.images) ? post.images.length : (cover ? 1 : 0);
      const locText = [post.placeName, ...(Array.isArray(post.destinations) ? post.destinations : [])].filter(Boolean).slice(0, 2).join(' · ');

      return `
        <article class="post-card" data-id="${post.id}">
          <div class="post-card-img-wrap" onclick="openReaderModal(${post.id})" style="cursor:pointer;">
            ${cover ? `<img class="post-card-img" src="${escapeText(cover)}" alt="${escapeText(post.title)}" loading="lazy" onerror="this.hidden=true">` : ''}
            <span class="post-badge-type ${typeInfo.class}">${typeInfo.icon} ${typeInfo.label}</span>
            ${imgCount > 1 ? `<span style="position:absolute;bottom:10px;right:10px;padding:3px 8px;border-radius:999px;font-size:11px;font-weight:700;background:rgba(15,23,42,0.8);color:#fff;"><i class="fa-regular fa-images" aria-hidden="true"></i> ${imgCount}</span>` : ''}
          </div>
          <div class="post-card-body">
            <div class="post-author-row">
              <div class="author-avatar">${escapeText(initial)}</div>
              <div style="flex:1;overflow:hidden;">
                <div style="font-size:13px;font-weight:700;color:var(--color-text-primary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeText(shownAuthor)}</div>
                <div style="font-size:11px;color:var(--color-text-secondary);">${post.createdAt ? new Date(post.createdAt).toLocaleDateString('vi-VN') : 'Gần đây'} • ${escapeText(locText || getCategoryLabel(post.category))}</div>
              </div>
              ${(isAuthor || canDelete) ? `
                <div style="display:flex;gap:4px;">
                  ${isAuthor ? `<button onclick="editPost(${post.id})" style="background:none;border:none;cursor:pointer;font-size:14px;color:var(--color-text-secondary);" title="Sửa bài" aria-label="Sửa bài"><i class="fa-regular fa-pen-to-square" aria-hidden="true"></i></button>` : ''}
                  ${canDelete ? `<button onclick="deletePost(${post.id})" style="background:none;border:none;cursor:pointer;font-size:14px;color:var(--color-error);" title="Xóa bài" aria-label="Xóa bài"><i class="fa-regular fa-trash-can" aria-hidden="true"></i></button>` : ''}
                </div>
              ` : ''}
            </div>

            <h3 class="post-card-title" onclick="openReaderModal(${post.id})">${escapeText(post.title)}</h3>
            <p class="post-card-desc" onclick="openReaderModal(${post.id})" style="cursor:pointer;">${escapeText(post.description || post.content || 'Nhấn để xem chi tiết bài chia sẻ...')}</p>

            <div class="post-card-footer">
              <div style="display:flex;gap:12px;align-items:center;">
                <button class="post-action-btn${post.liked ? ' active-like' : ''}" onclick="toggleLikePost(${post.id}, this)">
                  <i class="${post.liked ? 'fa-solid' : 'fa-regular'} fa-heart" style="${post.liked ? 'color:var(--color-error,#ef4444);' : ''}" aria-hidden="true"></i> <span class="like-cnt">${post.likes || 0}</span>
                </button>
                <button class="post-action-btn" onclick="openReaderModal(${post.id})">
                  <i class="fa-regular fa-comment" aria-hidden="true"></i> <span>${post.commentsCount || 0}</span>
                </button>
              </div>
              <div>
                ${post.postType === 'trip' ? `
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
      currentUser = getLoggedInUser();
      const res = await API.community.get(postId);
      currentReadingPost = res?.data || res;
      if (!currentReadingPost) return;

      const typeInfo = getPostTypeBadge(currentReadingPost.postType);
      const shownAuthor = displayAuthor(currentReadingPost.userId, currentReadingPost.userName);
      const initial = shownAuthor ? shownAuthor[0].toUpperCase() : 'U';
      const isAuthor = Boolean(currentUser && Number(currentUser.id) === Number(currentReadingPost.userId));
      const canModerate = Boolean(currentUser && currentUser.role === 'admin' && currentUser.authPortal === 'admin' && (!Array.isArray(currentUser.permissions) || currentUser.permissions.includes('community.moderate')));
      const isOwner = isAuthor || canModerate;

      document.getElementById('reader-post-type-badge').innerHTML = `${typeInfo.icon} ${typeInfo.label}`;
      document.getElementById('reader-post-type-badge').className = `badge ${typeInfo.class}`;
      const locInfo = [currentReadingPost.placeName, ...(Array.isArray(currentReadingPost.destinations) ? currentReadingPost.destinations : [])].filter(Boolean);
      document.getElementById('reader-post-category-badge').textContent = locInfo.length
        ? locInfo.join(' • ')
        : getCategoryLabel(currentReadingPost.category);
      const ratingBadgeEl = document.getElementById('reader-post-rating-badge');
      if (ratingBadgeEl) {
        ratingBadgeEl.innerHTML = currentReadingPost.rating && window.TravelPostReader?.formatRatingPillHtml
          ? window.TravelPostReader.formatRatingPillHtml(currentReadingPost.rating)
          : '';
      }

      document.getElementById('reader-author-avatar').textContent = initial;
      document.getElementById('reader-author-name').textContent = shownAuthor;
      document.getElementById('reader-post-date').textContent = currentReadingPost.createdAt ? new Date(currentReadingPost.createdAt).toLocaleString('vi-VN') : 'Vừa xong';

      document.getElementById('reader-post-title').textContent = currentReadingPost.title;
      document.getElementById('reader-post-content').textContent = currentReadingPost.content || currentReadingPost.description || '';

      const imgBox = document.getElementById('reader-cover-box');
      const imgs = Array.isArray(currentReadingPost.images) && currentReadingPost.images.length
        ? currentReadingPost.images
        : (currentReadingPost.coverImage ? [currentReadingPost.coverImage] : []);
      if (window.TravelPostReader?.renderHorizontalGallery) {
        window.TravelPostReader.renderHorizontalGallery(imgBox, imgs, currentReadingPost.title);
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
      if (currentReadingPost.postType === 'trip') {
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
    name.textContent=c.userName; body.textContent=c.content; time.textContent=new Date(c.createdAt).toLocaleString('vi-VN');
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
    if (badgeImage) badgeImage.textContent = label || `${uploadedPostImages.length} ảnh đã chọn (ảnh đầu tiên làm ảnh bìa)`;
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
        if (idx === 0) {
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

    document.getElementById('modal-create-title').innerHTML = '<i class="fa-regular fa-pen-to-square" aria-hidden="true"></i> Chỉnh sửa bài viết';
    document.getElementById('edit-post-id').value = post.id;
    document.getElementById('post-input-title').value = post.title || '';
    const mappedCat = LEGACY_CATEGORY_MAP[post.category] || (VALID_COMMUNITY_CATEGORIES.has(post.category) ? post.category : '');
    document.getElementById('post-input-category').value = mappedCat;
    setCategoryValidationError(mappedCat ? '' : 'Bài viết cũ chưa có chủ đề chuẩn. Vui lòng chọn chủ đề trước khi lưu.');
    document.getElementById('post-input-destination').value = Array.isArray(post.destinations) ? post.destinations.join(', ') : (post.destinations || '');
    document.getElementById('post-input-image').value = post.coverImage || '';
    document.getElementById('post-input-content').value = post.content || post.description || '';

    const existingImgs = Array.isArray(post.images) && post.images.length
      ? post.images
      : (post.coverImage ? [post.coverImage] : []);
    if (existingImgs.length) {
      showImagePreview(existingImgs, 'Ảnh hiện tại (ảnh đầu là ảnh bìa)');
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
      const editId = document.getElementById('edit-post-id').value;
      const title = document.getElementById('post-input-title').value.trim();
      const content = document.getElementById('post-input-content').value.trim();
      const categoryEl = document.getElementById('post-input-category');
      const category = (categoryEl?.value || '').trim();
      const destination = document.getElementById('post-input-destination').value.trim();
      const coverImage = document.getElementById('post-input-image').value.trim();

      if (!title) {
        window.toast?.error?.('Vui lòng nhập tiêu đề bài viết.');
        document.getElementById('post-input-title')?.focus();
        return;
      }
      if (!category || !VALID_COMMUNITY_CATEGORIES.has(category)) {
        const msg = 'Vui lòng chọn chủ đề cho bài viết.';
        setCategoryValidationError(msg);
        window.toast?.error?.(msg);
        categoryEl?.focus();
        return;
      }
      setCategoryValidationError('');
      if (!content) {
        window.toast?.error?.('Vui lòng nhập nội dung chi tiết bài viết.');
        document.getElementById('post-input-content')?.focus();
        return;
      }
      
      const postTypeRadio = document.querySelector('input[name="post_type"]:checked');
      const postType = postTypeRadio ? postTypeRadio.value : 'blog';

      const payload = {
        title,
        content,
        postType,
        category,
        destinations: destination ? [destination] : [],
        coverImage: uploadedPostImages[0] || coverImage || null,
        images: uploadedPostImages.length ? uploadedPostImages : (coverImage ? [coverImage] : []),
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
          }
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
      window.appAlert?.('Vui lòng đăng nhập để thích bài viết', 'info');
      return;
    }
    try {
      const res = await API.community.like(postId);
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
      console.error(err);
    }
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
  if (['all', 'blog', 'qa', 'trip'].includes(urlTab)) {
    currentTab = urlTab;
    tabButtons.forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-tab') === urlTab);
    });
  }
  const directPost = Number(urlParams.get('post'));
  if (directPost) openReaderModal(directPost);
  // Initial load
  loadPosts();
});
