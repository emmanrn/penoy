import { startCountdown } from "./utils";

export class RoundState {
    word = $state<string | null>(null);
    wordChoices = $state<string[]>([]);
    started = $state(false);
	timeUp = $state(false);
	guessCorrect = $state(false);
	remainingSeconds = $state(0);

    private timer: ReturnType<typeof setInterval> | null = null;

    reset(): void {
        this.stopCountdown();
        this.word = null;
        this.wordChoices = [];
        this.started = false;
        this.timeUp = false;
        this.guessCorrect = false;
        this.remainingSeconds = 0;
    }

    start(word: string | null, durationMs?: number): void {
        this.reset();
        this.word = word;
        this.started = true;
        if (durationMs) this.beginCountdown(Date.now() + durationMs);
    }

    offerChoices(words: string[]): void {
        this.word = null;
        this.wordChoices = words;
    }

    waitForWord(): void {
        this.word = null;
    }

    lockWord(word: string | null): void {
        this.word = word;
    }

    markTimeUp(word: string | null): void {
        this.stopCountdown();
        this.timeUp = true;
        this.word = word ?? this.word;
    }

    markCorrect(word: string | null): void {
        this.stopCountdown();
        this.word = word;
        this.guessCorrect = true;
    }

    setRemainingTime(seconds: number): void {
        this.remainingSeconds = seconds;
    }

    	beginCountdown(endsAtMs: number): void {
		this.stopCountdown();
		this.timer = startCountdown(endsAtMs, (secs) => {
			this.remainingSeconds = secs;
			if (secs <= 0) this.stopCountdown();
		});
	}

	stopCountdown(): void {
		if (this.timer) {
			clearInterval(this.timer);
			this.timer = null;
		}
	}
}

export const round = new RoundState();