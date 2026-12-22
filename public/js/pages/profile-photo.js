'use strict';

window.setupProfilePhotos = function (getOwner, onSave) {
  const $ = id => document.getElementById(id);
  const dialog = $('photo-dialog');
  const fileInput = $('photo-file');
  const drop = $('photo-drop');
  const preview = $('photo-preview');
  const frame = preview.querySelector('.photo-frame');
  const image = $('photo-image');
  const error = $('photo-error');
  const save = $('save-photo');
  const remove = $('delete-photo');
  const focus = $('cover-focus');
  const x = $('axis-x'), y = $('axis-y'), zoom = $('zoom');
  let kind, selected, drag, sequence = 0, busy = false;
  const current = () => kind === 'cover' ? getOwner().cover_image : getOwner().avatar;
  const position = () => ({ x:+x.value, y:+y.value, zoom:+zoom.value });

  // Preview both common crops of the saved panorama without keeping an original upload.
  function renderCoverSample(canvas,crop) {
    if (!image.naturalWidth) return;
    const width = Math.min(image.naturalWidth,image.naturalHeight*3)/crop.zoom;
    const height = width/3;
    const scale = Math.max(canvas.width/width,canvas.height/height);
    const left = (image.naturalWidth-width)*crop.x/100 + (width-canvas.width/scale)*focus.value/100;
    const top = (image.naturalHeight-height)*crop.y/100 + (height-canvas.height/scale)*focus.value/100;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(image,left,top,canvas.width/scale,canvas.height/scale,0,0,canvas.width,canvas.height);
  }

  function redraw() {
    const crop = position();
    const scale = Math.max(frame.clientWidth/image.naturalWidth,frame.clientHeight/image.naturalHeight)*crop.zoom;
    if (!Number.isFinite(scale)) return;
    const width = image.naturalWidth*scale, height = image.naturalHeight*scale;
    Object.assign(image.style, {
      width:width+'px', height:height+'px',
      left:(frame.clientWidth-width)*crop.x/100+'px',
      top:(frame.clientHeight-height)*crop.y/100+'px'
    });
    x.disabled = width-frame.clientWidth < 1;
    y.disabled = height-frame.clientHeight < 1;
    if (kind === 'cover') {
      renderCoverSample($('cover-mobile'),crop);
      renderCoverSample($('cover-desktop'),crop);
    }
    save.disabled = busy || !selected && (kind !== 'cover' || +focus.value === getOwner().cover_position);
  }
  function defaults() { x.value = y.value = '50'; zoom.value = '1'; }
  function open(type) {
    kind = type;
    preview.dataset.kind = kind;
    defaults();
    focus.value = getOwner().cover_position;
    $('photo-title').textContent = type === 'cover' ? 'Thay đổi ảnh bìa' : 'Thay ảnh đại diện';
    $('cover-options').hidden = $('focus-label').hidden = type !== 'cover';
    error.textContent = '';
    fileInput.value = '';
    selected = null;
    remove.hidden = !current() || current().length === 1;
    save.disabled = true;
    preview.hidden = true;
    dialog.showModal();
    if (type === 'cover' && current()) {
      image.src = current();
      preview.hidden = false;
      for (const input of [x,y,zoom]) input.parentElement.hidden = true;
      preview.querySelector('p').textContent = 'Điều chỉnh tiêu điểm hoặc chọn ảnh mới để cắt.';
    }
  }
  $('change-avatar').onclick = () => open('avatar');
  $('change-cover').onclick = () => open('cover');
  $('close-photo').onclick = () => dialog.close();
  dialog.addEventListener('cancel',event => { if (busy) event.preventDefault(); });
  dialog.addEventListener('close',() => {
    sequence++;
    image.removeAttribute('src');
    selected = null;
  });

  function readPhoto(file) {
    return new Promise((resolve,reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => resolve(reader.result);
      reader.readAsDataURL(file);
    });
  }
  async function choose(file) {
    if (!file || busy) return;
    const ticket = ++sequence;
    error.textContent = '';
    save.disabled = true;
    try {
      if (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size>5242880)
        throw Error('Chọn tệp JPEG, PNG hoặc WebP tối đa 5 MB.');
      const src = await readPhoto(file);
      const test = new Image();
      test.src = src;
      await test.decode();
      if (test.naturalWidth*test.naturalHeight>32000000 || Math.max(test.naturalWidth,test.naturalHeight)>10000)
        throw Error('Ảnh quá lớn. Hãy dùng ảnh tối đa 32 megapixel và 10.000 pixel mỗi chiều.');
      if (sequence !== ticket || !dialog.open) return;
      defaults();
      selected = src;
      image.src = src;
      preview.hidden = false;
      for (const input of [x,y,zoom]) input.parentElement.hidden = false;
      preview.querySelector('p').textContent = 'Kéo ảnh để căn chỉnh hoặc dùng các thanh trượt.';
      focus.value = '50';
      save.disabled = false;
    } catch (err) {
      if (sequence !== ticket) return;
      error.textContent = err instanceof DOMException ? 'Không đọc được ảnh. Hãy chọn ảnh khác.' : err.message;
      save.disabled = !selected;
    }
  }
  for (const [slug,label] of [['sa-pa','Sa Pa'],['ninh-binh','Ninh Bình'],['ha-long','Hạ Long'],['phu-quoc','Phú Quốc']]) {
    const button = document.createElement('button');
    button.type = 'button';
    const thumbnail = new Image();
    thumbnail.alt = label;
    thumbnail.loading = 'lazy';
    thumbnail.src = '/images/2027/'+slug+'-sm.webp';
    button.append(thumbnail);
    button.onclick = async () => {
      const ticket = ++sequence;
      try {
        const file = await fetch('/images/2027/'+slug+'.webp').then(r=>r.blob());
        if (ticket === sequence) await choose(file);
      } catch { error.textContent = 'Không tải được ảnh mẫu. Vui lòng thử lại.'; }
    };
    $('cover-choices').append(button);
  }
  drop.onclick = () => fileInput.click();
  fileInput.onchange = () => { choose(fileInput.files[0]); fileInput.value = ''; };
  drop.ondragover = event => { event.preventDefault(); drop.classList.add('drag'); };
  drop.ondragleave = () => drop.classList.remove('drag');
  drop.ondrop = event => { event.preventDefault(); drop.classList.remove('drag'); choose(event.dataTransfer.files[0]); };
  image.onload = redraw;
  new ResizeObserver(() => { if (dialog.open && !preview.hidden) redraw(); }).observe(frame);
  preview.addEventListener('input',redraw);
  frame.onpointerdown = event => {
    if (!selected || busy) return;
    drag = { x:+x.value, y:+y.value, left:event.clientX, top:event.clientY };
    frame.setPointerCapture(event.pointerId);
  };
  frame.onpointermove = event => {
    if (!drag || !frame.hasPointerCapture(event.pointerId)) return;
    if (!x.disabled) x.value = drag.x-(event.clientX-drag.left)*100/(image.offsetWidth-frame.clientWidth);
    if (!y.disabled) y.value = drag.y-(event.clientY-drag.top)*100/(image.offsetHeight-frame.clientHeight);
    redraw();
  };
  frame.onlostpointercapture = () => { drag = null; };

  async function commit(deleting) {
    if (busy) return;
    if (deleting && !window.confirm('Xóa ảnh hiện tại và khôi phục ảnh mặc định?')) return;
    busy = true;
    sequence++;
    error.textContent = '';
    const payload = selected ? { image:selected, crop:position(), position:+focus.value } : { cover_position:+focus.value };
    const path = '/auth/profile' + (deleting || selected ? '/'+kind : '');
    save.textContent = 'Đang lưu…';
    $('photo-form').inert = true;
    try {
      const result = await API.request(path, {
        method:deleting ? 'DELETE' : 'PUT',
        headers:{ 'X-Profile-Owner': String(getOwner().id) },
        body:deleting ? undefined : JSON.stringify(payload)
      });
      onSave(result.data);
      dialog.close();
      window.appAlert?.(deleting ? 'Đã khôi phục ảnh mặc định.' : 'Đã lưu ảnh.','success');
    } catch (err) {
      error.textContent = err.status ? err.message : 'Không lưu được ảnh. Hãy kiểm tra kết nối rồi thử lại.';
    } finally {
      busy = false;
      $('photo-form').inert = false;
      save.textContent = 'Lưu ảnh';
    }
  }
  $('photo-form').onsubmit = event => { event.preventDefault(); if (!save.disabled) commit(false); };
  remove.onclick = () => commit(true);
};
