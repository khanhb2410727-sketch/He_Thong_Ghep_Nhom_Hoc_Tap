document.addEventListener('DOMContentLoaded', async () => {
    const user = getAuthUser();
    if (!getAuthToken() || !user) {
        window.location.href = 'dang-nhap.html';
        return;
    }
    if (user.loai_tai_khoan !== 'admin') {
        window.location.href = 'index.html';
        return;
    }

    await loadAdminBaoCao();
});

function switchAdminTab(tab) {
    document.querySelectorAll('.tabs .tab').forEach((item) => item.classList.remove('active'));
    document.querySelector(`[data-tab="${tab}"]`).classList.add('active');
    document.getElementById('admin-tab-bao-cao').style.display = tab === 'bao-cao' ? 'block' : 'none';
    document.getElementById('admin-tab-ho-tro').style.display = tab === 'ho-tro' ? 'block' : 'none';

    if (tab === 'bao-cao') loadAdminBaoCao();
    if (tab === 'ho-tro') loadAdminHoTro();
}

async function loadAdminBaoCao() {
    const list = document.getElementById('admin-bao-cao-list');
    list.innerHTML = '<p style="color:var(--text-muted);">Đang tải báo cáo...</p>';
    try {
        const data = await apiCall('/admin/bao-cao');
        const items = data.danhSach || [];
        if (!items.length) {
            list.innerHTML = '<p style="color:var(--text-muted);">Không có báo cáo nào.</p>';
            return;
        }
        list.innerHTML = items.map((item) => `
            <div style="border:1px solid var(--border);border-radius:var(--radius-md);padding:16px;margin-bottom:12px;">
                <div style="display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;">
                    <div>
                        <strong>${escapeAdminHtml(item.ten_doi_tuong)}</strong>
                        <div style="color:var(--text-secondary);font-size:13px;margin-top:4px;">
                            Người báo cáo: ${escapeAdminHtml(item.nguoi_bao_cao)} | ${escapeAdminHtml(item.ngay_bao_cao)}
                        </div>
                    </div>
                    ${adminStatusBadge(item.trang_thai)}
                </div>
                <p style="margin-top:12px;"><strong>Lý do:</strong> ${escapeAdminHtml(item.ly_do)}</p>
                ${item.bang_chung ? `<p style="margin-top:8px;color:var(--text-secondary);"><strong>Chứng cứ:</strong> ${escapeAdminHtml(item.bang_chung)}</p>` : ''}
                ${item.trang_thai !== 'da_xu_ly' ? `
                    <div style="display:flex;justify-content:flex-end;margin-top:12px;">
                        <button class="btn btn-primary btn-sm" onclick="moAdminXuLy(${item.ma_bao_cao})">Xử lý</button>
                    </div>
                ` : ''}
            </div>
        `).join('');
    } catch (err) {
        list.innerHTML = `<p style="color:#EF4444;">Lỗi tải báo cáo: ${escapeAdminHtml(err.message)}</p>`;
    }
}

function moAdminXuLy(id) {
    document.getElementById('admin-bao-cao-id').value = id;
    document.getElementById('admin-modal-xu-ly').style.display = 'flex';
}

function dongAdminModal() {
    document.getElementById('admin-modal-xu-ly').style.display = 'none';
}

async function xuLyAdminBaoCao() {
    const id = document.getElementById('admin-bao-cao-id').value;
    try {
        await apiCall(`/admin/bao-cao/${id}/xu-ly`, {
            method: 'POST',
            body: JSON.stringify({
                trang_thai: document.getElementById('admin-bao-cao-trang-thai').value,
                hinh_phat: document.getElementById('admin-bao-cao-hinh-phat').value
            })
        });
        showToast('Đã xử lý báo cáo!', 'success');
        dongAdminModal();
        await loadAdminBaoCao();
    } catch (err) {
        showToast(err.message || 'Lỗi xử lý báo cáo!', 'error');
    }
}

async function loadAdminHoTro() {
    const list = document.getElementById('admin-ho-tro-list');
    list.innerHTML = '<p style="color:var(--text-muted);">Đang tải yêu cầu hỗ trợ...</p>';
    try {
        const data = await apiCall('/admin/ho-tro');
        const items = data.danhSach || [];
        if (!items.length) {
            list.innerHTML = '<p style="color:var(--text-muted);">Không có yêu cầu hỗ trợ nào.</p>';
            return;
        }
        list.innerHTML = items.map((item) => `
            <div style="border:1px solid var(--border);border-radius:var(--radius-md);padding:16px;margin-bottom:12px;">
                <div style="display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;">
                    <strong>${escapeAdminHtml(item.tieu_de)}</strong>
                    ${adminStatusBadge(item.trang_thai)}
                </div>
                <div style="color:var(--text-secondary);font-size:13px;margin-top:4px;">
                    ${escapeAdminHtml(item.nguoi_gui)} | ${escapeAdminHtml(item.ngay_gui)}
                </div>
                <p style="margin-top:12px;">${escapeAdminHtml(item.noi_dung)}</p>
                ${item.phan_hoi ? `<p style="margin-top:8px;color:#10B981;"><strong>Phản hồi:</strong> ${escapeAdminHtml(item.phan_hoi)}</p>` : ''}
                ${item.trang_thai !== 'da_xu_ly' ? `
                    <div style="display:flex;justify-content:flex-end;margin-top:12px;">
                        <button class="btn btn-primary btn-sm" onclick="moAdminHoTro(${item.ma_ho_tro})">Phản hồi</button>
                    </div>
                ` : ''}
            </div>
        `).join('');
    } catch (err) {
        list.innerHTML = `<p style="color:#EF4444;">Lỗi tải hỗ trợ: ${escapeAdminHtml(err.message)}</p>`;
    }
}

function moAdminHoTro(id) {
    document.getElementById('admin-ho-tro-id').value = id;
    document.getElementById('admin-ho-tro-phan-hoi').value = '';
    document.getElementById('admin-modal-ho-tro').style.display = 'flex';
}

function dongAdminHoTroModal() {
    document.getElementById('admin-modal-ho-tro').style.display = 'none';
}

async function phanHoiAdminHoTro() {
    const id = document.getElementById('admin-ho-tro-id').value;
    const phanHoi = document.getElementById('admin-ho-tro-phan-hoi').value.trim();
    if (!phanHoi) {
        showToast('Vui lòng nhập nội dung phản hồi!', 'error');
        return;
    }
    try {
        await apiCall(`/admin/ho-tro/${id}/phan-hoi`, {
            method: 'POST',
            body: JSON.stringify({ phan_hoi: phanHoi })
        });
        showToast('Đã gửi phản hồi!', 'success');
        dongAdminHoTroModal();
        await loadAdminHoTro();
    } catch (err) {
        showToast(err.message || 'Lỗi gửi phản hồi!', 'error');
    }
}

function escapeAdminHtml(value) {
    return String(value ?? '')
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#039;');
}

function adminStatusBadge(status) {
    const labels = {
        da_xu_ly: 'Đã xử lý',
        cho_duyet: 'Chờ xử lý',
        tu_choi: 'Từ chối'
    };
    const colors = {
        da_xu_ly: '#10B981',
        cho_duyet: '#F59E0B',
        tu_choi: '#EF4444'
    };
    const key = status || 'cho_duyet';
    return `
        <span style="display:inline-flex;align-items:center;padding:4px 10px;border-radius:999px;background:${colors[key] || '#757575'}20;color:${colors[key] || '#A0A0A0'};border:1px solid ${colors[key] || '#757575'}55;font-size:12px;font-weight:700;">
            ${escapeAdminHtml(labels[key] || key)}
        </span>
    `;
}
