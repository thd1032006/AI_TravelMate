/* global API */

window.TravelItinerary = (() => {
  const periods = { all: 'Cả ngày', morning: 'Buổi sáng', afternoon: 'Buổi chiều', evening: 'Buổi tối' };
  const operations = { activity: 'Đổi hoạt động', budget: 'Giảm ngân sách', indoor: 'Đổi sang điểm trong nhà' };

  function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text != null) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function feedback(node, message = '', error = false) {
    node.textContent = message;
    node.dataset.error = String(error);
  }

  function estimatedTotal(days) {
    return days.reduce((total, day) => total + (day.activities || [])
      .reduce((sum, activity) => sum + (Number(activity.estimatedCost) || 0), 0), 0);
  }

  function planDays(plan) {
    if (!plan) return [];
    if (plan.days?.length) return plan.days;
    const count = Math.max(1, Math.min(14, Number(plan.duration) || 1));
    const start = Date.parse(plan.startDate || '');
    return Array.from({ length: count }, (_, index) => ({
      day: index + 1,
      date: Number.isFinite(start) ? new Date(start + index * 86400000).toISOString().slice(0, 10) : null,
      activities: []
    }));
  }

  function newRequestId() {
    if (window.crypto.randomUUID) return window.crypto.randomUUID();
    return [...window.crypto.getRandomValues(new Uint8Array(16))]
      .map(byte => byte.toString(16).padStart(2, '0')).join('');
  }

  function currency(value) {
    return window.formatVND(Number(value) || 0);
  }

  function timeInMinutes(value) {
    const match = /^(\d{1,2}):(\d{2})/.exec(value || '');
    return match ? Number(match[1]) * 60 + Number(match[2]) : null;
  }

  function periodFor(activity) {
    const minutes = timeInMinutes(activity.time);
    if (activity.period) return activity.period;
    if (minutes == null) return '';
    if (minutes < 12 * 60) return 'morning';
    if (minutes < 18 * 60) return 'afternoon';
    return 'evening';
  }

  function withPlace(days, place, requestedDay) {
    const dayNumber = Number(requestedDay);
    const day = days.find((entry, index) => Number(entry.day || index + 1) === dayNumber);
    const name = place?.name?.trim();
    if (!name) throw new Error('Thiếu tên địa điểm.');
    if (!day) throw new Error(`Bản lịch chưa có ngày ${requestedDay}. Hãy chọn ngày khác.`);

    const activities = day.activities || [];
    if (activities.some(activity => (place.id != null && activity.placeId === place.id)
      || activity.place?.toLocaleLowerCase('vi') === name.toLocaleLowerCase('vi'))) {
      return days;
    }
    if (activities.length >= 12) throw new Error(`Ngày ${dayNumber} đã có 12 hoạt động. Hãy chọn ngày khác.`);

    const slot = [540, 600, 660, 840, 900, 960, 1080, 1140, 1200, 1260].find(start =>
      activities.every(activity => {
        const [from, until] = String(activity.time || '').split(/\s*[-–]\s*/);
        const first = timeInMinutes(from);
        return first == null || start + 30 <= first || start >= (timeInMinutes(until) ?? first + 60);
      })
    );
    if (slot == null) throw new Error(`Ngày ${dayNumber} đã kín lịch. Hãy chọn ngày khác.`);

    const toTime = minutes =>
      `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
    const activity = {
      time: toTime(slot),
      place: name,
      description: place.reason || place.area || 'Giờ ghé thăm dự kiến.',
      transport: 'Tự chọn',
      estimatedCost: 0,
      costUnknown: true,
      type: 'sightseeing',
      period: periodFor({ time: toTime(slot) })
    };
    const lat = place.latitude ?? place.lat;
    const lng = place.longitude ?? place.lng ?? place.lon;
    if (lat != null && lng != null && Number.isFinite(Number(lat)) && Number.isFinite(Number(lng))) {
      activity.lat = Number(lat);
      activity.lng = Number(lng);
    }
    if (place.id != null) activity.placeId = place.id;
    if (place.detailUrl || place.url) activity.url = place.detailUrl || place.url;
    return days.map(entry => entry === day
      ? { ...entry, activities: [...activities, activity].sort((a, b) => String(a.time || '').localeCompare(String(b.time || ''))) }
      : entry);
  }

  function listActivities(activities) {
    if (!activities.length) return element('p', 'Chưa có hoạt động.');
    const list = element('ul');
    for (const activity of activities) {
      const item = element('li');
      const name = activity.place || activity.title || 'Hoạt động';
      item.append(element('strong', [activity.time, name].filter(Boolean).join(' · ')));
      if (activity.manualActivity) {
        if (activity.isIntercityTransit) item.append(element('small',
          activity.transport+(activity.distanceMeters?' · '+(activity.distanceMeters/1000).toFixed(1)+' km đường chim bay':'')));
        else if (activity.address) item.append(element('small',activity.address));
        const incoming = activity.incomingRoute;
        if (incoming) {
          const how=incoming.scheduled ? 'Theo lịch trình' : incoming.manual ? 'Chuyển tiếp tự nhập' : (incoming.distance/1000).toFixed(1)+' km';
          item.prepend(element('small',how+' · '+incoming.minutes+' phút · Sớm nhất '+incoming.earliest));
        } else if (activity.transfer) item.prepend(element('small','Chuyển tiếp tự nhập · '+activity.transfer.minutes+' phút'));
        if (activity.notes) item.append(element('small',activity.notes));
        if (activity.imageUrl && /^(?:https?:\/\/|\/(?!\/))/i.test(activity.imageUrl)) {
          const photo=element('img');
          photo.src=activity.imageUrl;
          photo.alt=name;
          photo.width=120;
          item.append(photo);
        }
        list.append(item);
        continue;
      }
      const addrText = activity.address && String(activity.address).trim()
        ? String(activity.address).trim()
        : 'Chưa xác minh địa chỉ cụ thể';
      const addrRow = element('small');
      addrRow.innerHTML = '<i class="fa-solid fa-location-dot" aria-hidden="true"></i> ';
      addrRow.append(document.createTextNode(addrText));
      if (activity.googleMapsUrl && /^https:\/\/www\.google\.com\/maps\//.test(activity.googleMapsUrl)) {
        const gLink = element('a', ' · Mở Google Maps ↗');
        gLink.href = activity.googleMapsUrl;
        gLink.target = '_blank';
        gLink.rel = 'noopener noreferrer';
        addrRow.append(gLink);
      }
      item.append(addrRow);
      if (activity.mainDish) {
        const dishEl = element('small');
        dishEl.innerHTML = '<i class="fa-solid fa-utensils" aria-hidden="true"></i> ';
        dishEl.append(document.createTextNode(`Món chính: ${activity.mainDish}`));
        item.append(dishEl);
      }
      const details = localDetailsLink(activity.url);
      if (details) {
        const row = element('small');
        row.append(details);
        item.append(row);
      }
      if (activity.description) item.append(element('small', activity.description));
      const metaText = [periods[periodFor(activity)], activity.transport].filter(Boolean).join(' · ');
      if (metaText) item.append(element('small', metaText));
      list.append(item);
    }
    return list;
  }

  function safeSourceLink(source) {
    const url = typeof source === 'string' ? source : source?.url;
    if (!url) return null;
    try {
      const parsed = new URL(url, window.location.origin);
      if (!['http:', 'https:'].includes(parsed.protocol)) return null;
      const link = element('a', source?.name || 'Nguồn dự báo');
      link.href = parsed.href;
      return link;
    } catch {
      return null;
    }
  }

  function localDetailsLink(url) {
    if (!url) return null;
    try {
      const parsed = new URL(url, window.location.origin);
      if (parsed.origin !== window.location.origin || parsed.pathname !== '/destination-detail.html') return null;
      const link = element('a', 'Xem điểm đến');
      link.href = parsed.href;
      return link;
    } catch {
      return null;
    }
  }

  function renderWeather(plan) {
    const data = plan.weather;
    if (!data) return null;
    const section = element('section', null, 'itinerary-preview-card');
    section.append(element('h3', 'Thời tiết chuyến đi'));
    if (data.place?.name) section.append(element('p', data.place.name));
    if (data.place?.approximate) section.append(element('small', data.place.coordinateLabel || 'Dự báo theo vị trí gần điểm đến.'));
    const forecast = data.days || data.forecast || [];
    const days = Array.isArray(forecast) ? forecast : [];
    if (data.message) section.append(element('p', data.message));
    const list = element('ul');
    for (const day of days) {
      const min = day.low ?? day.min ?? day.temperatureMin;
      const max = day.high ?? day.max ?? day.temperatureMax;
      const rain = day.rainChance ?? day.rainProbability ?? day.precipitationProbability;
      const temperature = min != null && max != null ? `${min}–${max} °C` : '';
      list.append(element('li', [
        window.formatDateVN(day.date), day.description, temperature,
        rain != null ? `khả năng mưa ${rain}%` : ''
      ].filter(Boolean).join(' · ')));
    }
    if (days.length) section.append(list);
    else if (!data.message) section.append(element('p', 'Chưa có dự báo cho những ngày đã chọn.'));
    const source = safeSourceLink(data.source);
    if (source) section.append(source);
    if (data.fetchedAt) {
      section.append(element('small', `Lấy lúc ${new Date(data.fetchedAt).toLocaleString('vi-VN', {
        timeZone: data.timeZone || data.timezone || 'Asia/Ho_Chi_Minh'
      })}`));
    }
    return section;
  }

  function renderPlan(container, plan) {
    const planTitle = String(plan.destination || '').trim();
    const summary = element('section', null, 'itinerary-preview-card');
    summary.append(element('h3', plan.title || planTitle));
    const route = [plan.startingLocation, planTitle].filter(Boolean).join(' → ');
    if (plan.title && route) summary.append(element('p', route));
    const budget = Number(plan.totalBudget) || 0;
    if (budget > 0) {
      summary.append(element('p', `Ngân sách đã chọn: ${currency(budget)}`));
      if (plan.budgetUnit === 'per_person') summary.append(element('small', `Ngân sách mỗi người: ${currency(plan.budget)}`));
    }
    const notes = [...(plan.assumptions || [])];
    if (notes.length) {
      const list = element('ul');
      notes.forEach(note => list.append(element('li', note)));
      summary.append(list);
    }
    const contents = [summary];
    const weather = renderWeather(plan);
    if (weather) contents.push(weather);
    for (const [index, day] of plan.days.entries()) {
      const card = element('section', null, 'itinerary-preview-card');
      const label = [`Ngày ${day.day || index + 1}`, day.date ? window.formatDateVN(day.date) : '', day.title]
        .filter(Boolean).join(' · ');
      card.append(element('h3', label), listActivities(day.activities || []));
      contents.push(card);
    }
    container.replaceChildren(...contents);
  }

  function field(labelText, input) {
    const label = element('label', labelText);
    label.append(input);
    return label;
  }

  function option(value, label) {
    const item = element('option', label);
    item.value = value;
    return item;
  }

  function button(label, className = 'btn btn-secondary btn-sm') {
    const node = element('button', label, className);
    node.type = 'button';
    return node;
  }

  function attachRevision(container, { getPlan, tripId, apply, onBusy }) {
    const controls = element('div', null, 'itinerary-preview-actions');
    const form = element('form', null, 'itinerary-revision-form');
    const heading = element('h3');
    const day = element('select', null, 'form-select');
    const period = element('select', null, 'form-select');
    const activity = element('select', null, 'form-select');
    const activityField = field('Hoạt động', activity);
    const instruction = element('textarea', null, 'form-textarea');
    instruction.rows = 2;
    instruction.maxLength = 700;
    const requestButton = button('Xem phương án', 'btn btn-primary btn-sm');
    requestButton.type = 'submit';
    const closeForm = button('Đóng');
    const status = element('p', '', 'itinerary-feedback');
    status.setAttribute('role', 'status');
    const change = element('div');
    form.hidden = true;

    const fields = element('div', null, 'itinerary-revision-fields');
    period.append(...Object.entries(periods).map(([key, label]) => option(key, label)));
    fields.append(field('Ngày điều chỉnh', day), field('Buổi', period), activityField);
    form.append(heading, fields, field('Yêu cầu cụ thể', instruction), status);
    const formActions = element('div', null, 'itinerary-preview-actions');
    formActions.append(requestButton, closeForm);
    form.append(formActions);
    container.replaceChildren(controls, form, change);

    let operation = 'activity';
    let pending = false;
    let requestedDay;

    function fillActivities() {
      const dayNumber = Number(day.value);
      const selected = activity.value;
      const days = getPlan()?.days || [];
      const items = days.find((item, index) => Number(item.day || index + 1) === dayNumber)?.activities || [];
      const options = [option('', 'Các hoạt động trong phạm vi đã chọn')];
      items.forEach((item, index) => {
        if (period.value === 'all' || period.value === periodFor(item)) {
          options.push(option(String(index), [item.time, item.place].filter(Boolean).join(' · ')));
        }
      });
      activity.replaceChildren(...options);
      if (options.some(item => item.value === selected)) activity.value = selected;
    }

    function setDay(selectedDay = day.value) {
      requestedDay = Number(selectedDay) || requestedDay;
      const days = getPlan()?.days || [];
      const choices = days.map((item, index) => {
        const number = item.day || index + 1;
        return option(String(number), `Ngày ${number}`);
      });
      day.replaceChildren(...choices);
      if (choices.some(item => Number(item.value) === requestedDay)) day.value = String(requestedDay);
      fillActivities();
    }

    function setBusy(value) {
      pending = value;
      [requestButton, closeForm, day, period, activity, instruction, ...controls.children].forEach(node => {
        node.disabled = value;
      });
      onBusy?.(value);
    }

    function cancelChange() {
      change.replaceChildren();
      form.hidden = true;
      feedback(status);
    }

    function preview(updated, sourceDays) {
      if (!updated?.revision || !Array.isArray(updated.days)) {
        throw new Error('Chưa nhận được bản xem trước thay đổi.');
      }
      const { revision } = updated;
      form.hidden = true;
      feedback(status);
      const box = element('section', null, 'itinerary-change-summary');
      const title = element('h3', `Xem trước thay đổi · Ngày ${revision.day} · ${periods[revision.period] || periods.all}`);
      title.tabIndex = -1;
      const reasonLine = revision.reason ? element('p', `Lý do: ${revision.reason}`) : null;
      const comparison = element('div', null, 'itinerary-change-columns');
      for (const [label, activities] of [['Lịch hiện tại', revision.before], ['Phương án mới', revision.after]]) {
        const column = element('div');
        column.append(element('h4', label), listActivities(activities || []));
        comparison.append(column);
      }
      const state = element('p', '', 'itinerary-feedback');
      state.setAttribute('role', 'status');
      const confirm = button(tripId ? 'Xác nhận lưu thay đổi' : 'Áp dụng vào bản nháp', 'btn btn-primary btn-sm');
      const discard = button('Bỏ phương án');
      const actions = element('div', null, 'itinerary-preview-actions');
      actions.append(confirm, discard);
      if (reasonLine) box.append(title, reasonLine, comparison, state, actions);
      else box.append(title, comparison, state, actions);
      change.replaceChildren(box);
      title.focus();

      confirm.addEventListener('click', async () => {
        if (pending) return;
        setBusy(true);
        confirm.disabled = true;
        discard.disabled = true;
        feedback(state, tripId ? 'Đang lưu thay đổi…' : 'Đang cập nhật bản nháp…');
        try {
          if (sourceDays && getPlan()?.days !== sourceDays) {
            throw new Error('Lịch trình đã thay đổi. Hãy xem lại phương án theo lịch hiện tại.');
          }
          await apply(updated);
          cancelChange();
        } catch (error) {
          feedback(state, error.message || 'Chưa thể áp dụng thay đổi. Vui lòng thử lại.', true);
        } finally {
          setBusy(false);
          confirm.disabled = false;
          discard.disabled = false;
        }
      });
      discard.addEventListener('click', () => {
        cancelChange();
        controls.querySelector('button')?.focus();
      });
    }

    for (const [key, label] of Object.entries(operations)) {
      const action = button(label);
      action.addEventListener('click', () => {
        operation = key;
        cancelChange();
        heading.textContent = label;
        instruction.placeholder = key === 'budget'
          ? 'Ví dụ: Giảm 500.000 đồng cho cả đoàn.'
          : 'Ví dụ: Chọn nơi ít phải đi bộ.';
        instruction.value = '';
        activityField.hidden = key !== 'activity';
        setDay();
        form.hidden = false;
        day.focus();
      });
      controls.append(action);
    }

    day.addEventListener('change', () => setDay());
    period.addEventListener('change', fillActivities);
    closeForm.addEventListener('click', () => {
      cancelChange();
      controls.querySelector('button')?.focus();
    });
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (pending || !day.value) return;
      setBusy(true);
      feedback(status, 'Đang xây dựng phương án điều chỉnh…');
      try {
        const draft = tripId ? null : getPlan();
        const payload = {
          ...(tripId ? { tripId } : { draft }),
          day: Number(day.value), period: period.value, operation,
          instruction: instruction.value.trim() || operations[operation]
        };
        if (operation === 'activity' && activity.value !== '') payload.activityIndex = Number(activity.value);
        const response = await API.request('/trips/ai-revise', { method: 'POST', body: JSON.stringify(payload) });
        preview(response.data, draft?.days);
      } catch (error) {
        feedback(status, error.message || 'Chưa nhận được phương án điều chỉnh.', true);
      } finally {
        setBusy(false);
      }
    });

    return { setDay, preview, cancelChange };
  }

  return { element, feedback, estimatedTotal, planDays, newRequestId, withPlace, renderPlan, attachRevision };
})();
