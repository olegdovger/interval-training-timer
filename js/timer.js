class Timer {
  constructor() {
    this.state = "idle";
    this.mode = "custom";
    this.workTime = 60;
    this.relaxTime = 30;
    this.totalSets = 5;
    this.currentSet = 0;
    this.currentPhase = "work";
    this.timeRemaining = 0;
    this.totalTime = 0;
    this.startTime = 0;
    this.pausedTime = 0;
    this.animationFrame = null;
    this.wakeLock = null;

    // Countdown state
    this.countdownActive = false;
    this.countdownValue = 5;
    this.countdownStartTime = 0;

    // Sound tracking to prevent duplicates
    this.soundsPlayed = {
      tenSecond: false,
      threeSecond: false,
      twoSecond: false,
      oneSecond: false,
    };

    this.onTick = null;
    this.onPhaseChange = null;
    this.onSetComplete = null;
    this.onComplete = null;
    this.onCountdown = null;
    this.onCountdownTick = null;
    this.onWorkPhaseComplete = null;
  }

  setMode(mode, options = {}) {
    this.mode = mode;

    switch (mode) {
      case "60-60":
        this.workTime = 60;
        this.relaxTime = 60;
        this.totalSets = 5;
        break;
      case "60-30":
        this.workTime = 60;
        this.relaxTime = 30;
        this.totalSets = 5;
        break;
      case "30-10":
        this.workTime = 30;
        this.relaxTime = 10;
        this.totalSets = 5;
        break;
      case "custom":
      default:
        this.workTime = options.workTime || 60;
        this.relaxTime = options.relaxTime || 30;
        this.totalSets = options.totalSets || 5;
        break;
    }
  }

  async requestWakeLock() {
    try {
      if ("wakeLock" in navigator) {
        this.wakeLock = await navigator.wakeLock.request("screen");
        console.log("Wake lock acquired");
      }
    } catch (e) {
      console.log("Wake lock not supported or failed:", e);
    }
  }

  releaseWakeLock() {
    if (this.wakeLock) {
      this.wakeLock.release();
      this.wakeLock = null;
      console.log("Wake lock released");
    }
  }

  resetSoundFlags() {
    this.soundsPlayed = {
      tenSecond: false,
      threeSecond: false,
      twoSecond: false,
      oneSecond: false,
    };
  }

  async start() {
    if (this.state === "running") return;

    if (this.state === "idle" || this.state === "completed") {
      // Start countdown sequence
      this.countdownActive = true;
      this.countdownValue = 5;
      this.currentSet = 1;
      this.currentPhase = "work";
      this.state = "countdown";

      await this.requestWakeLock();
      this.startCountdown();
      return;
    }

    // Resume from pause
    this.state = "running";
    this.startTime = performance.now() - this.pausedTime;
    await this.requestWakeLock();
    this.tick();
  }

  startCountdown() {
    this.countdownStartTime = performance.now();
    this.countdownValue = 5;

    // Play first beep immediately
    if (this.onCountdownTick) {
      this.onCountdownTick(5);
    }

    this.countdownTick();
  }

  countdownTick() {
    if (this.state !== "countdown") return;

    const now = performance.now();
    const elapsed = (now - this.countdownStartTime) / 1000;
    const currentCount = 5 - Math.floor(elapsed);

    if (currentCount !== this.countdownValue && currentCount >= 1) {
      this.countdownValue = currentCount;
      if (this.onCountdownTick) {
        this.onCountdownTick(currentCount);
      }
    }

    // Update display during countdown
    if (this.onTick) {
      this.onTick({
        timeRemaining: this.countdownValue,
        totalTime: 5,
        progress: (5 - this.countdownValue) / 5,
        phase: "countdown",
        currentSet: this.currentSet,
        totalSets: this.totalSets,
      });
    }

    if (elapsed >= 5) {
      // Countdown complete, start timer
      this.countdownActive = false;
      this.state = "running";
      this.timeRemaining = this.workTime;
      this.totalTime = this.workTime;
      this.startTime = performance.now();
      this.pausedTime = 0;
      this.resetSoundFlags();

      if (this.onCountdown) {
        this.onCountdown(true);
      }

      this.tick();
      return;
    }

    this.animationFrame = requestAnimationFrame(() => this.countdownTick());
  }

  pause() {
    if (this.state !== "running") return;

    this.state = "paused";
    this.pausedTime = performance.now() - this.startTime;

    if (this.animationFrame) {
      cancelAnimationFrame(this.animationFrame);
      this.animationFrame = null;
    }

    this.releaseWakeLock();
  }

  stop() {
    const wasRunning = this.state === "running" || this.state === "countdown";

    this.state = "idle";
    this.currentSet = 0;
    this.currentPhase = "work";
    this.timeRemaining = 0;
    this.totalTime = 0;
    this.pausedTime = 0;
    this.startTime = 0;
    this.countdownActive = false;
    this.countdownValue = 5;
    this.resetSoundFlags();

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
        phase: "ready",
        currentSet: 0,
        totalSets: this.totalSets,
      });
    }
  }

  tick() {
    if (this.state !== "running") return;

    const now = performance.now();
    const elapsed = (now - this.startTime) / 1000;
    this.timeRemaining = Math.max(0, this.totalTime - elapsed);

    const progress =
      this.totalTime > 0
        ? (this.totalTime - this.timeRemaining) / this.totalTime
        : 0;

    // Trigger sounds based on time remaining
    this.checkSoundTriggers();

    if (this.onTick) {
      this.onTick({
        timeRemaining: this.timeRemaining,
        totalTime: this.totalTime,
        progress: progress,
        phase: this.currentPhase,
        currentSet: this.currentSet,
        totalSets: this.totalSets,
      });
    }

    if (this.timeRemaining <= 0) {
      this.handlePhaseComplete();
    }

    if (this.state === "running") {
      this.animationFrame = requestAnimationFrame(() => this.tick());
    }
  }

  checkSoundTriggers() {
    const time = Math.ceil(this.timeRemaining);

    if (this.currentPhase === "work") {
      // 10 second warning
      if (time === 10 && !this.soundsPlayed.tenSecond) {
        this.soundsPlayed.tenSecond = true;
        if (this.onCountdown) {
          this.onCountdown(false, "ten");
        }
      }

      // Last 3 seconds
      if (time === 3 && !this.soundsPlayed.threeSecond) {
        this.soundsPlayed.threeSecond = true;
        if (this.onCountdown) {
          this.onCountdown(false, "final");
        }
      }

      if (time === 2 && !this.soundsPlayed.twoSecond) {
        this.soundsPlayed.twoSecond = true;
        if (this.onCountdown) {
          this.onCountdown(false, "final");
        }
      }

      if (time === 1 && !this.soundsPlayed.oneSecond) {
        this.soundsPlayed.oneSecond = true;
        if (this.onCountdown) {
          this.onCountdown(false, "final");
        }
      }
    } else if (this.currentPhase === "relax") {
      // Last 3 seconds of relax
      if (time === 3 && !this.soundsPlayed.threeSecond) {
        this.soundsPlayed.threeSecond = true;
        if (this.onCountdown) {
          this.onCountdown(false, "final");
        }
      }

      if (time === 2 && !this.soundsPlayed.twoSecond) {
        this.soundsPlayed.twoSecond = true;
        if (this.onCountdown) {
          this.onCountdown(false, "final");
        }
      }

      if (time === 1 && !this.soundsPlayed.oneSecond) {
        this.soundsPlayed.oneSecond = true;
        if (this.onCountdown) {
          this.onCountdown(false, "final");
        }
      }
    }
  }

  handlePhaseComplete() {
    if (this.currentPhase === "work") {
      // Play long beep for work phase complete
      if (this.onWorkPhaseComplete) {
        this.onWorkPhaseComplete();
      }

      if (this.onSetComplete) {
        this.onSetComplete(this.currentSet);
      }

      if (this.currentSet < this.totalSets) {
        this.currentPhase = "relax";
        this.totalTime = this.relaxTime;
        this.timeRemaining = this.relaxTime;
        this.startTime = performance.now();
        this.pausedTime = 0;
        this.resetSoundFlags();

        if (this.onPhaseChange) {
          this.onPhaseChange("relax", this.currentSet);
        }
      } else {
        this.complete();
      }
    } else {
      // Relax phase complete, start next work phase
      this.currentSet++;
      this.currentPhase = "work";
      this.totalTime = this.workTime;
      this.timeRemaining = this.workTime;
      this.startTime = performance.now();
      this.pausedTime = 0;
      this.resetSoundFlags();

      if (this.onPhaseChange) {
        this.onPhaseChange("work", this.currentSet);
      }
    }
  }

  complete() {
    this.state = "completed";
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
        completedSets: this.totalSets,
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
      totalTime: this.totalTime,
      countdownActive: this.countdownActive,
      countdownValue: this.countdownValue,
    };
  }
}

const timer = new Timer();
