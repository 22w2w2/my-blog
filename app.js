// 博客配置
const CONFIG = {
    PASSWORD_HASH: 'e99a18c428cb38d5f260853678922e03',
    STORAGE_KEY: 'blog_data',
    R2: { enabled: false, endpoint: '', bucket: '', accessKeyId: '', secretAccessKey: '' }
};

let articles = [];
let photos = [];
let currentEditId = null;

// ========== 数据持久化 ==========
function loadData() {
    try {
        const data = localStorage.getItem(CONFIG.STORAGE_KEY);
        if (data) {
            const parsed = JSON.parse(data);
            articles = parsed.articles || [];
            photos = parsed.photos || [];
        }
    } catch (e) { console.error('加载数据失败:', e); }
    if (articles.length === 0) articles = getDefaultArticles();
    if (photos.length === 0) photos = getDefaultPhotos();
}

function saveData() {
    localStorage.setItem(CONFIG.STORAGE_KEY, JSON.stringify({ articles, photos }));
}

// ========== MD5 ==========
function md5(string) {
    function rotateLeft(lValue, iShiftBits) { return (lValue << iShiftBits) | (lValue >>> (32 - iShiftBits)); }
    function addUnsigned(lX, lY) {
        var lX4, lY4, lX8, lY8, lResult;
        lX8 = (lX & 0x80000000); lY8 = (lY & 0x80000000);
        lX4 = (lX & 0x40000000); lY4 = (lY & 0x40000000);
        lResult = (lX & 0x3FFFFFFF) + (lY & 0x3FFFFFFF);
        if (lX4 & lY4) return (lResult ^ 0x80000000 ^ lX8 ^ lY8);
        if (lX4 | lY4) { if (lResult & 0x40000000) return (lResult ^ 0xC0000000 ^ lX8 ^ lY8); else return (lResult ^ 0x40000000 ^ lX8 ^ lY8); }
        else return (lResult ^ lX8 ^ lY8);
    }
    function f(x, y, z) { return (x & y) | ((~x) & z); }
    function g(x, y, z) { return (x & z) | (y & (~z)); }
    function h(x, y, z) { return (x ^ y ^ z); }
    function i(x, y, z) { return (y ^ (x | (~z))); }
    function ff(a, b, c, d, x, s, ac) { a = addUnsigned(a, addUnsigned(addUnsigned(f(b, c, d), x), ac)); return addUnsigned(rotateLeft(a, s), b); }
    function gg(a, b, c, d, x, s, ac) { a = addUnsigned(a, addUnsigned(addUnsigned(g(b, c, d), x), ac)); return addUnsigned(rotateLeft(a, s), b); }
    function hh(a, b, c, d, x, s, ac) { a = addUnsigned(a, addUnsigned(addUnsigned(h(b, c, d), x), ac)); return addUnsigned(rotateLeft(a, s), b); }
    function ii(a, b, c, d, x, s, ac) { a = addUnsigned(a, addUnsigned(addUnsigned(i(b, c, d), x), ac)); return addUnsigned(rotateLeft(a, s), b); }
    function convertToWordArray(string) {
        var lWordCount; var lMessageLength = string.length;
        var lNumberOfWordsTemp1 = lMessageLength + 8;
        var lNumberOfWordsTemp2 = (lNumberOfWordsTemp1 - (lNumberOfWordsTemp1 % 64)) / 64;
        var lNumberOfWords = (lNumberOfWordsTemp2 + 1) * 16;
        var lWordArray = new Array(lNumberOfWords - 1);
        var lBytePosition = 0; var lByteCount = 0;
        while (lByteCount < lMessageLength) {
            lWordCount = (lByteCount - (lByteCount % 4)) / 4;
            lBytePosition = (lByteCount % 4) * 8;
            lWordArray[lWordCount] = (lWordArray[lWordCount] | (string.charCodeAt(lByteCount) << lBytePosition));
            lByteCount++;
        }
        lWordCount = (lByteCount - (lByteCount % 4)) / 4;
        lBytePosition = (lByteCount % 4) * 8;
        lWordArray[lWordCount] = lWordArray[lWordCount] | (0x80 << lBytePosition);
        lWordArray[lNumberOfWords - 2] = lMessageLength << 3;
        lWordArray[lNumberOfWords - 1] = lMessageLength >>> 29;
        return lWordArray;
    }
    function wordToHex(lValue) {
        var wordToHexValue = '', wordToHexValueTemp = '', lByte, lCount;
        for (lCount = 0; lCount <= 3; lCount++) {
            lByte = (lValue >>> (lCount * 8)) & 255;
            wordToHexValueTemp = '0' + lByte.toString(16);
            wordToHexValue = wordToHexValue + wordToHexValueTemp.substr(wordToHexValueTemp.length - 2, 2);
        }
        return wordToHexValue;
    }
    function utf8Encode(string) {
        string = string.replace(/\r\n/g, '\n'); var utftext = '';
        for (var n = 0; n < string.length; n++) {
            var c = string.charCodeAt(n);
            if (c < 128) utftext += String.fromCharCode(c);
            else if ((c > 127) && (c < 2048)) { utftext += String.fromCharCode((c >> 6) | 192); utftext += String.fromCharCode((c & 63) | 128); }
            else { utftext += String.fromCharCode((c >> 12) | 224); utftext += String.fromCharCode(((c >> 6) & 63) | 128); utftext += String.fromCharCode((c & 63) | 128); }
        }
        return utftext;
    }
    var x = []; var k, AA, BB, CC, DD, a, b, c, d;
    var S11 = 7, S12 = 12, S13 = 17, S14 = 22;
    var S21 = 5, S22 = 9, S23 = 14, S24 = 20;
    var S31 = 4, S32 = 11, S33 = 16, S34 = 23;
    var S41 = 6, S42 = 10, S43 = 15, S44 = 21;
    string = utf8Encode(string); x = convertToWordArray(string);
    a = 0x67452301; b = 0xEFCDAB89; c = 0x98BADCFE; d = 0x10325476;
    for (k = 0; k < x.length; k += 16) {
        AA = a; BB = b; CC = c; DD = d;
        a = ff(a, b, c, d, x[k + 0], S11, 0xD76AA478); d = ff(d, a, b, c, x[k + 1], S12, 0xE8C7B756); c = ff(c, d, a, b, x[k + 2], S13, 0x242070DB); b = ff(b, c, d, a, x[k + 3], S14, 0xC1BDCEEE);
        a = ff(a, b, c, d, x[k + 4], S11, 0xF57C0FAF); d = ff(d, a, b, c, x[k + 5], S12, 0x4787C62A); c = ff(c, d, a, b, x[k + 6], S13, 0xA8304613); b = ff(b, c, d, a, x[k + 7], S14, 0xFD469501);
        a = ff(a, b, c, d, x[k + 8], S11, 0x698098D8); d = ff(d, a, b, c, x[k + 9], S12, 0x8B44F7AF); c = ff(c, d, a, b, x[k + 10], S13, 0xFFFF5BB1); b = ff(b, c, d, a, x[k + 11], S14, 0x895CD7BE);
        a = ff(a, b, c, d, x[k + 12], S11, 0x6B901122); d = ff(d, a, b, c, x[k + 13], S12, 0xFD987193); c = ff(c, d, a, b, x[k + 14], S13, 0xA679438E); b = ff(b, c, d, a, x[k + 15], S14, 0x49B40821);
        a = gg(a, b, c, d, x[k + 1], S21, 0xF61E2562); d = gg(d, a, b, c, x[k + 6], S22, 0xC040B340); c = gg(c, d, a, b, x[k + 11], S23, 0x265E5A51); b = gg(b, c, d, a, x[k + 0], S24, 0xE9B6C7AA);
        a = gg(a, b, c, d, x[k + 5], S21, 0xD62F105D); d = gg(d, a, b, c, x[k + 10], S22, 0x2441453); c = gg(c, d, a, b, x[k + 15], S23, 0xD8A1E681); b = gg(b, c, d, a, x[k + 4], S24, 0xE7D3FBC8);
        a = gg(a, b, c, d, x[k + 9], S21, 0x21E1CDE6); d = gg(d, a, b, c, x[k + 14], S22, 0xC33707D6); c = gg(c, d, a, b, x[k + 3], S23, 0xF4D50D87); b = gg(b, c, d, a, x[k + 8], S24, 0x455A14ED);
        a = gg(a, b, c, d, x[k + 13], S21, 0xA9E3E905); d = gg(d, a, b, c, x[k + 2], S22, 0xFCEFA3F8); c = gg(c, d, a, b, x[k + 7], S23, 0x676F02D9); b = gg(b, c, d, a, x[k + 12], S24, 0x8D2A4C8A);
        a = hh(a, b, c, d, x[k + 5], S31, 0xFFFA3942); d = hh(d, a, b, c, x[k + 8], S32, 0x8771F681); c = hh(c, d, a, b, x[k + 11], S33, 0x6D9D6122); b = hh(b, c, d, a, x[k + 14], S34, 0xFDE5380C);
        a = hh(a, b, c, d, x[k + 1], S31, 0xA4BEEA44); d = hh(d, a, b, c, x[k + 4], S32, 0x4BDECFA9); c = hh(c, d, a, b, x[k + 7], S33, 0xF6BB4B60); b = hh(b, c, d, a, x[k + 10], S34, 0xBEBFBC70);
        a = hh(a, b, c, d, x[k + 13], S31, 0x289B7EC6); d = hh(d, a, b, c, x[k + 0], S32, 0xEAA127FA); c = hh(c, d, a, b, x[k + 3], S33, 0xD4EF3085); b = hh(b, c, d, a, x[k + 6], S34, 0x4881D05);
        a = hh(a, b, c, d, x[k + 9], S31, 0xD9D4D039); d = hh(d, a, b, c, x[k + 12], S32, 0xE6DB99E5); c = hh(c, d, a, b, x[k + 15], S33, 0x1FA27CF8); b = hh(b, c, d, a, x[k + 2], S34, 0xC4AC5665);
        a = ii(a, b, c, d, x[k + 0], S41, 0xF4292244); d = ii(d, a, b, c, x[k + 7], S42, 0x432AFF97); c = ii(c, d, a, b, x[k + 14], S43, 0xAB9423A7); b = ii(b, c, d, a, x[k + 5], S44, 0xFC93A039);
        a = ii(a, b, c, d, x[k + 12], S41, 0x655B59C3); d = ii(d, a, b, c, x[k + 3], S42, 0x8F0CCC92); c = ii(c, d, a, b, x[k + 10], S43, 0xFFEFF47D); b = ii(b, c, d, a, x[k + 1], S44, 0x85845DD1);
        a = ii(a, b, c, d, x[k + 8], S41, 0x6FA87E4F); d = ii(d, a, b, c, x[k + 15], S42, 0xFE2CE6E0); c = ii(c, d, a, b, x[k + 6], S43, 0xA3014314); b = ii(b, c, d, a, x[k + 13], S44, 0x4E0811A1);
        a = ii(a, b, c, d, x[k + 4], S41, 0xF7537E82); d = ii(d, a, b, c, x[k + 11], S42, 0xBD3AF235); c = ii(c, d, a, b, x[k + 2], S43, 0x2AD7D2BB); b = ii(b, c, d, a, x[k + 9], S44, 0xEB86D391);
        a = addUnsigned(a, AA); b = addUnsigned(b, BB); c = addUnsigned(c, CC); d = addUnsigned(d, DD);
    }
    return (wordToHex(a) + wordToHex(b) + wordToHex(c) + wordToHex(d)).toLowerCase();
}

// ========== 密码验证 ==========
function checkPassword() {
    const input = document.getElementById('password-input').value;
    if (md5(input) === CONFIG.PASSWORD_HASH) {
        sessionStorage.setItem('blog_authed', 'true');
        showMainContent();
    } else {
        document.getElementById('error-msg').classList.remove('hidden');
        document.getElementById('password-input').value = '';
        document.getElementById('password-input').focus();
    }
}
function togglePassword() {
    const input = document.getElementById('password-input');
    const icon = document.getElementById('eye-icon');
    if (input.type === 'password') { input.type = 'text'; icon.classList.remove('fa-eye'); icon.classList.add('fa-eye-slash'); }
    else { input.type = 'password'; icon.classList.remove('fa-eye-slash'); icon.classList.add('fa-eye'); }
}
function showMainContent() {
    document.getElementById('login-screen').classList.add('hidden');
    document.getElementById('main-content').classList.remove('hidden');
    document.getElementById('main-content').classList.add('fade-in');
    loadData();
    renderLatestArticles();
    renderAllArticles();
    renderPhotos();
    updateStats();
}
function logout() { sessionStorage.removeItem('blog_authed'); location.reload(); }

// ========== 页面切换 ==========
function showPage(page) {
    document.querySelectorAll('.page-content').forEach(el => el.classList.add('hidden'));
    document.getElementById('page-' + page).classList.remove('hidden');
    document.getElementById('page-' + page).classList.add('fade-in');
    document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
    event.target.classList.add('active');
    document.getElementById('mobile-menu').classList.remove('active');
}
function toggleMobileMenu() { document.getElementById('mobile-menu').classList.toggle('active'); }

// ========== 默认数据 ==========
function getDefaultArticles() {
    return [
        { id: 1, title: '欢迎来到我的博客', summary: '这是我的第一篇博客文章，介绍了这个博客的搭建过程和技术选型。', content: '这是我的第一篇博客文章。\n\n这个博客采用纯静态架构，使用 HTML + Tailwind CSS + JavaScript 构建，无需后端服务器。\n\n主要特点：\n- 响应式设计，支持 PC 和移动端\n- 前端密码验证，保护隐私\n- 支持文章和相册功能\n- 数据保存在本地，可导出备份', date: '2024-01-01', tags: ['随笔', '技术'], views: 128 },
        { id: 2, title: '静态网站部署指南', summary: '详细介绍如何将静态网站部署到 Cloudflare Pages，包括自定义域名配置。', content: 'Cloudflare Pages 是一个优秀的静态网站托管平台...', date: '2024-01-15', tags: ['技术', '教程'], views: 86 },
        { id: 3, title: '我的摄影心得', summary: '分享一些摄影技巧和后期处理的经验，记录生活中的美好瞬间。', content: '摄影是一门艺术，也是记录生活的方式...', date: '2024-02-01', tags: ['摄影', '生活'], views: 64 }
    ];
}
function getDefaultPhotos() {
    return [
        { id: 1, src: 'https://picsum.photos/400/300?random=1', title: '示例照片 1', date: '2024-01-01' },
        { id: 2, src: 'https://picsum.photos/400/300?random=2', title: '示例照片 2', date: '2024-01-02' },
        { id: 3, src: 'https://picsum.photos/400/300?random=3', title: '示例照片 3', date: '2024-01-03' },
        { id: 4, src: 'https://picsum.photos/400/300?random=4', title: '示例照片 4', date: '2024-01-04' }
    ];
}

// ========== 文章功能 ==========
function renderLatestArticles() {
    const container = document.getElementById('latest-articles');
    if (!container) return;
    const latest = articles.slice(0, 6);
    container.innerHTML = latest.map(article => `
        <div class="article-card bg-white rounded-xl shadow-sm overflow-hidden cursor-pointer" onclick="showArticleDetail(${article.id})">
            <div class="h-48 bg-gradient-to-br from-purple-400 to-blue-400 flex items-center justify-center">
                <i class="fas fa-newspaper text-4xl text-white/50"></i>
            </div>
            <div class="p-6">
                <div class="flex items-center text-sm text-gray-400 mb-2">
                    <i class="far fa-calendar mr-1"></i><span>${article.date}</span>
                    <span class="mx-2">·</span>
                    <i class="far fa-eye mr-1"></i><span>${article.views}</span>
                </div>
                <h3 class="font-bold text-lg mb-2 text-gray-800">${article.title}</h3>
                <p class="text-gray-500 text-sm line-clamp-2">${article.summary}</p>
                <div class="mt-4">${article.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}</div>
            </div>
        </div>
    `).join('');
}

function renderAllArticles() {
    const container = document.getElementById('all-articles');
    if (!container) return;
    container.innerHTML = articles.map(article => `
        <div class="article-card bg-white rounded-xl shadow-sm p-6 cursor-pointer" onclick="showArticleDetail(${article.id})">
            <div class="flex flex-col md:flex-row md:items-center justify-between mb-4">
                <h3 class="font-bold text-xl text-gray-800">${article.title}</h3>
                <div class="flex items-center text-sm text-gray-400 mt-2 md:mt-0">
                    <i class="far fa-calendar mr-1"></i><span>${article.date}</span>
                    <span class="mx-2">·</span>
                    <i class="far fa-eye mr-1"></i><span>${article.views}</span>
                </div>
            </div>
            <p class="text-gray-500">${article.summary}</p>
            <div class="mt-4">${article.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}</div>
        </div>
    `).join('');
}

function showArticleDetail(id) {
    const article = articles.find(a => a.id === id);
    if (!article) return;
    article.views++;
    saveData();
    updateStats();
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4';
    modal.innerHTML = `
        <div class="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div class="p-8">
                <div class="flex justify-between items-start mb-6">
                    <div>
                        <h2 class="text-2xl font-bold text-gray-800">${article.title}</h2>
                        <div class="flex items-center text-sm text-gray-400 mt-2">
                            <i class="far fa-calendar mr-1"></i><span>${article.date}</span>
                            <span class="mx-2">·</span>
                            <i class="far fa-eye mr-1"></i><span>${article.views}</span>
                        </div>
                    </div>
                    <button onclick="this.closest('.fixed').remove()" class="text-gray-400 hover:text-gray-600"><i class="fas fa-times text-xl"></i></button>
                </div>
                <div class="prose max-w-none text-gray-600 leading-relaxed whitespace-pre-line">${article.content}</div>
                <div class="mt-6 pt-6 border-t flex justify-between items-center">
                    <div>${article.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}</div>
                    <button onclick="editArticle(${article.id})" class="text-blue-500 hover:text-blue-600"><i class="fas fa-edit mr-1"></i>编辑</button>
                </div>
            </div>
        </div>`;
    modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
    document.body.appendChild(modal);
}

// ========== 新建/编辑文章 ==========
function showEditor() {
    currentEditId = null;
    document.getElementById('editor-title').value = '';
    document.getElementById('editor-summary').value = '';
    document.getElementById('editor-content').value = '';
    document.getElementById('editor-tags').value = '';
    document.getElementById('editor-modal').classList.remove('hidden');
}

function editArticle(id) {
    const article = articles.find(a => a.id === id);
    if (!article) return;
    currentEditId = id;
    document.getElementById('editor-title').value = article.title;
    document.getElementById('editor-summary').value = article.summary;
    document.getElementById('editor-content').value = article.content;
    document.getElementById('editor-tags').value = article.tags.join(', ');
    document.getElementById('editor-modal').classList.remove('hidden');
    // 关闭详情弹窗
    document.querySelectorAll('.fixed.inset-0').forEach(el => el.remove());
}

function closeEditor() {
    document.getElementById('editor-modal').classList.add('hidden');
    currentEditId = null;
}

function saveArticle() {
    const title = document.getElementById('editor-title').value.trim();
    const summary = document.getElementById('editor-summary').value.trim();
    const content = document.getElementById('editor-content').value.trim();
    const tags = document.getElementById('editor-tags').value.split(',').map(t => t.trim()).filter(t => t);
    
    if (!title || !content) {
        alert('标题和内容不能为空');
        return;
    }
    
    const now = new Date().toISOString().split('T')[0];
    
    if (currentEditId) {
        const idx = articles.findIndex(a => a.id === currentEditId);
        if (idx !== -1) {
            articles[idx] = { ...articles[idx], title, summary: summary || title, content, tags };
        }
    } else {
        const newId = Math.max(...articles.map(a => a.id), 0) + 1;
        articles.unshift({ id: newId, title, summary: summary || title, content, date: now, tags, views: 0 });
    }
    
    saveData();
    renderLatestArticles();
    renderAllArticles();
    updateStats();
    closeEditor();
}

function deleteArticle(id) {
    if (!confirm('确定要删除这篇文章吗？')) return;
    articles = articles.filter(a => a.id !== id);
    saveData();
    renderLatestArticles();
    renderAllArticles();
    updateStats();
}

// ========== 相册功能 ==========
function renderPhotos() {
    const container = document.getElementById('photo-grid');
    if (!container) return;
    if (photos.length === 0) {
        container.innerHTML = '';
        document.getElementById('album-empty').classList.remove('hidden');
        return;
    }
    document.getElementById('album-empty').classList.add('hidden');
    container.innerHTML = photos.map(photo => `
        <div class="photo-item rounded-xl overflow-hidden shadow-sm cursor-pointer relative group" onclick="openLightbox('${photo.src}')">
            <img src="${photo.src}" alt="${photo.title}" class="w-full h-64 object-cover">
            <div class="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition flex items-end p-4">
                <div class="text-white">
                    <p class="font-semibold">${photo.title}</p>
                    <p class="text-sm text-white/70">${photo.date}</p>
                </div>
            </div>
            <button onclick="event.stopPropagation(); deletePhoto(${photo.id})" class="absolute top-2 right-2 bg-red-500 text-white rounded-full w-8 h-8 flex items-center justify-center opacity-0 group-hover:opacity-100 transition hover:bg-red-600">
                <i class="fas fa-trash text-sm"></i>
            </button>
        </div>
    `).join('');
}

function openLightbox(src) {
    document.getElementById('lightbox-img').src = src;
    document.getElementById('lightbox').classList.add('active');
}
function closeLightbox() { document.getElementById('lightbox').classList.remove('active'); }

function showUploadModal() {
    document.getElementById('upload-modal').classList.remove('hidden');
    document.getElementById('upload-preview').innerHTML = '';
    document.getElementById('upload-files').value = '';
}
function closeUploadModal() { document.getElementById('upload-modal').classList.add('hidden'); }

function handleFileSelect(event) {
    const files = event.target.files;
    const preview = document.getElementById('upload-preview');
    preview.innerHTML = '';
    
    Array.from(files).forEach(file => {
        if (!file.type.startsWith('image/')) return;
        const reader = new FileReader();
        reader.onload = (e) => {
            const div = document.createElement('div');
            div.className = 'relative';
            div.innerHTML = `<img src="${e.target.result}" class="w-full h-32 object-cover rounded-lg"><p class="text-xs text-gray-500 mt-1 truncate">${file.name}</p>`;
            preview.appendChild(div);
        };
        reader.readAsDataURL(file);
    });
}

function uploadPhotos() {
    const files = document.getElementById('upload-files').files;
    if (files.length === 0) { alert('请选择图片'); return; }
    
    const now = new Date().toISOString().split('T')[0];
    let processed = 0;
    
    Array.from(files).forEach(file => {
        if (!file.type.startsWith('image/')) return;
        const reader = new FileReader();
        reader.onload = (e) => {
            const newId = Math.max(...photos.map(p => p.id), 0) + 1;
            photos.unshift({ id: newId, src: e.target.result, title: file.name.replace(/\.[^/.]+$/, ''), date: now });
            processed++;
            if (processed === files.length || processed === Array.from(files).filter(f => f.type.startsWith('image/')).length) {
                saveData();
                renderPhotos();
                updateStats();
                closeUploadModal();
            }
        };
        reader.readAsDataURL(file);
    });
}

function deletePhoto(id) {
    if (!confirm('确定要删除这张照片吗？')) return;
    photos = photos.filter(p => p.id !== id);
    saveData();
    renderPhotos();
    updateStats();
}

// ========== 数据导出/导入 ==========
function exportData() {
    const data = JSON.stringify({ articles, photos }, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `blog-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
}

function importData(event) {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const data = JSON.parse(e.target.result);
            if (data.articles) articles = data.articles;
            if (data.photos) photos = data.photos;
            saveData();
            renderLatestArticles();
            renderAllArticles();
            renderPhotos();
            updateStats();
            alert('数据导入成功！');
        } catch (err) { alert('导入失败：文件格式错误'); }
    };
    reader.readAsText(file);
}

// ========== 修改密码 ==========
function showPasswordModal() {
    document.getElementById('password-modal').classList.remove('hidden');
    document.getElementById('current-password').value = '';
    document.getElementById('new-password').value = '';
    document.getElementById('confirm-password').value = '';
    document.getElementById('password-error').classList.add('hidden');
}
function closePasswordModal() {
    document.getElementById('password-modal').classList.add('hidden');
}
function changePassword() {
    const current = document.getElementById('current-password').value;
    const newPass = document.getElementById('new-password').value;
    const confirm = document.getElementById('confirm-password').value;
    const errorEl = document.getElementById('password-error');
    
    if (md5(current) !== CONFIG.PASSWORD_HASH) {
        errorEl.textContent = '当前密码错误';
        errorEl.classList.remove('hidden');
        return;
    }
    if (newPass.length < 6) {
        errorEl.textContent = '新密码至少6位';
        errorEl.classList.remove('hidden');
        return;
    }
    if (newPass !== confirm) {
        errorEl.textContent = '两次输入的新密码不一致';
        errorEl.classList.remove('hidden');
        return;
    }
    
    CONFIG.PASSWORD_HASH = md5(newPass);
    // 保存到 localStorage
    localStorage.setItem('blog_password', CONFIG.PASSWORD_HASH);
    alert('密码修改成功！请重新登录');
    closePasswordModal();
    logout();
}

// 加载保存的密码
function loadPassword() {
    const saved = localStorage.getItem('blog_password');
    if (saved) CONFIG.PASSWORD_HASH = saved;
}

// ========== 统计 ==========
function updateStats() {
    const statArticles = document.getElementById('stat-articles');
    const statPhotos = document.getElementById('stat-photos');
    const statDays = document.getElementById('stat-days');
    if (statArticles) statArticles.textContent = articles.length;
    if (statPhotos) statPhotos.textContent = photos.length;
    if (statDays) statDays.textContent = Math.floor((Date.now() - new Date('2024-01-01').getTime()) / (1000 * 60 * 60 * 24));
}

// ========== 初始化 ==========
document.addEventListener('DOMContentLoaded', () => {
    loadPassword();
    if (sessionStorage.getItem('blog_authed') === 'true') {
        showMainContent();
    }
});
