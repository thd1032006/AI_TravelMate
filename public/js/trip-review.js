/* global API */
(() => {
  'use strict';

  function inferTripCategory(trip) {
    const raw = [
      ...(Array.isArray(trip?.interests) ? trip.interests : []),
      ...(Array.isArray(trip?.travelStyles) ? trip.travelStyles : []),
      trip?.travelStyle || ''
    ].join(' ').toLowerCase();
    if (/biển|đảo|sea/.test(raw)) return 'SEA';
    if (/núi|cao nguyên|trek|mou/.test(raw)) return 'MOU';
    if (/sinh thái|thiên nhiên|eco/.test(raw)) return 'ECO';
    if (/ẩm thực|chợ đêm|đô thị|urb/.test(raw)) return 'URB';
    if (/sông nước|miền quê|riv/.test(raw)) return 'RIV';
    if (/tâm linh|chùa|đền|spi/.test(raw)) return 'SPI';
    if (/làng nghề|thủ công|cra/.test(raw)) return 'CRA';
    return 'HER';
  }

  function buildTripDaySummary(trip) {
    const lines = [];
    const dur = trip?.duration || trip?.days?.length || 1;
    lines.push(`Hành trình: ${trip?.destination || trip?.title || 'Chuyến đi'} (${dur} ngày)`);
    lines.push('');
    for (const day of (trip?.days || [])) {
      const stops = (day.activities || [])
        .filter(a => !['food', 'an_uong', 'dining', 'restaurant', 'meal'].includes(String(a.type || '').toLowerCase()))
        .map(a => a.title || a.place)
        .filter(Boolean);
      const activities = stops.length ? stops.join(' → ') : 'Tham quan & nghỉ ngơi tự do';
      const limit = Math.max(12, Math.floor(4500 / dur) - 12);
      lines.push(`Ngày ${day.day}: ${activities.length > limit ? activities.slice(0, limit) + '…' : activities}`);
    }
    lines.push('');
    lines.push('Cảm nhận & kinh nghiệm nổi bật của chuyến đi:');
    return lines.join('\n').trim();
  }

  function mount(prefix, onSuccess) {
    const dialog = document.getElementById(prefix + '-modal');
    const field = name => document.getElementById(prefix + '-' + name);
    const stars = [1, 2, 3, 4, 5].map(n => `
      <label><input type="radio" name="rating" value="${n}" aria-label="${n} sao" required>
        <i class="fa-solid fa-star" aria-hidden="true"></i></label>`).join('');
    dialog.innerHTML = `
      <form id="${prefix}-form" novalidate>
        <header>
          <div><h2 id="${prefix}-heading">Đánh giá &amp; chia sẻ</h2>
            <p id="${prefix}-meta"></p></div>
          <button type="button" id="${prefix}-close" aria-label="Đóng" class="btn btn-ghost"><i class="fa-solid fa-xmark"></i></button>
        </header>
        <div class="share-fields">
          <label id="${prefix}-confirm-wrap" hidden>Xác nhận tỉnh/thành đã chọn
            <select id="${prefix}-confirm" class="form-select"></select>
          </label>
          <fieldset>
            <legend>Chuyến đi của bạn thế nào?</legend>
            <div class="comm-star-picker">${stars}<output>Chọn số sao</output></div>
          </fieldset>
          <label>Tiêu đề bài viết
            <input class="form-input" id="${prefix}-title" maxlength="160" required>
          </label>
          <label>Chủ đề
            <select class="form-select" id="${prefix}-category" required>
              <option value="HER">Di sản &amp; Văn hóa</option>
              <option value="SEA">Biển đảo</option>
              <option value="MOU">Núi rừng &amp; Cao nguyên</option>
              <option value="ECO">Sinh thái &amp; Thiên nhiên</option>
              <option value="URB">Đô thị &amp; Ẩm thực</option>
              <option value="RIV">Sông nước &amp; Miền quê</option>
              <option value="SPI">Tâm linh</option>
              <option value="CRA">Làng nghề</option>
            </select>
          </label>
          <p>Bài viết và ảnh sẽ hiển thị công khai khi được duyệt. Quyền riêng tư của chuyến gốc được giữ nguyên.</p>
          <label class="share-copy">
            <input type="checkbox" id="${prefix}-copy">
            Cho phép sao chép lịch trình theo ngày từ bài này, không gồm ghi chú riêng.
          </label>
          <label>Cảm nhận và lịch trình từng ngày
            <textarea class="form-input" id="${prefix}-content" rows="5" minlength="10" maxlength="5000" required></textarea>
          </label>
          <label>Ảnh của bạn (tối đa 10 ảnh, mỗi ảnh 5 MB)
            <input type="file" multiple id="${prefix}-photo" accept="image/jpeg,image/png,image/webp,image/gif">
          </label>
        </div>
        <footer>
          <p id="${prefix}-feedback" role="status"></p>
          <button type="button" id="${prefix}-cancel" class="btn btn-secondary">Hủy</button>
          <button type="submit" id="${prefix}-submit" class="btn btn-primary">Đăng bài</button>
        </footer>
      </form>`;
    const form = field('form');
    const feedback = field('feedback');
    let trip, requestId, uploaded, sending = false;
    const viewport = window.visualViewport;
    const fitKeyboard = () => {
      if (!viewport) return;
      dialog.style.setProperty('--share-height', viewport.height + 'px');
      dialog.style.bottom = (window.innerHeight - viewport.height - viewport.offsetTop) + 'px';
      dialog.style.top = viewport.offsetTop + 'px';
    };
    dialog.onclose = () => viewport?.removeEventListener('resize', fitKeyboard);
    field('close').onclick = field('cancel').onclick = () => dialog.close();
    dialog.oncancel = event => { if (sending) event.preventDefault(); };
    field('photo').onchange = () => { uploaded = new Map(); };
    form.onchange = () => {
      const rating = Number(form.elements.rating.value);
      form.querySelector('output').value = rating ? rating + '/5 sao' : 'Chọn số sao';
      form.querySelectorAll('[name=rating]').forEach(radio => {
        radio.parentElement.classList.toggle('active', Number(radio.value) <= rating);
      });
      feedback.textContent = '';
    };
    async function uploadPhoto(file) {
      if (!uploaded.has(file)) {
        if (!/^image\/(jpeg|png|webp|gif)$/.test(file.type) || file.size > 5 * 1024 * 1024) {
          throw new Error('Chọn ảnh JPEG, PNG, WebP hoặc GIF tối đa 5 MB.');
        }
        const data = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onerror = () => reject(new Error('Không đọc được ảnh.'));
          reader.onload = () => resolve(reader.result);
          reader.readAsDataURL(file);
        });
        const result = await API.upload.image(data);
        if (!result?.success || !result.url) throw new Error('Không tải được ảnh.');
        uploaded.set(file,result.url);
      }
      return uploaded.get(file);
    }

    form.onsubmit = async event => {
      event.preventDefault();
      if (sending || !dialog.open) return;
      const title = field('title').value.trim();
      const content = field('content').value.trim();
      const rating = Number(form.elements.rating.value);
      function warn(message, target) {
        feedback.textContent = message;
        target.focus();
      }
      const confirmation = Number(field('confirm').value);
      if (trip.reviewContext.needsConfirmation && !confirmation) {
        return warn('Xác nhận tỉnh/thành hoặc cập nhật điểm đến trong lịch trình.',field('confirm'));
      }
      const files = Array.from(field('photo').files);
      if (files.length > 10) return warn('Chọn tối đa 10 ảnh.',field('photo'));
      if (!rating) return warn('Hãy chọn từ 1 đến 5 sao.', form.querySelector('[name=rating]'));
      if (!title) return warn('Hãy nhập tiêu đề.', field('title'));
      if (content.length < 10 || content.length > 5000) return warn('Nhập nội dung từ 10 đến 5.000 ký tự.', field('content'));
      const payload = {
        postType: 'trip', tripId: trip.id, expectedVersion: trip.version, requestId, confirmDestinationId: confirmation || undefined,
        title, category: field('category').value, content, rating, allowCopy: field('copy').checked
      };
      sending = true;
      feedback.textContent = 'Đang đăng bài…';
      for (const control of form.elements) control.disabled = true;
      try {
        payload.images = [];
        for (const file of files) payload.images.push(await uploadPhoto(file));
        const result = await API.community.create(payload);
        if (!result?.success) throw new Error(result?.error || 'Chưa đăng được bài.');
        const published = !result.requiresApproval && (result.moderationStatus || result.data?.status) === 'published';
        dialog.close();
        onSuccess(published ? 'Bài viết đã hiển thị trên Cộng đồng.' : 'Bài viết chờ được phê duyệt');
      } catch (error) {
        feedback.textContent = error.message || 'Chưa gửi được. Hãy thử lại.';
        API.showExistingPost(error, feedback);
      } finally {
        for (const control of form.elements) control.disabled = false;
        sending = false;
      }
    };
    return data => {
      if (!data || data.status !== 'completed' || data.isOwner === false || sending || dialog.open) return;
      trip = data;
      requestId = crypto.randomUUID();
      uploaded = new Map();
      form.reset();
      form.onchange();
      const {destinations,choices,needsConfirmation} = data.reviewContext;
      field('confirm-wrap').hidden = !needsConfirmation;
      field('confirm-wrap').style.display = needsConfirmation ? '' : 'none';
      field('confirm').replaceChildren(new Option('Chọn điểm đến',''),...choices.map(d => new Option(d.name,d.id)));
      const showProvinces = () => {
        const names = [...new Set([...destinations,...choices.filter(d => d.id === Number(field('confirm').value))].map(d => d.name))];
        field('heading').textContent = 'Đánh giá chuyến đi đến ' + (names.join(' → ') || data.destination);
        field('meta').textContent = names.length ? 'Sau khi duyệt, bài sẽ xuất hiện tại ' + names.join(', ') + ' · ' + data.duration + ' ngày'
          : 'Hãy xác nhận điểm đến trong lịch trình trước khi đăng.';
      };
      field('confirm').onchange = showProvinces;
      showProvinces();
      field('title').value = (data.title || 'Trải nghiệm ' + data.destination).slice(0,160);
      field('category').value = inferTripCategory(data);
      field('content').value = buildTripDaySummary(data);
      dialog.showModal();
      viewport?.addEventListener('resize', fitKeyboard);
      fitKeyboard();
      dialog.querySelector('.share-fields').scrollTop = 0;
    };
  }
  window.TripReview = { mount };
})();
