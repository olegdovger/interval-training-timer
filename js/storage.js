class Storage {
    constructor() {
        this.key = 'training-timer-history';
        this.maxHistory = 5;
    }

    getHistory() {
        try {
            const data = localStorage.getItem(this.key);
            return data ? JSON.parse(data) : [];
        } catch (e) {
            console.error('Error reading history:', e);
            return [];
        }
    }

    saveSession(session) {
        try {
            const history = this.getHistory();
            const newSession = {
                id: Date.now(),
                date: new Date().toISOString(),
                mode: session.mode,
                workTime: session.workTime,
                relaxTime: session.relaxTime,
                totalSets: session.totalSets,
                completedSets: session.completedSets,
                duration: session.duration,
                timestamp: Date.now()
            };
            
            history.unshift(newSession);
            
            if (history.length > this.maxHistory) {
                history.pop();
            }
            
            localStorage.setItem(this.key, JSON.stringify(history));
            return newSession;
        } catch (e) {
            console.error('Error saving session:', e);
            return null;
        }
    }

    clearHistory() {
        try {
            localStorage.removeItem(this.key);
            return true;
        } catch (e) {
            console.error('Error clearing history:', e);
            return false;
        }
    }

    deleteSession(id) {
        try {
            const history = this.getHistory();
            const filtered = history.filter(s => s.id !== id);
            localStorage.setItem(this.key, JSON.stringify(filtered));
            return true;
        } catch (e) {
            console.error('Error deleting session:', e);
            return false;
        }
    }

    formatDuration(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        if (mins > 0) {
            return `${mins}m ${secs}s`;
        }
        return `${secs}s`;
    }

    formatDate(isoString) {
        const date = new Date(isoString);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays < 7) return `${diffDays}d ago`;
        
        return date.toLocaleDateString();
    }
}

const storage = new Storage();
