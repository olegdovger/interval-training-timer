class Timer {
    constructor() {
        this.state = 'idle';
        this.mode = 'custom';
        this.workTime = 60;
        this.relaxTime = 30;
        this.totalSets = 5;
        this.currentSet = 0;
        this.currentPhase = 'work';
        this.timeRemaining = 0;
        this.totalTime = 0;
        this.startTime = 0;
        this.pausedTime = 0;
        this.animationFrame = null;
        this.wakeLock = null;
        
        this.onTick = null;
        this.onPhaseChange = null;
        this.onSetComplete = null;
        this.onComplete = null;
        this.onCountdown = null;
    }

    setMode(mode, options = {}) {
        this.mode = mode;
        
        switch(mode) {
            case '60-60':
                this.workTime = 60;
                this.relaxTime = 60;
                this.totalSets = 5;
                break;
            case '60-30':
                this.workTime = 60;
                this.relaxTime = 30;
                this.totalSets = 5;
                break;
            case '30-10':
                this.workTime = 30;
                this.relaxTime = 10;
                this.totalSets = 5;
                break;
            case 'custom':
            default:
                this.workTime = options.workTime || 60;
                this.relaxTime = options.relaxTime || 30;
                this.totalSets = options.totalSets || 5;
                break;
        }
    }

    async requestWakeLock() {
        try {
            if ('wakeLock' in navigator) {
                this.wakeLock = await navigator.wakeLock.request('screen');
                console.log('Wake lock acquired');
            }
        } catch (e) {
            console.log('Wake lock not supported or failed:', e);
        }
    }

    releaseWakeLock() {
        if (this.wakeLock) {
            this.wakeLock.release();
            this.wakeLock = null;
            console.log('Wake lock released');
        }
    }

    async start() {
        if (this.state === 'running') return;
        
        if (this.state === 'idle') {
            this.currentSet = 1;
            this.currentPhase = 'work';
            this.timeRemaining = this.workTime;
            this.totalTime = this.workTime;
        }

        this.state = 'running';
        this.startTime = performance.now() - this.pausedTime;
        
        await this.requestWakeLock();
        this.playPhaseStart();
        
        // Initial tick call to update display immediately
        if (this.onTick) {
            this.onTick({
                timeRemaining: this.timeRemaining,
                totalTime: this.totalTime,
                progress: 0,
                phase: this.currentPhase,
                currentSet: this.currentSet,
                totalSets: this.totalSets
            });
        }
        
        this.tick();
    }

    pause() {
        if (this.state !== 'running') return;
        
        this.state = 'paused';
        this.pausedTime = performance.now() - this.startTime;
        
        if (this.animationFrame) {
            cancelAnimationFrame(this.animationFrame);
            this.animationFrame = null;
        }
        
        this.releaseWakeLock();
    }

    stop() {
        this.state = 'idle';
        this.currentSet = 0;
        this.currentPhase = 'work';
        this.timeRemaining = 0;
        this.totalTime = 0;
        this.pausedTime = 0;
        this.startTime = 0;
        
        if (this.animationFrame) {
            cancelAnimationFrame(this.animationFrame);
            this.animationFrame = null;
        }
        
        this.releaseWakeLock();
        
        if (this.onTick) {
            this.onTick({
                timeRemaining: 0,
                totalTime: 0,
                progress: 0,
                phase: 'ready',
                currentSet: 0,
                totalSets: this.totalSets
            });
        }
    }

    tick() {
        if (this.state !== 'running') return;

        const now = performance.now();
        const elapsed = (now - this.startTime) / 1000;
        this.timeRemaining = Math.max(0, this.totalTime - elapsed);

        const progress = this.totalTime > 0 ? (this.totalTime - this.timeRemaining) / this.totalTime : 0;

        if (this.onTick) {
            this.onTick({
                timeRemaining: this.timeRemaining,
                totalTime: this.totalTime,
                progress: progress,
                phase: this.currentPhase,
                currentSet: this.currentSet,
                totalSets: this.totalSets
            });
        }

        if (this.timeRemaining <= 0) {
            this.handlePhaseComplete();
        } else if (this.timeRemaining <= 3 && this.timeRemaining > 2.9) {
            if (this.onCountdown) {
                this.onCountdown(false);
            }
        }

        if (this.state === 'running') {
            this.animationFrame = requestAnimationFrame(() => this.tick());
        }
    }

    handlePhaseComplete() {
        if (this.currentPhase === 'work') {
            if (this.onSetComplete) {
                this.onSetComplete(this.currentSet);
            }
            
            if (this.currentSet < this.totalSets) {
                this.currentPhase = 'relax';
                this.totalTime = this.relaxTime;
                this.timeRemaining = this.relaxTime;
                this.startTime = performance.now();
                this.pausedTime = 0;
                this.playPhaseStart();
                
                if (this.onPhaseChange) {
                    this.onPhaseChange('relax', this.currentSet);
                }
            } else {
                this.complete();
            }
        } else {
            this.currentSet++;
            this.currentPhase = 'work';
            this.totalTime = this.workTime;
            this.timeRemaining = this.workTime;
            this.startTime = performance.now();
            this.pausedTime = 0;
            this.playPhaseStart();
            
            if (this.onPhaseChange) {
                this.onPhaseChange('work', this.currentSet);
            }
        }
    }

    playPhaseStart() {
        if (this.onCountdown) {
            this.onCountdown(true);
        }
    }

    complete() {
        this.state = 'completed';
        this.releaseWakeLock();
        
        if (this.animationFrame) {
            cancelAnimationFrame(this.animationFrame);
            this.animationFrame = null;
        }

        if (this.onComplete) {
            this.onComplete({
                mode: this.mode,
                workTime: this.workTime,
                relaxTime: this.relaxTime,
                totalSets: this.totalSets,
                completedSets: this.totalSets
            });
        }
    }

    getState() {
        return {
            state: this.state,
            mode: this.mode,
            currentSet: this.currentSet,
            totalSets: this.totalSets,
            currentPhase: this.currentPhase,
            timeRemaining: this.timeRemaining,
            totalTime: this.totalTime
        };
    }
}

const timer = new Timer();
