class App {
    constructor() {
        this.init();
    }

    init() {
        console.log('Training Timer initializing...');
        this.cacheElements();
        this.bindEvents();
        this.loadTheme();
        this.loadSettings();
        this.renderHistory();
        
        // Initialize timer with default mode
        timer.setMode('custom', { workTime: 60, relaxTime: 30, totalSets: 5 });
        
        this.updateTimerDisplay({
            timeRemaining: 0,
            totalTime: 0,
            progress: 0,
            phase: 'ready',
            currentSet: 0,
            totalSets: 5
        });
        
        console.log('Training Timer initialized successfully!');
    }

    cacheElements() {
        this.elements = {
            app: document.getElementById('app'),
            themeToggle: document.getElementById('themeToggle'),
            historyBtn: document.getElementById('historyBtn'),
            settingsBtn: document.getElementById('settingsBtn'),
            closeHistory: document.getElementById('closeHistory'),
            closeSettings: document.getElementById('closeSettings'),
            overlay: document.getElementById('overlay'),
            historyPanel: document.getElementById('historyPanel'),
            settingsPanel: document.getElementById('settingsPanel'),
            historyList: document.getElementById('historyList'),
            clearHistory: document.getElementById('clearHistory'),
            modeSelector: document.getElementById('modeSelector'),
            customInputs: document.getElementById('customInputs'),
            workTime: document.getElementById('workTime'),
            relaxTime: document.getElementById('relaxTime'),
            totalSets: document.getElementById('totalSets'),
            startBtn: document.getElementById('startBtn'),
            pauseBtn: document.getElementById('pauseBtn'),
            stopBtn: document.getElementById('stopBtn'),
            timerValue: document.getElementById('timerValue'),
            timerPhase: document.getElementById('timerPhase'),
            timerSets: document.getElementById('timerSets'),
            progressRing: document.getElementById('progressRing'),
            animationsToggle: document.getElementById('animationsToggle'),
            soundsToggle: document.getElementById('soundsToggle')
        };
    }

    bindEvents() {
        this.elements.themeToggle.addEventListener('click', () => this.toggleTheme());
        this.elements.historyBtn.addEventListener('click', () => this.openHistory());
        this.elements.settingsBtn.addEventListener('click', () => this.openSettings());
        this.elements.closeHistory.addEventListener('click', () => this.closePanels());
        this.elements.closeSettings.addEventListener('click', () => this.closePanels());
        this.elements.overlay.addEventListener('click', () => this.closePanels());
        this.elements.clearHistory.addEventListener('click', () => this.clearHistory());
        
        this.elements.modeSelector.addEventListener('click', (e) => {
            const btn = e.target.closest('.mode-btn');
            if (btn) this.selectMode(btn.dataset.mode);
        });

        this.elements.startBtn.addEventListener('click', () => this.start());
        this.elements.pauseBtn.addEventListener('click', () => this.pause());
        this.elements.stopBtn.addEventListener('click', () => this.stop());

        this.elements.animationsToggle.addEventListener('change', (e) => {
            this.setAnimations(e.target.checked);
        });

        this.elements.soundsToggle.addEventListener('change', (e) => {
            audioManager.setEnabled(e.target.checked);
            localStorage.setItem('training-timer-sounds', e.target.checked);
        });

        this.elements.workTime.addEventListener('change', () => this.updateCustomMode());
        this.elements.relaxTime.addEventListener('change', () => this.updateCustomMode());
        this.elements.totalSets.addEventListener('change', () => this.updateCustomMode());

        timer.onTick = (data) => this.updateTimerDisplay(data);
        timer.onPhaseChange = (phase, set) => this.handlePhaseChange(phase, set);
        timer.onSetComplete = (set) => this.handleSetComplete(set);
        timer.onComplete = (data) => this.handleComplete(data);
        timer.onCountdown = (isStart) => this.handleCountdown(isStart);
    }

    loadTheme() {
        const savedTheme = localStorage.getItem('training-timer-theme') || 'dark';
        document.documentElement.setAttribute('data-theme', savedTheme);
    }

    toggleTheme() {
        const current = document.documentElement.getAttribute('data-theme');
        const next = current === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
        localStorage.setItem('training-timer-theme', next);
    }

    loadSettings() {
        const animations = localStorage.getItem('training-timer-animations');
        const sounds = localStorage.getItem('training-timer-sounds');
        
        this.elements.animationsToggle.checked = animations !== 'false';
        this.elements.soundsToggle.checked = sounds !== 'false';
        
        this.setAnimations(this.elements.animationsToggle.checked);
        audioManager.setEnabled(this.elements.soundsToggle.checked);
    }

    setAnimations(enabled) {
        this.elements.app.setAttribute('data-animations', enabled);
        localStorage.setItem('training-timer-animations', enabled);
    }

    openHistory() {
        this.elements.historyPanel.classList.add('active');
        this.elements.overlay.classList.add('active');
        this.renderHistory();
    }

    openSettings() {
        this.elements.settingsPanel.classList.add('active');
        this.elements.overlay.classList.add('active');
    }

    closePanels() {
        this.elements.historyPanel.classList.remove('active');
        this.elements.settingsPanel.classList.remove('active');
        this.elements.overlay.classList.remove('active');
    }

    renderHistory() {
        const history = storage.getHistory();
        
        if (history.length === 0) {
            this.elements.historyList.innerHTML = '<p class="history-empty">No completed sessions yet</p>';
            return;
        }

        this.elements.historyList.innerHTML = history.map(session => `
            <div class="history-item">
                <div class="history-item-header">
                    <span class="history-item-mode">${this.formatModeName(session.mode)}</span>
                    <span class="history-item-date">${storage.formatDate(session.date)}</span>
                </div>
                <div class="history-item-stats">
                    <span>${session.completedSets}/${session.totalSets} sets</span>
                    <span>${storage.formatDuration(session.duration)}</span>
                </div>
                <button class="history-item-repeat" data-id="${session.id}">Repeat</button>
            </div>
        `).join('');

        this.elements.historyList.querySelectorAll('.history-item-repeat').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const session = history.find(s => s.id === parseInt(e.target.dataset.id));
                if (session) this.repeatSession(session);
            });
        });
    }

    formatModeName(mode) {
        const names = {
            'custom': 'Custom',
            '60-60': '5×60/60',
            '60-30': '5×60/30',
            '30-10': '5×30/10'
        };
        return names[mode] || mode;
    }

    clearHistory() {
        if (confirm('Clear all history?')) {
            storage.clearHistory();
            this.renderHistory();
        }
    }

    selectMode(mode) {
        console.log('Selecting mode:', mode);
        this.elements.modeSelector.querySelectorAll('.mode-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.mode === mode);
        });

        if (mode === 'custom') {
            this.elements.customInputs.classList.remove('hidden');
            this.updateCustomMode();
        } else {
            this.elements.customInputs.classList.add('hidden');
            timer.setMode(mode);
        }

        if (timer.state !== 'running') {
            this.updateTimerDisplay({
                timeRemaining: 0,
                totalTime: 0,
                progress: 0,
                phase: 'ready',
                currentSet: 0,
                totalSets: timer.totalSets
            });
        }
    }

    updateCustomMode() {
        const workTime = parseInt(this.elements.workTime.value) || 60;
        const relaxTime = parseInt(this.elements.relaxTime.value) || 30;
        const totalSets = parseInt(this.elements.totalSets.value) || 5;
        
        timer.setMode('custom', { workTime, relaxTime, totalSets });
        
        if (timer.state !== 'running') {
            this.updateTimerDisplay({
                timeRemaining: 0,
                totalTime: 0,
                progress: 0,
                phase: 'ready',
                currentSet: 0,
                totalSets: totalSets
            });
        }
    }

    start() {
        const mode = this.elements.modeSelector.querySelector('.mode-btn.active').dataset.mode;
        
        if (mode === 'custom') {
            const workTime = parseInt(this.elements.workTime.value) || 60;
            const relaxTime = parseInt(this.elements.relaxTime.value) || 30;
            const totalSets = parseInt(this.elements.totalSets.value) || 5;
            timer.setMode('custom', { workTime, relaxTime, totalSets });
        } else {
            timer.setMode(mode);
        }

        timer.start();
        this.updateControls('running');
        audioManager.playStart();
    }

    pause() {
        timer.pause();
        this.updateControls('paused');
        audioManager.playPause();
    }

    stop() {
        timer.stop();
        this.updateControls('idle');
        audioManager.playStop();
    }

    updateControls(state) {
        this.elements.startBtn.disabled = state === 'running';
        this.elements.pauseBtn.disabled = state !== 'running';
        this.elements.stopBtn.disabled = state === 'idle';
        
        this.elements.modeSelector.querySelectorAll('.mode-btn').forEach(btn => {
            btn.disabled = state === 'running';
        });
        
        this.elements.workTime.disabled = state !== 'idle';
        this.elements.relaxTime.disabled = state !== 'idle';
        this.elements.totalSets.disabled = state !== 'idle';
    }

    updateTimerDisplay(data) {
        const minutes = Math.floor(data.timeRemaining / 60);
        const seconds = Math.floor(data.timeRemaining % 60);
        this.elements.timerValue.textContent = 
            `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        
        this.elements.timerPhase.textContent = 
            data.phase === 'ready' ? 'Ready' : data.phase === 'work' ? 'Work' : 'Relax';
        this.elements.timerPhase.className = 'timer-phase ' + data.phase;
        
        this.elements.timerSets.textContent = 
            data.currentSet === 0 ? `Ready for ${data.totalSets} sets` : `Set ${data.currentSet} of ${data.totalSets}`;
        
        const circumference = 2 * Math.PI * 54;
        const offset = circumference - (data.progress * circumference);
        this.elements.progressRing.style.strokeDashoffset = offset;
        
        const isWork = data.phase === 'work';
        this.elements.progressRing.style.stroke = isWork ? 'var(--work-color)' : 'var(--relax-color)';
        
        if (data.phase === 'work' && data.timeRemaining > 0) {
            this.elements.timerValue.classList.add('pulse');
        } else {
            this.elements.timerValue.classList.remove('pulse');
        }
    }

    handlePhaseChange(phase, set) {
        audioManager.playPhaseChange(phase === 'work');
    }

    handleSetComplete(set) {
        console.log(`Set ${set} completed`);
    }

    handleCountdown(isStart) {
        audioManager.playCountdown(isStart);
    }

    handleComplete(data) {
        this.updateControls('idle');
        audioManager.playComplete();
        
        const session = {
            ...data,
            duration: data.totalSets * (data.workTime + data.relaxTime) - data.relaxTime
        };
        
        storage.saveSession(session);
        
        setTimeout(() => {
            alert('Training complete! Great job!');
        }, 500);
    }

    repeatSession(session) {
        this.closePanels();
        
        if (session.mode === 'custom') {
            this.elements.workTime.value = session.workTime;
            this.elements.relaxTime.value = session.relaxTime;
            this.elements.totalSets.value = session.totalSets;
            this.selectMode('custom');
        } else {
            this.selectMode(session.mode);
        }
        
        this.stop();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, starting app...');
    try {
        window.trainingTimerApp = new App();
    } catch (error) {
        console.error('Failed to initialize app:', error);
    }
});
