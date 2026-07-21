// story.js

document.addEventListener('DOMContentLoaded', () => {
    const storyContainer = document.getElementById('story-text');

    // 1. 从 URL 参数中获取故事ID
    const urlParams = new URLSearchParams(window.location.search);
    const storyId = urlParams.get('id');

    // 2. 安全校验：防止路径遍历攻击
    if (!storyId || !/^story-\d+$/.test(storyId)) {
        storyContainer.innerHTML = '<p style="color: red;">无效的故事ID，请返回作品集重新选择。</p>';
        return;
    }

    // 3. 动态拼接文件路径
    const filePath = `word/${storyId}.txt`;

    // 4. 加载并渲染故事
    fetch(filePath)
        .then(response => {
            if (!response.ok) {
                throw new Error('故事文件不存在');
            }
            return response.text();
        })
        .then(text => {
            const paragraphs = text.split(/\n\s*\n/);
            const html = paragraphs
                .filter(p => p.trim() !== '')
                .map(p => `<p>${p.replace(/\n/g, '<br>')}</p>`)
                .join('');
            storyContainer.innerHTML = html;
        })
        .catch(error => {
            console.error('读取故事出错:', error);
            storyContainer.innerHTML = '<p style="color: red;">故事加载失败，请检查文件是否存在。</p>';
        });
});