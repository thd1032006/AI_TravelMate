/**
 * AI TravelMate - Admin Image Picker & Upload Modal
 * Allows admins to choose an image from device library (upload to /api/upload),
 * pick from previously uploaded server library (/api/upload/library), or paste a URL.
 */
(function (global) {
  'use strict';

  const ALLOWED_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
  const MAX_BYTES = 5 * 1024 * 1024;

  function escapeAttr(val) {
    return String(val || '')
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function safeImageSrc(url) {
    const trimmed = String(url || '').trim();
    if (!trimmed) return '';
    if (trimmed.startsWith('/uploads/') || trimmed.startsWith('/images/') || trimmed.startsWith('data:image/')) {
      return trimmed;
    }
    try {
      const parsed = new URL(trimmed, global.location.origin);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') return trimmed;
    } catch {}
    return '';
  }

  function readFileAsDataUrl(file) {
    if (!file) return Promise.reject(new Error('Không tìm thấy tệp ảnh.'));
    if (!ALLOWED_MIMES.has(file.type)) {
      return Promise.reject(new Error('Chỉ hỗ trợ ảnh định dạng JPEG, PNG, WebP hoặc GIF.'));
    }
    if (file.size > MAX_BYTES) {
      return Promise.reject(new Error('Kích thước ảnh vượt quá giới hạn 5 MB.'));
    }
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error('Không thể đọc tệp ảnh đã chọn.'));
      reader.readAsDataURL(file);
    });
  }

  function formatBytes(bytes) {
    if (!bytes) return '';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  function ensureModalStyles() {
    if (document.getElementById('admin-img-picker-styles')) return;
    const style = document.createElement('style');
    style.id = 'admin-img-picker-styles';
    style.textContent = `
      .aip-backdrop {
        position: fixed; inset: 0; z-index: 100050;
        background: rgba(15, 23, 42, 0.72);
        backdrop-filter: blur(6px);
        display: flex; align-items: center; justify-content: center;
        padding: 16px;
      }
      .aip-dialog {
        width: 100%; max-width: 680px; max-height: 90vh;
        display: flex; flex-direction: column;
        background: var(--color-surface, #1e293b);
        color: var(--color-text-primary, #f8fafc);
        border: 1px solid var(--color-border, #334155);
        border-radius: 20px;
        box-shadow: 0 24px 60px rgba(0, 0, 0, 0.45);
        overflow: hidden;
      }
      .aip-header {
        display: flex; align-items: center; justify-content: space-between;
        padding: 16px 20px; border-bottom: 1px solid var(--color-border, #334155);
      }
      .aip-header h3 { margin: 0; font-size: 17px; font-weight: 700; }
      .aip-close {
        background: none; border: none; color: var(--color-text-secondary, #94a3b8);
        font-size: 20px; cursor: pointer; padding: 4px 8px; border-radius: 8px;
      }
      .aip-close:hover { background: var(--color-surface-2, rgba(255,255,255,0.08)); }
      .aip-body {
        padding: 18px 20px; overflow-y: auto; display: flex; flex-direction: column; gap: 16px;
      }
      .aip-preview-row {
        display: grid; grid-template-columns: 200px minmax(0, 1fr); gap: 16px; align-items: stretch;
      }
      @media (max-width: 600px) { .aip-preview-row { grid-template-columns: 1fr; } }
      .aip-preview-box {
        height: 140px; border-radius: 12px; overflow: hidden;
        border: 1px solid var(--color-border, #334155);
        background: var(--color-surface-2, #0f172a);
        display: flex; align-items: center; justify-content: center;
      }
      .aip-preview-box img { width: 100%; height: 100%; object-fit: cover; display: block; }
      .aip-dropzone {
        border: 2px dashed var(--color-primary, #14b8a6);
        border-radius: 14px; padding: 16px; text-align: center;
        background: rgba(20, 184, 166, 0.06);
        display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px;
        cursor: pointer; transition: background 0.15s, border-color 0.15s;
      }
      .aip-dropzone.dragover { background: rgba(20, 184, 166, 0.16); border-color: #38bdf8; }
      .aip-status { font-size: 12.5px; min-height: 18px; color: var(--color-text-secondary, #94a3b8); }
      .aip-status.ok { color: #22c55e; }
      .aip-status.err { color: #f87171; }
      .aip-url-row { display: flex; flex-direction: column; gap: 6px; }
      .aip-url-row label { font-size: 12.5px; font-weight: 600; color: var(--color-text-secondary, #94a3b8); }
      .aip-url-input {
        width: 100%; padding: 9px 12px; border-radius: 10px; box-sizing: border-box;
        border: 1px solid var(--color-border, #334155);
        background: var(--color-surface-2, #0f172a);
        color: var(--color-text-primary, #f8fafc); font-size: 13px;
      }
      .aip-lib-header {
        display: flex; justify-content: space-between; align-items: center;
        font-size: 13px; font-weight: 700;
      }
      .aip-lib-grid {
        display: grid; grid-template-columns: repeat(auto-fill, minmax(105px, 1fr));
        gap: 10px; max-height: 220px; overflow-y: auto; padding: 2px;
      }
      .aip-lib-item {
        border: 2px solid var(--color-border, #334155); border-radius: 10px;
        overflow: hidden; cursor: pointer; padding: 0; background: var(--color-surface-2, #0f172a);
        display: flex; flex-direction: column; transition: border-color 0.15s, transform 0.12s;
      }
      .aip-lib-item:hover { border-color: var(--color-primary, #14b8a6); transform: translateY(-1px); }
      .aip-lib-item.active { border-color: #22c55e; box-shadow: 0 0 0 2px rgba(34, 197, 94, 0.35); }
      .aip-lib-item img { width: 100%; height: 76px; object-fit: cover; display: block; }
      .aip-lib-item span {
        font-size: 10px; padding: 4px 6px; color: var(--color-text-secondary, #94a3b8);
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis; width: 100%; box-sizing: border-box;
        text-align: left;
      }
      .aip-footer {
        display: flex; justify-content: flex-end; gap: 10px; padding: 14px 20px;
        border-top: 1px solid var(--color-border, #334155);
      }
    `;
    document.head.appendChild(style);
  }

  /**
   * Opens the interactive Admin Image Picker modal.
   * @param {object} options
   * @param {string} [options.title]
   * @param {string} [options.currentUrl]
   * @param {string} [options.defaultUrl]
   * @returns {Promise<string|null>} Selected/uploaded URL, or null if cancelled.
   */
  function openAdminImagePicker({
    title = 'Chọn hoặc tải ảnh lên',
    currentUrl = '',
    defaultUrl = ''
  } = {}) {
    ensureModalStyles();

    return new Promise((resolve) => {
      let selectedUrl = String(currentUrl || defaultUrl || '').trim();
      let isUploading = false;

      const backdrop = document.createElement('div');
      backdrop.className = 'aip-backdrop';
      backdrop.setAttribute('role', 'dialog');
      backdrop.setAttribute('aria-modal', 'true');

      backdrop.innerHTML = `
        <div class="aip-dialog">
          <div class="aip-header">
            <h3><i class="fa-regular fa-image" aria-hidden="true"></i> ${escapeAttr(title)}</h3>
            <button type="button" class="aip-close" aria-label="Đóng"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>
          </div>
          <div class="aip-body">
            <div class="aip-preview-row">
              <div class="aip-preview-box">
                <img id="aip-preview-img" alt="Xem trước ảnh" style="display:none;"/>
                <span id="aip-preview-empty" style="font-size:12px;color:var(--color-text-secondary,#94a3b8);">Chưa có ảnh xem trước</span>
              </div>
              <div class="aip-dropzone" id="aip-dropzone" tabindex="0">
                <div style="font-size:24px;color:var(--color-primary,#14b8a6);"><i class="fa-regular fa-folder-open" aria-hidden="true"></i></div>
                <div style="font-size:13.5px;font-weight:700;">Chọn ảnh từ máy / thư viện thiết bị</div>
                <div style="font-size:12px;color:var(--color-text-secondary,#94a3b8);">Kéo thả vào đây hoặc nhấn nút bên dưới (JPG, PNG, WebP, GIF ≤ 5 MB)</div>
                <button type="button" class="btn btn-primary btn-sm" id="aip-pick-file-btn" style="border-radius:10px;padding:6px 14px;">
                  <i class="fa-solid fa-cloud-arrow-up" aria-hidden="true"></i> Tải ảnh từ máy lên
                </button>
                <input type="file" id="aip-file-input" accept="image/jpeg,image/png,image/webp,image/gif" hidden />
              </div>
            </div>
            <div class="aip-status" id="aip-status" role="status" aria-live="polite"></div>

            <div>
              <div class="aip-lib-header" style="margin-bottom:8px;">
                <span><i class="fa-regular fa-images" aria-hidden="true"></i> Thư viện ảnh đã tải lên trên hệ thống</span>
                <button type="button" class="btn btn-ghost btn-sm" id="aip-refresh-lib" style="font-size:12px;padding:3px 8px;"><i class="fa-solid fa-arrows-rotate" aria-hidden="true"></i> Tải lại</button>
              </div>
              <div class="aip-lib-grid" id="aip-lib-grid">
                <div style="font-size:12px;color:var(--color-text-secondary,#94a3b8);grid-column:1/-1;">Đang tải thư viện ảnh...</div>
              </div>
            </div>

            <div class="aip-url-row">
              <label for="aip-url-input"><i class="fa-solid fa-link" aria-hidden="true"></i> Hoặc dán / chỉnh sửa trực tiếp đường dẫn (URL) ảnh:</label>
              <input type="text" id="aip-url-input" class="aip-url-input" placeholder="https://... hoặc /uploads/..." value="${escapeAttr(selectedUrl)}" />
            </div>
          </div>
          <div class="aip-footer">
            <button type="button" class="btn btn-secondary btn-sm" id="aip-cancel-btn" style="border-radius:10px;">Huỷ</button>
            <button type="button" class="btn btn-primary btn-sm" id="aip-confirm-btn" style="border-radius:10px;font-weight:700;"><i class="fa-regular fa-circle-check" aria-hidden="true"></i> Áp dụng ảnh này</button>
          </div>
        </div>
      `;

      document.body.appendChild(backdrop);

      const previewImg = backdrop.querySelector('#aip-preview-img');
      const previewEmpty = backdrop.querySelector('#aip-preview-empty');
      const urlInput = backdrop.querySelector('#aip-url-input');
      const statusEl = backdrop.querySelector('#aip-status');
      const dropzone = backdrop.querySelector('#aip-dropzone');
      const fileInput = backdrop.querySelector('#aip-file-input');
      const pickFileBtn = backdrop.querySelector('#aip-pick-file-btn');
      const libGrid = backdrop.querySelector('#aip-lib-grid');
      const confirmBtn = backdrop.querySelector('#aip-confirm-btn');

      function setStatus(text, kind = '') {
        statusEl.textContent = text || '';
        statusEl.className = 'aip-status' + (kind ? ` ${kind}` : '');
      }

      function updatePreview(url) {
        const safe = safeImageSrc(url);
        selectedUrl = String(url || '').trim();
        urlInput.value = selectedUrl;
        if (!safe) {
          previewImg.style.display = 'none';
          previewImg.removeAttribute('src');
          previewEmpty.style.display = 'inline';
        } else {
          previewImg.style.display = 'block';
          previewEmpty.style.display = 'none';
          previewImg.src = safe;
        }
        libGrid.querySelectorAll('.aip-lib-item').forEach(btn => {
          btn.classList.toggle('active', btn.dataset.url === selectedUrl);
        });
      }

      previewImg.addEventListener('error', () => {
        previewImg.style.display = 'none';
        previewEmpty.style.display = 'inline';
        previewEmpty.textContent = 'Không tải được ảnh xem trước';
      });

      function closeModal(result) {
        document.removeEventListener('keydown', onKeyDown);
        backdrop.remove();
        resolve(result);
      }

      function onKeyDown(e) {
        if (e.key === 'Escape') closeModal(null);
      }
      document.addEventListener('keydown', onKeyDown);

      async function loadLibrary() {
        if (!global.API?.upload?.library) {
          libGrid.innerHTML = '<div style="font-size:12px;color:var(--color-text-secondary,#94a3b8);grid-column:1/-1;">Không khả dụng API thư viện ảnh.</div>';
          return;
        }
        libGrid.innerHTML = '<div style="font-size:12px;color:var(--color-text-secondary,#94a3b8);grid-column:1/-1;">Đang tải thư viện ảnh...</div>';
        try {
          const res = await global.API.upload.library();
          const items = Array.isArray(res?.data) ? res.data : [];
          if (items.length === 0) {
            libGrid.innerHTML = '<div style="font-size:12px;color:var(--color-text-secondary,#94a3b8);grid-column:1/-1;">Chưa có ảnh nào trong thư viện. Hãy chọn ảnh từ máy để tải lên.</div>';
            return;
          }
          libGrid.innerHTML = '';
          for (const item of items) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'aip-lib-item' + (item.url === selectedUrl ? ' active' : '');
            btn.dataset.url = item.url;
            btn.title = `${item.filename} (${formatBytes(item.size)})`;

            const thumb = document.createElement('img');
            thumb.src = item.url;
            thumb.alt = item.filename;
            thumb.loading = 'lazy';

            const label = document.createElement('span');
            label.textContent = formatBytes(item.size) || item.filename;

            btn.append(thumb, label);
            btn.addEventListener('click', () => {
              updatePreview(item.url);
              setStatus('Đã chọn ảnh từ thư viện hệ thống.', 'ok');
            });
            libGrid.appendChild(btn);
          }
        } catch (err) {
          libGrid.innerHTML = `<div style="font-size:12px;color:var(--color-text-secondary,#94a3b8);grid-column:1/-1;">Không tải được thư viện (${escapeAttr(err.message || 'Cần đăng nhập Admin')}). Bạn vẫn có thể tải ảnh từ máy lên bên trên.</div>`;
        }
      }

      async function handleFiles(fileList) {
        const file = fileList && fileList[0];
        if (!file) return;
        if (!global.API?.upload?.image) {
          setStatus('Chức năng tải ảnh lên chưa sẵn sàng.', 'err');
          return;
        }
        isUploading = true;
        confirmBtn.disabled = true;
        setStatus('Đang đọc và tải ảnh lên máy chủ...');
        try {
          const dataUrl = await readFileAsDataUrl(file);
          updatePreview(dataUrl);
          const result = await global.API.upload.image(dataUrl, file.name);
          if (!result?.url) throw new Error('Máy chủ không trả về đường dẫn ảnh.');
          updatePreview(result.url);
          setStatus(`Đã tải lên thư viện thành công (${result.url})`, 'ok');
          await loadLibrary();
        } catch (err) {
          setStatus(err.message || 'Tải ảnh lên thất bại.', 'err');
        } finally {
          isUploading = false;
          confirmBtn.disabled = false;
          fileInput.value = '';
        }
      }

      pickFileBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        fileInput.click();
      });
      dropzone.addEventListener('click', () => fileInput.click());
      dropzone.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          fileInput.click();
        }
      });
      fileInput.addEventListener('change', () => handleFiles(fileInput.files));

      dropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropzone.classList.add('dragover');
      });
      dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
      dropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropzone.classList.remove('dragover');
        handleFiles(e.dataTransfer?.files);
      });

      urlInput.addEventListener('input', () => {
        updatePreview(urlInput.value);
        setStatus('');
      });

      backdrop.querySelector('#aip-refresh-lib').addEventListener('click', loadLibrary);
      backdrop.querySelector('.aip-close').addEventListener('click', () => closeModal(null));
      backdrop.querySelector('#aip-cancel-btn').addEventListener('click', () => closeModal(null));
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closeModal(null);
      });

      confirmBtn.addEventListener('click', () => {
        if (isUploading) return;
        const val = urlInput.value.trim();
        if (!val) {
          setStatus('Vui lòng chọn ảnh hoặc nhập đường dẫn URL hợp lệ.', 'err');
          return;
        }
        if (val.startsWith('data:image/')) {
          setStatus('Ảnh chưa tải lên máy chủ xong, vui lòng đợi hoặc chọn lại.', 'err');
          return;
        }
        closeModal(val);
      });

      updatePreview(selectedUrl);
      loadLibrary();
    });
  }

  if (document.head) ensureModalStyles();
  global.ensureAdminModalStyles = ensureModalStyles;
  global.openAdminImagePicker = openAdminImagePicker;
})(window);
