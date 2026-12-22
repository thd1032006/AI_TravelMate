(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const defaultCover = '/images/2027/ha-giang.webp';

  window.renderProfileIdentity = user => {
    const name = user.display_name || user.name;
    $('prof-display-name').textContent = name;
    $('prof-location').hidden = !user.city;
    $('prof-location').querySelector('span').textContent = user.city || '';
    const portrait = $('prof-avatar-badge');
    const initial = name[0]?.toUpperCase() || 'T';
    portrait.textContent = initial;
    if (/^\/(?:api\/auth\/photos|uploads|images)\/[\w./-]+$/.test(user.avatar)) {
      const image = new Image();
      image.alt = '';
      image.onerror = () => { portrait.textContent = initial; };
      image.src = user.avatar;
      portrait.replaceChildren(image);
    }
    const cover = $('profile-landscape');
    cover.onerror = () => { cover.onerror = null; cover.src = defaultCover; };
    cover.src = user.cover_image || defaultCover;
    cover.style.objectPosition = `${user.cover_position}% ${user.cover_position}%`;
  };

  async function publicProfile() {
    const id = new URLSearchParams(location.search).get('id');
    try {
      if (!/^\d+$/.test(id)) throw Error('Liên kết không hợp lệ.');
      const {data} = await API.request('/auth/profiles/'+id);
      window.renderProfileIdentity(data);
      $('public-title').textContent = 'Giới thiệu';
      $('public-bio').textContent = data.bio || 'Thành viên chưa viết lời giới thiệu.';
      for (const [title,value] of [['Phong cách du lịch',data.travel_style],['Sở thích',data.interests.join(', ')]]) {
        if (!value) continue;
        const term = document.createElement('dt');
        const detail = document.createElement('dd');
        term.textContent = title;
        detail.textContent = value;
        $('public-info').append(term,detail);
      }
    } catch (err) {
      $('public-title').textContent = err.status === 404 ? 'Hồ sơ này không công khai hoặc không còn tồn tại.' : 'Không thể tải hồ sơ. Hãy thử lại sau.';
      $('prof-avatar-badge').textContent = 'T';
    }
  }
  if ($('public-title')) publicProfile();
})();
