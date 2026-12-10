import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs, query, orderBy, limit } from "firebase/firestore";

const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const sanitizer = (text) => {
    return String(text ?? "")
               .replace(/&/g,"&amp;")
               .replace(/</g,"&lt;")
               .replace(/>/g,"&gt;")
               .replace(/"/g,"&quot;")
               .replace(/'/g,"&#39;");
}

let newsLoaded = false;

async function loadNews() {
    if (newsLoaded) return;
    const newsList = document.getElementById('diary-list');
    if (!newsList) return;
    try {
        const q = query(collection(db, "diaries"), orderBy("date", "desc"), limit(5));
        const querySnapshot = await getDocs(q);

        let html = "";
        querySnapshot.forEach((doc) => {
            const data = doc.data();
            html += `
        <div class="news-item" style="margin-bottom: 20px; border-bottom: 1.0px solid #ffffff; padding-bottom: 20px;">
            <h3 style="color: #00f7ff; margin: 5px 0;">${sanitizer(data.title)}</h3>
            <small>${sanitizer(data.date)}</small>
            <p>${sanitizer(data.content)}</p>
        </div>
    `;
        });
        newsList.innerHTML = html || "<p>お知らせはありません。</p>";
        newsLoaded = true;
    } catch (e) {
        console.error("Firebase読み込みエラー:", e);
        newsList.innerHTML = "<p>データの取得に失敗しました。</p>";
    }
}


const canvas = document.getElementById('particle-canvas');
const ctx = canvas.getContext('2d');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let particlesArray;

class Particle {
    constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 3 + 1.5;
        this.speedX = Math.random() * 0.6 - 0.3;
        this.speedY = Math.random() * 0.7 + 0.3;
    }

    update() {
        this.x += this.speedX;
        this.y += this.speedY;

        // 雪らしく、画面の下に出たら上から降り直す
        if (this.y > canvas.height) {
            this.y = -this.size;
            this.x = Math.random() * canvas.width;
        }
        if (this.x > canvas.width) this.x = 0;
        if (this.x < 0) this.x = canvas.width;
    }

    draw() {
        ctx.fillStyle = 'rgba(230, 247, 255, 0.8)';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
    }
}


function init() {
    particlesArray = [];
    let numberOfParticles = window.innerWidth < 800 ? 40 : 90;
    for (let i = 0; i < numberOfParticles; i++) {
        particlesArray.push(new Particle());
    }
}


function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let i = 0; i < particlesArray.length; i++) {
        particlesArray[i].update();
        particlesArray[i].draw();
    }

    requestAnimationFrame(animate);
}

window.addEventListener('resize', function() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    init();
    if (prefersReducedMotion) {
        // 動きを減らす設定では1フレームだけ描く
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particlesArray.forEach((p) => p.draw());
    }
});

init();
if (prefersReducedMotion) {
    particlesArray.forEach((p) => p.draw());
} else {
    animate();
}


window.showPage = function (pageId) {
    const pages = document.querySelectorAll('.page');
    pages.forEach(page => {
        page.classList.remove('active');
    });

    const targetPage = document.getElementById(pageId);
    if (targetPage) {
        targetPage.classList.add('active');
    }

    if (pageId === 'diary') {
        loadNews();
    }
};
