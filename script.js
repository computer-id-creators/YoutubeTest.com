const API_KEYS = "AIzaSyBAvOVC5osdTz_yWL6lRbPtJnHXXHSySSk"", "ISI_API_KEY_2", "ISI_API_KEY_3", "ISI_API_KEY_4", "ISI_API_KEY_5",
    "ISI_API_KEY_6", "ISI_API_KEY_7", "ISI_API_KEY_8", "ISI_API_KEY_9", "ISI_API_KEY_10",
    "ISI_API_KEY_11", "ISI_API_KEY_12", "ISI_API_KEY_13", "ISI_API_KEY_14", "ISI_API_KEY_15",
    "ISI_API_KEY_16", "ISI_API_KEY_17", "ISI_API_KEY_18", "ISI_API_KEY_19", "ISI_API_KEY_20",
    "ISI_API_KEY_21", "ISI_API_KEY_22", "ISI_API_KEY_23", "ISI_API_KEY_24", "ISI_API_KEY_25"
];

let currentKeyIndex = 0;
let historyData = JSON.parse(localStorage.getItem('yt_no_ads_history')) || [];
const MAX_HISTORY = 1000000;

function getActiveKey() {
    return API_KEYS[currentKeyIndex];
}

function rotateApiKey() {
    currentKeyIndex = (currentKeyIndex + 1) % API_KEYS.length;
}

document.addEventListener('visibilitychange', () => {
    const video = document.querySelector('video');
    if (document.hidden && video) {
        const choice = confirm("YouTube No Ads:\nOK: Pop-up (PiP)\nCancel: Play in Background");
        if (choice) {
            if (document.pictureInPictureEnabled) video.requestPictureInPicture();
        } else {
            video.play();
        }
    }
});

async function fetchViralVideos() {
    const url = `https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails&chart=mostPopular&maxResults=20&regionCode=ID&key=${getActiveKey()}`;
    try {
        const res = await fetch(url);
        if (res.status === 403) {
            rotateApiKey();
            return fetchViralVideos();
        }
        const data = await res.json();
        renderGrid(data.items);
    } catch (err) {
        console.error(err);
    }
}

function renderGrid(videos) {
    const grid = document.getElementById('video-display');
    grid.innerHTML = '';
    videos.forEach(video => {
        const card = document.createElement('div');
        card.className = 'video-card';
        card.innerHTML = `
            <button class="remove-btn" onclick="event.stopPropagation(); this.parentElement.remove()">×</button>
            <div class="thumbnail-placeholder" style="background-image: url('${video.snippet.thumbnails.high.url}'); background-size: cover;"></div>
            <div class="video-info">
                <h3 class="video-title">${video.snippet.title}</h3>
                <p class="video-meta">${video.snippet.channelTitle}</p>
            </div>
        `;
        card.onclick = () => saveToHistory(video);
        grid.appendChild(card);
    });
}

function saveToHistory(video) {
    if (historyData.length >= MAX_HISTORY) historyData.shift();
    historyData.push({ id: video.id, title: video.snippet.title, date: Date.now() });
    localStorage.setItem('yt_no_ads_history', JSON.stringify(historyData));
}

document.getElementById('refresh-trigger').onclick = () => fetchViralVideos();

setInterval(() => {
    fetchViralVideos();
}, 8000);

fetchViralVideos();
