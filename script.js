// 미션 데이터 구분화 (type 속성 추가)
const missions = [
    { type: "posture", category: "🧘‍♂️ 바른 자세 퀘스트", text: "어깨 힘 빼고 자세 고치기" },
    { type: "posture", category: "🧘‍♂️ 바른 자세 퀘스트", text: "허리를 펴고 앉기" },
    { type: "posture", category: "🧘‍♂️ 바른 자세 퀘스트", text: "20초 동안 먼 곳 바라보기" },
    { type: "posture", category: "🧘‍♂️ 바른 자세 퀘스트", text: "화면 밝기를 한 단계 낮추기" },
    { type: "posture", category: "🧘‍♂️ 바른 자세 퀘스트", text: "책상에서 잠깐 시선 떼기" },
    
    { type: "exercise", category: "🏃‍♂️ 1분 운동 퀘스트", text: "목을 천천히 좌우로 돌리기" },
    { type: "exercise", category: "🏃‍♂️ 1분 운동 퀘스트", text: "눈 감고 10초 쉬기" },
    { type: "exercise", category: "🏃‍♂️ 1분 운동 퀘스트", text: "눈을 천천히 깜빡이기 10회" },
    { type: "exercise", category: "🏃‍♂️ 1분 운동 퀘스트", text: "손바닥을 비벼 눈 주변에 가볍게 대기" },
    { type: "exercise", category: "🏃‍♂️ 1분 운동 퀘스트", text: "30초 동안 화면을 보지 않기" },
    
    { type: "water", category: "💧 물 마시기 퀘스트", text: "물 한 모금 마시기" },
    { type: "water", category: "💧 물 마시기 퀘스트", text: "미지근한 물 반 잔 마시기" },
    { type: "water", category: "💧 물 마시기 퀘스트", text: "오늘 마신 물 컵 가볍게 헹궈두기" },
    { type: "water", category: "💧 물 마시기 퀘스트", text: "일어서서 물 한 모금 마시기" },
    { type: "water", category: "💧 물 마시기 퀘스트", text: "물을 아주 조금씩 세번에 나누어 마시기" }
];

// 내부 상태 변수들
let score = 0;
let currentMission = null;
let completedLogs = [];

// DOM 요소 매핑
const categorySelect = document.getElementById('category-select');
const missionCategoryEl = document.getElementById('mission-category');
const missionTextEl = document.getElementById('mission-text');
const drawBtn = document.getElementById('draw-btn');
const completeBtn = document.getElementById('complete-btn');
const userScoreEl = document.getElementById('user-score');
const userLevelEl = document.getElementById('user-level');
const progressBar = document.getElementById('progress-bar');
const levelTip = document.getElementById('level-tip');
const logListEl = document.getElementById('log-list');

// 초기 구동 시 LocalStorage 데이터 복원 로직
function init() {
    if (localStorage.getItem('hq_score')) {
        score = parseInt(localStorage.getItem('hq_score'), 10);
    }
    if (localStorage.getItem('hq_logs')) {
        completedLogs = JSON.parse(localStorage.getItem('hq_logs'));
    }
    updateStatusBoard();
    updateLogList();
}

// 점수 상태에 따른 레벨 계산 및 UI 바 갱신 함수
function updateStatusBoard() {
    userScoreEl.textContent = score;
    
    const xpPerLevel = 100; // 100점당 1레벨업
    const currentLevelNum = Math.floor(score / xpPerLevel) + 1;
    const currentXpInLevel = score % xpPerLevel;
    
    // 레벨 칭호 부여
    let levelTitle = "새싹";
    if (currentLevelNum >= 4) levelTitle = "마스터";
    else if (currentLevelNum === 3) levelTitle = "프로";
    else if (currentLevelNum === 2) levelTitle = "주니어";
    
    userLevelEl.textContent = `LV.${currentLevelNum} ${levelTitle}`;
    
    // 프로그레스 바 계산
    const progressPercent = (currentXpInLevel / xpPerLevel) * 100;
    progressBar.style.width = `${progressPercent}%`;
    
    // 가이드 텍스트
    const remainingXp = xpPerLevel - currentXpInLevel;
    levelTip.textContent = `다음 레벨까지 ${remainingXp} XP 남음`;
}

// 최근 완료 기록 UI 갱신 함수
function updateLogList() {
    if (completedLogs.length === 0) {
        logListEl.innerHTML = '<li class="empty-log">아직 완료한 기록이 없습니다.</li>';
        return;
    }
    
    logListEl.innerHTML = '';
    completedLogs.forEach(log => {
        const li = document.createElement('li');
        li.className = 'log-item';
        li.innerHTML = `
            <span class="log-text">✅ [${log.cat}] ${log.text}</span>
            <span class="log-time">${log.time}</span>
        `;
        logListEl.appendChild(li);
    });
}

// 미션 무작위 뽑기 기능
function drawMission() {
    const selectedFilter = categorySelect.value;
    
    // 선택된 카테고리에 맞는 리스트 필터링 (오타 수정: m -> m.type → m => m.type)
    let filteredMissions = missions.filter(m => m.type === selectedFilter);
    if (selectedFilter === 'all') {
        filteredMissions = missions;
    }
    
    // 랜덤 추출
    const randomIndex = Math.floor(Math.random() * filteredMissions.length);
    currentMission = filteredMissions[randomIndex];
    
    // 화면 매핑 및 스타일 변경
    missionTextEl.textContent = currentMission.text;
    missionCategoryEl.textContent = currentMission.category;
    
    // 스타일 테마 매핑
    missionCategoryEl.className = `category-badge ${currentMission.type}`;
    
    // 완료 버튼 열기
    completeBtn.style.display = 'inline-block';
}

// 완료했어요! 클릭 기능
function completeMission() {
    if (!currentMission) return;
    
    // 1. 점수 상승 (미션당 20점)
    score += 20;
    localStorage.setItem('hq_score', score);
    updateStatusBoard();
    
    // 2. 시간 기록 스탬프 생성
    const now = new Date();
    const timeString = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    
    const newLog = {
        cat: currentMission.category.split(' ')[1], // 이모지 제외한 텍스트만 추출
        text: currentMission.text,
        time: timeString
    };
    
    // 3. 기록 배열 관리 (최근 5개만 남기기)
    completedLogs.unshift(newLog); // 맨 앞에 추가
    if (completedLogs.length > 5) {
        completedLogs.pop(); // 오래된 기록 제거
    }
    localStorage.setItem('hq_logs', JSON.stringify(completedLogs));
    updateLogList();
    
    // 4. UI 피드백 후 리셋
    missionTextEl.textContent = "🎉 성공적으로 완료하여 20 XP를 얻었습니다! 새로운 퀘스트를 뽑아보세요.";
    completeBtn.style.display = 'none';
    currentMission = null;
}

// 이벤트 핸들러 등록
drawBtn.addEventListener('click', drawMission);
completeBtn.addEventListener('click', completeMission);

// 앱 시작 실행
init();
