// DOM Elements
const downloadForm = document.getElementById('download-form');
const urlInput = document.getElementById('url-input');
const loadingIndicator = document.getElementById('loading-indicator');
const resultsSection = document.getElementById('results-section');
const mediaContainer = document.getElementById('media-container');

// Web Component for Media Card
class MediaCard extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
    }

    connectedCallback() {
        const type = this.getAttribute('type');
        const title = this.getAttribute('title');
        const thumbnailUrl = this.getAttribute('thumbnail');
        const downloadUrl = this.getAttribute('download-url');

        this.shadowRoot.innerHTML = `
            <style>
                :host {
                    display: block;
                    background-color: #fff;
                    border-radius: 8px;
                    box-shadow: 0 1px 2px 0 rgba(60,64,67,0.3), 0 1px 3px 1px rgba(60,64,67,0.15);
                    overflow: hidden;
                    transition: transform 0.3s, box-shadow 0.3s;
                }
                :host(:hover) {
                    transform: translateY(-5px);
                    box-shadow: 0 4px 8px 3px rgba(60,64,67,0.15), 0 1px 3px 0 rgba(60,64,67,0.3);
                }
                .thumbnail {
                    width: 100%;
                    height: 120px;
                    background-color: #e0e0e0;
                    background-image: url(${thumbnailUrl});
                    background-size: cover;
                    background-position: center;
                }
                .info {
                    padding: 15px;
                }
                h3 {
                    font-size: 1rem;
                    margin: 0 0 10px;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }
                .download-btn {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    width: 100%;
                    padding: 10px;
                    font-size: 0.9rem;
                    font-weight: 500;
                    color: #fff;
                    background-color: var(--primary-color, #1a73e8);
                    border: none;
                    border-radius: 4px;
                    cursor: pointer;
                    transition: background-color 0.3s;
                    text-decoration: none;
                }
                .download-btn:hover {
                    background-color: var(--primary-color-dark, #1665c8);
                }
            </style>
            <div class="thumbnail"></div>
            <div class="info">
                <h3>${title}</h3>
                <a href="${downloadUrl}" class="download-btn" download>
                    <span class="button-text">${type.toUpperCase()} 다운로드</span>
                </a>
            </div>
        `;
    }
}
customElements.define('media-card', MediaCard);


// Event Listener for Form Submission
downloadForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const url = urlInput.value.trim();

    if (!url) {
        alert('URL을 입력해주세요.');
        return;
    }

    // --- UI 업데이트 ---
    // 결과 숨기기 및 로딩 표시
    resultsSection.classList.add('hidden');
    mediaContainer.innerHTML = '';
    loadingIndicator.classList.remove('hidden');

    // --- API 호출 시뮬레이션 ---
    // 실제 구현에서는 이 부분에 fetch()를 사용하여 백엔드 API와 통신합니다.
    console.log(`[시뮬레이션] '${url}'에 대한 미디어 분석 시작...`);
    
    setTimeout(() => {
        console.log('[시뮬레이션] 분석 완료. 미디어 정보를 수신했습니다.');

        // 가짜 미디어 데이터 생성
        const mockMediaData = [
            { type: 'video', title: '멋진 풍경 영상', thumbnailUrl: 'https://picsum.photos/seed/video1/300/200', downloadUrl: '#' },
            { type: 'image', title: '해변 스크린샷', thumbnailUrl: 'https://picsum.photos/seed/image1/300/200', downloadUrl: '#' },
            { type: 'image', title: '도시의 밤', thumbnailUrl: 'https://picsum.photos/seed/image2/300/200', downloadUrl: '#' },
            { type: 'audio', title: '배경 음악', thumbnailUrl: 'https://picsum.photos/seed/audio1/300/200', downloadUrl: '#' },
        ];

        // 로딩 숨기기
        loadingIndicator.classList.add('hidden');

        // 미디어 카드를 컨테이너에 추가
        if (mockMediaData.length > 0) {
            mockMediaData.forEach(media => {
                const mediaCard = document.createElement('media-card');
                mediaCard.setAttribute('type', media.type);
                mediaCard.setAttribute('title', media.title);
                mediaCard.setAttribute('thumbnail', media.thumbnailUrl);
                mediaCard.setAttribute('download-url', media.downloadUrl);
                mediaContainer.appendChild(mediaCard);
            });
            resultsSection.classList.remove('hidden');
        } else {
            alert('다운로드할 수 있는 미디어를 찾지 못했습니다.');
        }

    }, 2500); // 2.5초 지연
});