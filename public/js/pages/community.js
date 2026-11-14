/**
 * AI TravelMate - Community Feed Script
 * Enhanced with Gallery, Reviews, and Trips tabs
 */

document.addEventListener('DOMContentLoaded', async () => {
  const searchInput = document.getElementById('community-search');
  let communityData = {
    photos: [],
    reviews: [],
    trips: []
  };
  let currentTab = 'photos';

  // Tab Switching
  const tabs = document.querySelectorAll('.community-tab');
  const tabContents = document.querySelectorAll('.tab-content');
  
  tabs.forEach(tab => {
    tab.addEventListener('click', function() {
      const tabName = this.dataset.tab;
      currentTab = tabName;
      
      // Update tab active state
      tabs.forEach(t => t.classList.remove('active'));
      this.classList.add('active');
      
      // Update content active state
      tabContents.forEach(content => content.classList.remove('active'));
      document.getElementById(tabName + '-content').classList.add('active');
      
      // Load content if not already loaded
      if (tabName === 'photos' && communityData.photos.length === 0) {
        loadPhotos();
      } else if (tabName === 'reviews' && communityData.reviews.length === 0) {
        loadReviews();
      } else if (tabName === 'trips' && communityData.trips.length === 0) {
        loadTrips();
      }
    });
  });

  // Filter Chips
  const chips = document.querySelectorAll('#filter-chips .chip');
  chips.forEach(chip => {
    chip.addEventListener('click', function() {
      chips.forEach(c => c.classList.remove('active'));
      this.classList.add('active');
      const filter = this.dataset.filter;
      filterContent(filter);
    });
  });

  // Load Photos
  async function loadPhotos() {
    const gallery = document.getElementById('photo-gallery');
    
    // Generate sample photos
    const samplePhotos = generateSamplePhotos(18);
    communityData.photos = samplePhotos;
    
    gallery.innerHTML = samplePhotos.map(photo => `
      <div class="photo-gallery-item" onclick="openPhotoModal(${photo.id})">
        <img src="${photo.src}" alt="${photo.caption}" loading="lazy">
        <div class="photo-gallery-overlay">
          <div class="photo-gallery-stats">
            <span>â¤ï¸ ${photo.likes}</span>
            <span>ðŸ’¬ ${photo.comments}</span>
          </div>
          <div class="photo-gallery-author">
            <div class="avatar">${photo.authorInitial}</div>
            <span>${photo.author}</span>
          </div>
        </div>
      </div>
    `).join('');
  }

  function generateSamplePhotos(count) {
    const locations = ['ÄÃ  Láº¡t', 'Há»™i An', 'PhÃº Quá»‘c', 'Nha Trang', 'Sapa', 'Háº¡ Long', 'ÄÃ  Náºµng', 'Ninh BÃ¬nh'];
    const captions = [
      'HoÃ ng hÃ´n tuyá»‡t Ä‘áº¹p ðŸŒ…',
      'Khoáº£nh kháº¯c Ä‘Ã¡ng nhá»› ðŸ“¸',
      'ThiÃªn Ä‘Æ°á»ng cÃ³ tháº­t! ðŸï¸',
      'BÃ¬nh minh thÆ¡ má»™ng ðŸŒ„',
      'Check-in cá»±c cháº¥t! âœ¨',
      'MÃ³n Äƒn ngon khÃ³ cÆ°á»¡ng ðŸœ',
      'Phong cáº£nh tuyá»‡t vá»i ðŸŒ¸',
      'Tráº£i nghiá»‡m tuyá»‡t vá»i! ðŸŽ‰'
    ];
    
    return Array.from({length: count}, (_, i) => ({
      id: i + 1,
      src: `https://images.unsplash.com/photo-${1550000000000 + i * 1000000}?w=400&q=80`,
      caption: captions[i % captions.length],
      location: locations[i % locations.length],
      author: `User${i + 1}`,
      authorInitial: `U${i + 1}`,
      likes: Math.floor(Math.random() * 500) + 50,
      comments: Math.floor(Math.random() * 100) + 10,
      date: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString()
    }));
  }

  // Load Reviews
  async function loadReviews() {
    const feed = document.getElementById('reviews-feed');
    
    const sampleReviews = [
      {
        id: 1,
        author: 'Nguyá»…n Minh',
        avatar: 'NM',
        destination: 'ÄÃ  Láº¡t, LÃ¢m Äá»“ng',
        rating: 5,
        title: 'ÄÃ  Láº¡t mÃ¹a hoa dÃ£ quá»³ tuyá»‡t Ä‘áº¹p',
        content: 'Chuyáº¿n Ä‘i ÄÃ  Láº¡t láº§n nÃ y thá»±c sá»± tuyá»‡t vá»i! Thá»i tiáº¿t mÃ¡t máº», hoa dÃ£ quá»³ ná»Ÿ rá»™ kháº¯p nÆ¡i. ChÃºng tÃ´i Ä‘Ã£ check-in á»Ÿ nhiá»u Ä‘iá»ƒm Ä‘áº¹p nhÆ° Ä‘á»“i chÃ¨ Cáº§u Äáº¥t, thÃ¡c Datanla, vÃ  thÆ°á»Ÿng thá»©c cÃ¡c mÃ³n Äƒn ngon táº¡i chá»£ Ä‘Ãªm. Homestay view Ä‘áº¹p, giÃ¡ cáº£ há»£p lÃ½. Ráº¥t recommend cho ai muá»‘n nghá»‰ dÆ°á»¡ng!',
        images: [
          'https://images.unsplash.com/photo-1573407781507-82536b4c2746?w=400&q=80',
          'https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=400&q=80'
        ],
        date: '3 ngÃ y trÆ°á»›c',
        likes: 245,
        comments: 42
      },
      {
        id: 2,
        author: 'Thu HÆ°Æ¡ng',
        avatar: 'TH',
        destination: 'PhÃº Quá»‘c, KiÃªn Giang',
        rating: 5,
        title: 'ThiÃªn Ä‘Æ°á»ng biá»ƒn Ä‘áº£o PhÃº Quá»‘c',
        content: 'PhÃº Quá»‘c xá»©ng Ä‘Ã¡ng lÃ  Maldives cá»§a Viá»‡t Nam! Biá»ƒn xanh trong, cÃ¡t tráº¯ng má»‹n, hoÃ ng hÃ´n cá»±c ká»³ lÃ£ng máº¡n. Tá»¥i mÃ¬nh thuÃª xe mÃ¡y tá»± do khÃ¡m phÃ¡ tá»« báº¯c Ä‘áº¿n nam Ä‘áº£o. Äáº·c biá»‡t thÃ­ch khu vá»±c BÃ£i Sao vÃ  Safari. Háº£i sáº£n tÆ°Æ¡i ngon vÃ  giÃ¡ cáº£ ok.',
        images: [
          'https://images.unsplash.com/photo-1528127269322-539801943592?w=400&q=80',
          'https://images.unsplash.com/photo-1559628376-f3fe5f782a2e?w=400&q=80',
          'https://images.unsplash.com/photo-1506197603052-3cc9c3a201bd?w=400&q=80'
        ],
        date: '1 tuáº§n trÆ°á»›c',
        likes: 567,
        comments: 89
      }
    ];
    
    communityData.reviews = sampleReviews;
    
    feed.innerHTML = sampleReviews.map(review => `
      <div class="review-card">
        <div class="review-card-header">
          <div class="review-card-author">
            <div class="avatar">${review.avatar}</div>
            <div class="review-card-author-info">
              <h4>${review.author}</h4>
              <p>ðŸ“ ${review.destination}</p>
            </div>
          </div>
          <div class="review-card-rating">
            ${Array(review.rating).fill('<svg viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>').join('')}
          </div>
        </div>
        <h3 class="review-card-title">${review.title}</h3>
        <p class="review-card-content">${review.content}</p>
        ${review.images.length > 0 ? `
          <div class="review-card-images">
            ${review.images.map(img => `<img src="${img}" alt="Review photo" loading="lazy" onclick="openPhotoModal(${review.id})">`).join('')}
          </div>
        ` : ''}
        <div class="review-card-footer">
          <span>${review.date}</span>
          <div class="review-card-actions">
            <button>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
              </svg>
              ${review.likes}
            </button>
            <button>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
              </svg>
              ${review.comments}
            </button>
          </div>
        </div>
      </div>
    `).join('');
  }

  // Load Trips
  async function loadTrips() {
    const grid = document.getElementById('trips-feed');
    
    try {
      const trips = await API.community.list();
      communityData.trips = trips;
      renderTrips(trips);
    } catch (err) {
      grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:30px;color:var(--color-error);">Lá»—i táº£i lá»‹ch trÃ¬nh: ${err.message}</div>`;
    }
  }

  function renderTrips(list) {
    const grid = document.getElementById('trips-feed');
    
    if (!list || list.length === 0) {
      grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:40px;color:var(--color-text-secondary);">ChÆ°a cÃ³ lá»‹ch trÃ¬nh nÃ o Ä‘Æ°á»£c chia sáº».</div>`;
      return;
    }

    grid.innerHTML = list.map(item => `
      <article class="community-card" style="border-radius:26px;overflow:hidden;">
        <div style="position:relative;height:220px;overflow:hidden;">
          <img src="${item.coverImage}" alt="${item.title}" loading="lazy" style="width:100%;height:100%;object-fit:cover;">
          <span class="badge badge-primary" style="position:absolute;top:12px;left:12px;backdrop-filter:blur(6px);">
            ${item.duration} ngÃ y â€¢ ${window.formatVND(item.totalBudget)}
          </span>
        </div>
        <div style="padding:20px;">
          <div style="display:flex;align-items:center;gap:12px;margin-bottom:16px;">
            <div class="avatar" style="width:40px;height:40px;background:var(--color-primary);color:#fff;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:700;">${item.userAvatar || 'U'}</div>
            <div>
              <div style="font-size:14px;font-weight:600;">${item.userName}</div>
              <div style="font-size:12px;color:var(--color-text-secondary);">${window.formatDateVN(item.createdAt)}</div>
            </div>
          </div>
          <h3 style="font-size:18px;font-weight:700;margin-bottom:12px;">${item.title}</h3>
          <p style="font-size:14px;color:var(--color-text-secondary);margin-bottom:16px;line-height:1.6;">${item.description || 'HÃ nh trÃ¬nh tuyá»‡t vá»i...'}</p>
          <div style="display:flex;gap:8px;margin-bottom:16px;">
            <button class="btn btn-secondary btn-sm" onclick="copyTrip(${item.id})" style="flex:1;">Sao chÃ©p</button>
            <a href="/planner.html" class="btn btn-primary btn-sm" style="flex:1;">TÃ¹y chá»‰nh AI</a>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;padding-top:16px;border-top:1px solid var(--color-border);font-size:13px;color:var(--color-text-secondary);">
            <span>â¤ï¸ ${item.likes || 120}</span>
            <span>ðŸ‘ï¸ ${item.views || 450} lÆ°á»£t xem</span>
          </div>
        </div>
      </article>
    `).join('');
  }

  // Photo Modal
  window.openPhotoModal = function(photoId) {
    const photo = communityData.photos.find(p => p.id === photoId);
    if (!photo) return;
    
    document.getElementById('modal-photo-img').src = photo.src;
    document.getElementById('modal-photo-avatar').textContent = photo.authorInitial;
    document.getElementById('modal-photo-author').textContent = photo.author;
    document.getElementById('modal-photo-location').textContent = photo.location;
    document.getElementById('modal-photo-caption').textContent = photo.caption;
    document.getElementById('modal-photo-likes').textContent = photo.likes;
    document.getElementById('modal-photo-date').textContent = window.formatRelativeTime(photo.date);
    
    window.modal?.open('photo-detail-modal');
  };

  // Copy Trip
  window.copyTrip = function(id) {
    window.toast?.success('ÄÃ£ sao chÃ©p lá»‹ch trÃ¬nh vÃ o chuyáº¿n Ä‘i cá»§a báº¡n!');
    setTimeout(() => {
      window.location.href = '/my-trips.html';
    }, 800);
  };

  // Filter Content
  function filterContent(filter) {
    // TODO: Implement filtering logic based on selected filter
    console.log('Filter:', filter);
  }

  // Search
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      const query = e.target.value.toLowerCase();
      // TODO: Implement search across all tabs
      console.log('Search:', query);
    });
  }

  // Load initial content
  loadPhotos();
});


  // Function to protect all interactive elements on the page
  function protectPageInteractions() {
    const selectors = [
      '.photo-gallery-item',
      '.community-tab',
      '.chip',
      'button',
      'input',
      'select',
      'a[href]:not([href="#"])',
      '.btn',
      '[onclick]',
      '.review-card',
      '.community-card'
    ];
    
    selectors.forEach(selector => {
      const elements = document.querySelectorAll(selector);
      elements.forEach(el => {
        el.addEventListener('click', function(e) {
          if (!window.AuthGuard || !window.AuthGuard.isLoggedIn()) {
            e.preventDefault();
            e.stopPropagation();
            window.AuthGuard.showLoginModal();
          }
        }, true);
        
        if (el.tagName === 'INPUT' || el.tagName === 'SELECT' || el.tagName === 'TEXTAREA') {
          el.addEventListener('focus', function(e) {
            if (!window.AuthGuard || !window.AuthGuard.isLoggedIn()) {
              e.preventDefault();
              this.blur();
              window.AuthGuard.showLoginModal();
            }
          });
        }
      });
    });
  }
