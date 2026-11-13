/**
 * AI TravelMate - Admin Panel Logic
 */

document.addEventListener('DOMContentLoaded', async () => {
  const navItems = document.querySelectorAll('.admin-nav-item');
  const tabContents = document.querySelectorAll('.admin-tab-content');

  // Tab switching
  navItems.forEach(item => {
    item.addEventListener('click', () => {
      navItems.forEach(n => n.classList.remove('active'));
      tabContents.forEach(c => {
        c.style.display = 'none';
        c.classList.remove('active');
      });

      item.classList.add('active');
      const targetId = item.dataset.tab;
      const targetContent = document.getElementById(targetId);
      if (targetContent) {
        targetContent.style.display = 'block';
        targetContent.classList.add('active');
      }
    });
  });

  // Populate Destinations Table
  const destTbody = document.getElementById('admin-dest-tbody');
  if (destTbody) {
    try {
      const list = await API.destinations.list();
      destTbody.innerHTML = list.map(d => `
        <tr>
          <td>#${d.id}</td>
          <td><strong>${d.name}</strong></td>
          <td>${d.location}</td>
          <td><span class="badge" style="font-size:11px;">${d.category}</span></td>
          <td>⭐ ${d.rating} (${d.reviewCount})</td>
          <td><code style="font-size:11px;">${d.lat ? `${d.lat.toFixed(2)}, ${d.lng.toFixed(2)}` : 'Chưa có'}</code></td>
          <td><span class="badge-status active">Đã xác minh</span></td>
        </tr>
      `).join('');
    } catch (err) {
      destTbody.innerHTML = `<tr><td colspan="7" style="color:var(--color-error);text-align:center;">Lỗi tải điểm đến: ${err.message}</td></tr>`;
    }
  }
});

