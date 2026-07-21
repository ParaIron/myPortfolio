// post.js

let postManifest = []; // 帖子清单

document.addEventListener('DOMContentLoaded', async () => {
    const postContainer = document.getElementById('post-text');
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    const postCounter = document.getElementById('post-counter');

    // 1. 动态加载帖子清单
    try {
        const response = await fetch('post/manifest.json');

        if (!response.ok) {
            throw new Error(`HTTP错误! 状态码: ${response.status}`);
        }

        const rawText = await response.text();
        postManifest = JSON.parse(rawText);
        // 倒序排列：最新帖子排在最前面
        postManifest.reverse();

    } catch (error) {
        console.error('[Post] 加载帖子清单失败:', error);
        postContainer.innerHTML = `
            <p style="color: red;">帖子清单加载失败</p>
            <p style="font-size: 0.9rem; color: #666;">请检查：</p>
            <ul style="font-size: 0.9rem; color: #666; padding-left: 1.5rem;">
                <li>assets/posts/manifest.json 文件是否存在</li>
                <li>JSON 格式是否正确（无尾随逗号、双引号）</li>
                <li>文件编码是否为 UTF-8 无 BOM</li>
                <li>Python 服务器是否正在运行</li>
            </ul>
            <p style="font-size: 0.9rem; color: #666;">详细错误见浏览器控制台 (F12)</p>
        `;
        return;
    }

    // 2. 获取当前帖子ID
    function getCurrentPostId() {
        const urlParams = new URLSearchParams(window.location.search);
        const id = urlParams.get('id');
        if (id && /^post-\d+$/.test(id) && postManifest.some(p => p.id === id)) {
            return id;
        }
        return postManifest[0]?.id || null;
    }

    // 3. 获取帖子索引
    function getPostIndex(id) {
        return postManifest.findIndex(p => p.id === id);
    }

    // 4. 加载指定帖子
    function loadPost(postId) {
        console.log('[Post] 加载帖子:', postId);
        const filePath = `post/${postId}.txt`;

        fetch(filePath)
            .then(response => {
                if (!response.ok) throw new Error(`帖子文件不存在: ${postId}`);
                return response.text();
            })
            .then(text => {
                const paragraphs = text.split(/\n\s*\n/);
                const html = paragraphs
                    .filter(p => p.trim() !== '')
                    .map(p => `<p>${p.replace(/\n/g, '<br>')}</p>`)
                    .join('');
                postContainer.innerHTML = html;

                const currentIndex = getPostIndex(postId);
                const total = postManifest.length;
                postCounter.textContent = `${currentIndex + 1} / ${total}`;

                prevBtn.disabled = currentIndex <= 0;
                nextBtn.disabled = currentIndex >= total - 1;
            })
            .catch(error => {
                console.error('[Post] 加载帖子内容出错:', error);
                postContainer.innerHTML = '<p style="color: red;">帖子内容加载失败，请检查文件是否存在。</p>';
            });
    }

    // 5. 切换帖子
    function switchPost(direction) {
        const currentId = getCurrentPostId();
        const currentIndex = getPostIndex(currentId);
        let newIndex;

        if (direction === 'prev') {
            newIndex = currentIndex - 1;
        } else {
            newIndex = currentIndex + 1;
        }

        if (newIndex < 0 || newIndex >= postManifest.length) return;

        const newId = postManifest[newIndex].id;
        const newUrl = `post.html?id=${newId}`;
        window.history.pushState({}, '', newUrl);
        loadPost(newId);
    }

    // 绑定事件
    prevBtn.addEventListener('click', () => switchPost('prev'));
    nextBtn.addEventListener('click', () => switchPost('next'));
    window.addEventListener('popstate', () => loadPost(getCurrentPostId()));

    // 初始加载
    const initialId = getCurrentPostId();
    if (initialId) {
        loadPost(initialId);
    } else {
        postContainer.innerHTML = '<p style="color: red;">暂无帖子，请在 manifest.json 中添加。</p>';
    }
});