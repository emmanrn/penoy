export class SessionState {
	role = $state<string | null>(null);
	mode = $state<string | null>(null);
	roomCode = $state<string | null>(null);
	confirmedRoles = $state<string[]>([]);
	myChosenRole = $state<string | null>(null);

	// leaving the room entirely
	reset(): void {
		this.role = null;
		this.mode = null;
		this.roomCode = null;
		this.confirmedRoles = [];
		this.myChosenRole = null;
	}

	// both players are in, role picking begins
	startRoleChoice(): void {
		this.confirmedRoles = [];
		this.myChosenRole = null;
	}

	// the server rejected my confirm (the other player took that role)
	confirmRejected(confirmed: string[]): void {
		this.confirmedRoles = confirmed;
		this.myChosenRole = null;
	}

	// the other player left, so I'm back to waiting
	opponentLeft(): void {
		this.role = null;
		this.confirmedRoles = [];
		this.myChosenRole = null;
	}
}

export const session = new SessionState();