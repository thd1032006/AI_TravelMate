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
            <span>❤️ ${photo.likes}</span>
            <span>💬 ${photo.comments}</span>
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
    const locations = ['Đà Lạt', 'Hội An', 'Phú Quốc', 'Nha Trang', 'Sapa', 'Hạ Long', 'Đà Nẵng', 'Ninh Bình'];
    const captions = [
      'Hoàng hôn tuyệt đẹp 🌅',
      'Khoảnh khắc đáng nhớ 📸',
      'Thiên đường có thật! 🏝️',
      'Bình minh thơ mộng 🌄',
      'Check-in cực chất! ✨',
      'Món ăn ngon khó cưỡng 🍜',
      'Phong cảnh tuyệt vời 🌸',
      'Trải nghiệm tuyệt vời! 🎉'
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
        author: 'Nguyễn Minh',
        avatar: 'NM',
        destination: 'Đà Lạt, Lâm Đồng',
        rating: 5,
        title: 'Đà Lạt mùa hoa dã quỳ tuyệt đẹp',
        content: 'Chuyến đi Đà Lạt lần này thực sự tuyệt vời! Thời tiết mát mẻ, hoa dã quỳ nở rộ khắp nơi. Chúng tôi đã check-in ở nhiều điểm đẹp như đồi chè Cầu Đất, thác Datanla, và thưởng thức các món ăn ngon tại chợ đêm. Homestay view đẹp, giá cả hợp lý. Rất recommend cho ai muốn nghỉ dưỡng!',
        images: [
          'https://images.unsplash.com/photo-1573407781507-82536b4c2746?w=400&q=80',
          'https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=400&q=80'
        ],
        date: '3 ngày trước',
        likes: 245,
        comments: 42
      },
      {
        id: 2,
        author: 'Thu Hương',
        avatar: 'TH',
        destination: 'Phú Quốc, Kiên Giang',
        rating: 5,
        title: 'Thiên đường biển đảo Phú Quốc',
        content: 'Phú Quốc xứng đáng là Maldives của Việt Nam! Biển xanh trong, cát trắng mịn, hoàng hôn cực kỳ lãng mạn. Tụi mình thuê xe máy tự do khám phá từ bắc đến nam đảo. Đặc biệt thích khu vực Bãi Sao và Safari. Hải sản tươi ngon và giá cả ok.',
        images: [
          'https://images.unsplash.com/photo-1528127269322-539801943592?w=400&q=80',
          'https://images.unsplash.com/photo-1559628376-f3fe5f782a2e?w=400&q=80',
          'https://images.unsplash.com/photo-1506197603052-3cc9c3a201bd?w=400&q=80'
        ],
        date: '1 tuần trước',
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
              <p>📍 ${review.destination}</p>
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
      grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:30px;color:var(--color-error);">Lỗi tải lịch trình: ${err.message}</div>`;
    }
  }

  function renderTrips(list) {
    const grid = document.getElementById('trips-feed');
    
    if (!list || list.length === 0) {
      grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:40px;color:var(--color-text-secondary);">Chưa có lịch trình nào được chia sẻ.</div>`;
      return;
    }

    grid.innerHTML = list.map(item => `
      <article class="community-card" style="border-radius:26px;overflow:hidden;">
        <div style="position:relative;height:220px;overflow:hidden;">
          <img src="${item.coverImage}" alt="${item.title}" loading="lazy" style="width:100%;height:100%;object-fit:cover;">
          <span class="badge badge-primary" style="position:absolute;top:12px;left:12px;backdrop-filter:blur(6px);">
            ${item.duration} ngày • ${window.formatVND(item.totalBudget)}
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
          <p style="font-size:14px;color:var(--color-text-secondary);margin-bottom:16px;line-height:1.6;">${item.description || 'Hành trình tuyệt vời...'}</p>
          <div style="display:flex;gap:8px;margin-bottom:16px;">
            <button class="btn btn-secondary btn-sm" onclick="copyTrip(${item.id})" style="flex:1;">Sao chép</button>
            <a href="/planner.html" class="btn btn-primary btn-sm" style="flex:1;">Tùy chỉnh AI</a>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;padding-top:16px;border-top:1px solid var(--color-border);font-size:13px;color:var(--color-text-secondary);">
            <span>❤️ ${item.likes || 120}</span>
            <span>👁️ ${item.views || 450} lượt xem</span>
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
    window.toast?.success('Đã sao chép lịch trình vào chuyến đi của bạn!');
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
