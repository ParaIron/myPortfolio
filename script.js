// script.js

// 1. 动态加载导航栏
document.addEventListener('DOMContentLoaded', function () {
    const navContainer = document.getElementById('nav-container');
    if (navContainer) {
        fetch('nav.html')
            .then(response => {
                if (!response.ok) {
                    throw new Error('导航栏加载失败');
                }
                return response.text();
            })
            .then(html => {
                // 将导航栏内容插入到页面中
                navContainer.innerHTML = html;
                // 关键：导航栏插入DOM后，再绑定交互事件
                bindNavEvents();
            })
            .catch(error => {
                console.error('加载导航栏出错:', error);
            });
    }
});

// 2. 封装导航栏交互事件绑定逻辑
function bindNavEvents() {
    // 平滑滚动：只为内部链接（href以#开头）添加平滑滚动效果
    document.querySelectorAll('nav a').forEach(link => {
        link.addEventListener('click', function (e) {
            const href = this.getAttribute('href');

            // 只有当链接是内部锚点时，才执行平滑滚动逻辑
            if (href && href.startsWith('#')) {
                e.preventDefault();
                const targetElement = document.querySelector(href);
                if (targetElement) {
                    targetElement.scrollIntoView({
                        behavior: 'smooth'
                    });
                }
            }
            // 外部链接（如B站）不拦截，由浏览器默认处理
        });
    });

    // 导航栏滚动高亮：滚动时自动高亮当前所在区块对应的导航项
    window.addEventListener('scroll', () => {
        let current = '';
        const sections = document.querySelectorAll('section');

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (pageYOffset >= (sectionTop - 150)) {
                current = section.getAttribute('id');
            }
        });

        document.querySelectorAll('nav a').forEach(link => {
            link.classList.remove('active');
            const href = link.getAttribute('href');
            if (href && href.includes(current)) {
                link.classList.add('active');
            }
        });
    });
}