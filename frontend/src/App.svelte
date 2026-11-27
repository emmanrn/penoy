<script lang="ts">
	import { onDestroy, onMount } from 'svelte';
	import './app.css';
	import {
		cancelRole,
		chooseRole,
		chooseWord,
		confirmRole,
		connect,
		createRoom,
		joinRoom,
		leaveRoom,
		sendGuess,
		type IncomingWSMessage,
		type Mode
	} from './lib/ws';
	import Landing from './lib/components/Landing.svelte';
	import Waiting from './lib/components/Waiting.svelte';
	import Playing from './lib/components/Playing.svelte';
	import RoleChoice from './lib/components/RoleChoice.svelte';
	import type { RoleActions } from './lib/types';
	import { round } from './lib/round.svelte';
	import { session } from './lib/session.svelte';

	let gameState: 'landing' | 'waiting' | 'playing' | 'choosing_role' = $state('landing');
	let roomNotFound: boolean = $state(false);


	const handlers: Record<string, (msg: IncomingWSMessage) => void> = {
		room_joined(msg: IncomingWSMessage) {
			session.roomCode = msg.roomCode ?? null;
			round.reset();
			gameState = 'waiting';
			roomNotFound = false;
			if (session.roomCode) window.history.pushState({}, '', `/room/${session.roomCode}`);
		},
		room_not_found() {
			roomNotFound = true;
		},
		choose_role_phase() {
			gameState = 'choosing_role';
			session.startRoleChoice();
		},
		role_state(msg: IncomingWSMessage) {
			session.confirmedRoles = msg.confirmedRoles ?? [];
		},
		confirm_rejected(msg: IncomingWSMessage) {
			session.confirmRejected(msg.confirmedRoles ?? []);
		},
		round_start(msg: IncomingWSMessage) {
			gameState = 'playing';
			session.role = msg.role ?? session.role;
			round.start(msg.word ?? null, msg.roundEndsAt);
		},
		awaiting_word() {
			gameState = 'playing';
			round.waitForWord();
			session.mode = 'custom';
			session.role = 'clue-giver';
		},
		word_choices(msg: IncomingWSMessage) {
			gameState = 'playing';
			round.offerChoices(msg.words ?? []);
			session.role = msg.role ?? session.role;
		},
		waiting_word(msg: IncomingWSMessage) {
			gameState = 'playing';
			round.waitForWord();
			session.role = msg.role ?? session.role;
		},
		word_locked(msg: IncomingWSMessage) {
			round.lockWord(msg.word ?? null);
		},
		time_up(msg: IncomingWSMessage) {
			round.markTimeUp(msg.word ?? null);
		},
		correct_guess(msg: IncomingWSMessage) {
			round.markCorrect(msg.word ?? null);
		},
		round_end() {
			gameState = 'playing';
			round.reset();
		},
		opponent_left() {
			gameState = 'waiting';
			session.opponentLeft();
			round.reset();
		}
	};

	function handleMessage(msg: IncomingWSMessage): void {
		handlers[msg.type]?.(msg);
	}

	onMount(() => {
		connect(handleMessage, () => {
			const match = window.location.pathname.match(/^\/room\/([A-Za-z0-9]+)$/);
			if (match) {
				joinRoom(match[1]);
			}
		});
	});

	onDestroy(() => {
		round.stopCountdown();
	});

	function handleCreateRoom(mode: Mode): void {
		createRoom(mode); // can be 'custom' test it later
	}

	function handleJoinRoom(code: string): void {
		joinRoom(code);
	}

	function handleGuess(word: string): void {
		sendGuess(word);
	}

	function handleLeaveRoom(): void {
		leaveRoom();
		gameState = 'landing';
		session.reset();
		roomNotFound = false;
		round.reset();
		window.history.pushState({}, '', '/');
	}

	function handleChooseRole(r: 'clue-giver' | 'guesser'): void {
		session.myChosenRole = r;
		chooseRole(r);
	}

	function handleCancelRole(): void {
		session.myChosenRole = null;
		cancelRole();
	}

	function handleConfirmRole(): void {
		confirmRole();
	}

	function handleChooseWord(chosen: string): void {
		chooseWord(chosen);
	}

	const roleActions: RoleActions = {
		choose: handleChooseRole,
		cancel: handleCancelRole,
		confirm: handleConfirmRole
	};
</script>

{#if gameState === 'landing'}
	<Landing {handleCreateRoom} {handleJoinRoom} bind:roomNotFound />
{:else if gameState === 'waiting'}
	<Waiting roomCode={session.roomCode} {handleLeaveRoom} />
{:else if gameState === 'playing'}
	<Playing
		role={session.role}
		mode={session.mode}
		word={round.word}
		round_started={round.started}
		timeUp={round.timeUp}
		guessCorrect={round.guessCorrect}
		wordChoices={round.wordChoices}
		remainingSeconds={round.remainingSeconds}
		{handleLeaveRoom}
		{handleChooseWord}
		{handleGuess}
	/>
{:else if gameState === 'choosing_role'}
	<RoleChoice
		{roleActions}
		confirmedRoles={session.confirmedRoles}
		myChosenRole={session.myChosenRole}
	/>
{/if}
