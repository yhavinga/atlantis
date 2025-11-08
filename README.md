# Chain Reaction - Two-Player Board Game

A strategic two-player board game where players place discs on a grid and trigger chain reactions when cells overflow.

## Game Rules

### Basic Concepts
- **Players**: Two players - Black and White
- **Board**: A grid where each cell can contain discs
- **Goal**: Capture all opponent's discs by triggering chain reactions

### Cell Capacity
Each cell has a maximum capacity based on its position:
- **Corner cells** (2 sides): Maximum 2 discs
- **Edge cells** (3 sides): Maximum 3 discs
- **Inner cells** (4 sides): Maximum 4 discs

### Placing Discs
- You can only place a disc in:
  - An empty cell
  - A cell that already contains your color
- You cannot place a disc in a cell occupied by your opponent

### Overflow Mechanism
When you place a disc that exceeds the cell's capacity:
1. The cell retains 1 disc
2. Each adjacent cell receives 1 disc
3. All discs in adjacent cells change to your color
4. This can trigger a **chain reaction** if adjacent cells also overflow

### Winning
- A player wins when all discs on the board are their color
- The game only checks for a winner after both players have made at least one move

## How to Play

1. Open `index.html` in a web browser
2. Black player goes first
3. Click on any empty cell or a cell with your color to place a disc
4. Watch for chain reactions when cells overflow
5. The game automatically switches turns
6. Win by capturing all opponent's discs

## Features

- **Visual Feedback**: Animated discs and overflow effects
- **Chain Reactions**: Automatic handling of cascading overflows
- **Game State**: Shows current player and win conditions
- **Reset**: Start a new game at any time

## Technical Details

- Pure HTML, CSS, and JavaScript
- No external dependencies
- Responsive design
- Configurable board size (default: 6x8)

## Strategy Tips

- Corner and edge cells overflow more easily (lower capacity)
- Plan ahead for chain reactions
- Control the center of the board for maximum influence
- Watch out for opponent setups that could trigger massive chain reactions

Enjoy the game!
