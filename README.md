# Pinoy Henyo

A real-time, two-player web-based version of the popular Filipino guessing game, Pinoy Henyo. Built to let friends play together remotely, each player takes turns guessing a hidden word based on clues given by their partner. The game features real-time interactions, allowing players to enjoy the classic party game even when they're not in the same place.

## Features

- **Multiplayer Rooms** – Supports two players per room.
- **Shareable Room Links** – Allows players to invite others through a room URL.
- **Player Roles** – Supports role selection for the guessing game.
- **Real-Time Communication** – Uses WebSockets to synchronize game interactions between players.

## Tech Stack

- **Frontend:** Svelte, TypeScript
- **Backend:** Go
- **Communication:** WebSockets

### For testing purposes
> **_NOTE:_** make a new branch for testing
## Requirements
#### Bun

To install bun, paste this command in a terminal
```bash
powershell -c "irm bun.sh/install.ps1|iex"
```

Then check to see if bun is installed
```bash
bun --version
```

#### Go
To install Go, go to their [website](https://go.dev)

Go to downloads page, find your Operating System, if you download the windows installer, 
should already update the PATH, no manual updates needed. I think

Check to see if Go is installed
`go version`

## Setup

Clone the repository:

```bash
git clone https://github.com/emmanrn/penoy.git
cd penoy
```
### Backend
```bash
cd backend
go mod tidy
go run .
# runs on :8080
```

### Frontend
```bash
cd frontend
bun install
bun run dev
# runs on localhost:5173, open in browser
```

### Future Improvements

- Improve connection handling and reconnection support.
- Add additional custom mode so players can choose their own words to guess.
- Improve overall gameplay experience and interface.
