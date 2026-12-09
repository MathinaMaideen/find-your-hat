// const prompt = require("prompt-sync")({ sigint: true });
import promptSync from "prompt-sync";
import process from "process";
const prompt = promptSync({ sigint: true });

// TODO: Game elements/assets constants
const HAT = "^";
const HOLE = "O";
const GRASS = "░";
const PLAYER = "*";

// TODO: UP / DOWN / LEFT / RIGHT / QUIT keyboard constants
const UP = "W";
const DOWN = "S";
const LEFT = "A";
const RIGHT = "D";
const QUIT = "Q";

// TODO: MSG_UP / MSG_DOWN / MSG_LEFT / MSG_RIGHT / MSG_ QUIT / MSG_INVALID message constants
const FEEDBACK_UP = "You moved up.";
const FEEDBACK_DOWN = "You moved down.";
const FEEDBACK_LEFT = "You moved left.";
const FEEDBACK_RIGHT = "You moved right.";
const FEEDBACK_QUIT = "You have quit the game.";
const FEEDBACK_INVALID = "Invalid key.";

// TODO: WIN / LOSE / OUT / QUIT / MOVE messages constants
const FEEDBACK_WIN_MSG = "Congratulations, you won!";
const FEEDBACK_LOSE_MSG = "Game over. You fell into the hole!";
const FEEDBACK_OUT_MSG = "Game over. You stepped out of the field!";
const FEEDBACK_QUIT_MSG = "Thank you for playing. Good bye.";
const FEEDBACK_MOVE_MSG =
  "Enter (w)up, (s)down, (a)left, (d)right or (q) quit: ";

// TODO: MAP ROWS, COLUMNS AND PERCENTAGE
const ROWS = 10;
const COLS = 10;
const PERCENT = 0.2; // random number of holes in the field

class Field {
  // TODO: constructor, a built-in method of a class (invoked when an object of a class is instantiated)
  constructor(map) {
    this.gamePlay = false; // prepare the start of the game
    this.field = map; // prepare the field (map)
    // AMENDED (1): store the player's position on the instance, starting at row 0, col 0 (upper-left)
    // so that every move can update it and every check can read it
    this.row = 0; // player's current row (0 = top row)
    this.col = 0; // player's current column (0 = left column)
  }

  // TODO: generateField is a static method, returning a 2D array of the fields
  static generateField(rows, cols, percent) {
    const map = []; // map stores the 2D array
    for (let i = 0; i < rows; i++) {
      // row
      map[i] = [];

      for (let j = 0; j < cols; j++) {
        // column
        map[i][j] = Math.random() < percent ? HOLE : GRASS; // 20% HOLES, 80% GRASS
      }
    }

    return map; // returns a 2D array of the game map
  }

  // AMENDED (9): isSolvable is a NEW static method. It checks that a board can actually be won,
  // meaning there is a path of safe squares (not holes) from the start [0][0] to the hat.
  // It works like spreading water from the start: visit every safe square we can reach, and see
  // whether the hat is one of them. It returns true (winnable) or false (blocked by holes).
  static isSolvable(map) {
    const rows = map.length; // number of rows in the map
    const cols = map[0].length; // number of columns in the map

    // visited remembers the squares we have already looked at, so we never check a square twice
    const visited = [];
    for (let i = 0; i < rows; i++) {
      visited[i] = [];
      for (let j = 0; j < cols; j++) {
        visited[i][j] = false; // nothing has been visited yet
      }
    }

    // toVisit is a list of squares waiting to be checked. We begin at the player's start [0][0]
    // (the player always starts there, even if the random map put a hole on that square)
    const toVisit = [[0, 0]];
    visited[0][0] = true;

    // the 4 possible moves: up, down, left, right (as row and column changes)
    const moves = [
      [-1, 0], // up
      [1, 0], // down
      [0, -1], // left
      [0, 1], // right
    ];

    // keep going until there are no more squares waiting to be checked
    while (toVisit.length > 0) {
      const [row, col] = toVisit.shift(); // take the first square from the list

      // try each of the 4 moves from this square
      for (const [rowMove, colMove] of moves) {
        const newRow = row + rowMove;
        const newCol = col + colMove;

        // skip squares that are outside the field
        if (newRow < 0 || newRow >= rows || newCol < 0 || newCol >= cols) {
          continue;
        }
        // skip squares we have already visited
        if (visited[newRow][newCol]) {
          continue;
        }
        // skip holes, because the player would fall in and the path stops there
        if (map[newRow][newCol] === HOLE) {
          continue;
        }
        // found the hat through safe squares, so the board can be won
        if (map[newRow][newCol] === HAT) {
          return true;
        }

        visited[newRow][newCol] = true; // remember this square
        toVisit.push([newRow, newCol]); // and check its neighbours later
      }
    }

    return false; // every reachable safe square was checked and the hat was not found
  }

  // TODO: welcomeMessage is a static method, displays a string
  static welcomeMessage(msg) {
    console.log(msg);
  }

  // TODO: setHat positions the hat along a random x and y position within field array
  // !! TODO: Ensure that that HAT does not sit on field[0][0]
  setHat() {
    // AMENDED (6): pick a random position again and again until it is NOT field[0][0],
    // otherwise the hat would sit on the player's starting square (and overwrite the player)
    let x = 0;
    let y = 0;
    while (x === 0 && y === 0) {
      // AMENDED (8): size is read from the field itself (this.field.length / this.field[0].length)
      // instead of the global ROWS / COLS constants
      x = Math.floor(Math.random() * this.field.length);
      y = Math.floor(Math.random() * this.field[0].length);
    }
    this.field[x][y] = HAT;
  }

  // TODO: printField displays the updated status of the field position
  printField() {
    this.field.forEach((row) => {
      console.log(row.join(""));
    });
  }

  // TODO: updateMove displays the move (key) entered by the user
  // AMENDED (2): updateMove now also CHANGES the player's position (row / col) for each valid key.
  // Row 0 is the top, so UP is row - 1 and DOWN is row + 1. LEFT is col - 1 and RIGHT is col + 1.
  // QUIT and invalid keys do not change the position.
  updateMove(key) {
    let feedback = "";

    switch (key.toUpperCase()) {
      case UP:
        this.row--; // AMENDED (2): move up one row
        feedback = FEEDBACK_UP;
        break;
      case DOWN:
        this.row++; // AMENDED (2): move down one row
        feedback = FEEDBACK_DOWN;
        break;
      case LEFT:
        this.col--; // AMENDED (2): move left one column
        feedback = FEEDBACK_LEFT;
        break;
      case RIGHT:
        this.col++; // AMENDED (2): move right one column
        feedback = FEEDBACK_RIGHT;
        break;
      case QUIT:
        feedback = FEEDBACK_QUIT;
        break;
      default:
        feedback = FEEDBACK_INVALID;
        break;
    }

    console.log(feedback);
  }

  // !! TODO: updateGame Assessment Challenge
  // AMENDED (10): the WHOLE method now uses ONE switch-case statement (no if-else), Martin's Request.
  // switch (true) works by running the FIRST case whose condition is true, so the order of the cases matters.
  updateGame(key) {
    // true when the player's new position is outside the field (above, below, left of or right of it)
    const outOfField =
      this.row < 0 ||
      this.row >= this.field.length ||
      this.col < 0 ||
      this.col >= this.field[0].length;

    switch (true) {
      case key.toUpperCase() === QUIT:
        console.log(FEEDBACK_QUIT_MSG);
        process.exit();
        break;

      // AMENDED (3/5): must come BEFORE the hole and hat cases. If the player is outside the field,
      // this.field[row][col] does not exist and reading it would crash, so this case stops it first
      case outOfField:
        console.log(FEEDBACK_OUT_MSG); // player stepped outside the field
        this.gamePlay = false; // AMENDED (4): stops the while loop in start()
        break;

      case this.field[this.row][this.col] === HOLE:
        // AMENDED (3/5): player landed on a hole, so mark the spot, show the board and the LOSE message
        this.field[this.row][this.col] = PLAYER;
        this.printField();
        console.log(FEEDBACK_LOSE_MSG);
        this.gamePlay = false; // AMENDED (4): stops the while loop in start()
        break;

      case this.field[this.row][this.col] === HAT:
        // AMENDED (3/5): player found the hat, so mark the spot, show the board and the WIN message
        this.field[this.row][this.col] = PLAYER;
        this.printField();
        console.log(FEEDBACK_WIN_MSG);
        this.gamePlay = false; // AMENDED (4): stops the while loop in start()
        break;

      default:
        // AMENDED (2): safe grass (or a square already visited), so leave a * on it to show the path
        this.field[this.row][this.col] = PLAYER;
        break;
    }
  }

  //  TODO: start() a public method of the class to start the game
  start() {
    this.gamePlay = true; // set the gameplay to true
    this.field[0][0] = PLAYER; // set the play at row 0, col 0
    // AMENDED (9): setHat() is no longer called here. The hat is now placed BEFORE the game starts
    // (see the do...while loop at the bottom of the file) so the board can be checked with isSolvable

    // while loop to track the player and game status
    while (this.gamePlay) {
      this.printField(); // print the map
      // AMENDED (7): "|| ''" turns a cancelled input (null, e.g. Ctrl + D) into an empty string,
      // which is treated as an invalid key instead of crashing on null.toUpperCase()
      const input = prompt(FEEDBACK_MOVE_MSG) || ""; // prompt user to move
      this.updateMove(input); // moves the player and shows the feedback
      // !! TODO: call updateGame here
      this.updateGame(input);
    }
  }
}

// TODO: Generate a welcome message
Field.welcomeMessage("\n ********** WELCOME TO FIND YOUR HAT ********** \n");
// AMENDED (9): the welcome message now comes first, so it is printed only once
// even if several maps have to be generated below

// TODO: Generate a new field - using Field's static method: generateField
// TODO: Create a new instance of the game
// AMENDED (9): do...while repeats: generate a map, create the game, place the hat, and check the map
// with isSolvable. If the hat cannot be reached (holes block the way), the loop runs again and a new
// map is generated. It stops as soon as the map can be won, so the player is never given an unfair game.
let field;
do {
  const map = Field.generateField(ROWS, COLS, PERCENT);
  field = new Field(map);
  field.setHat(); // place the hat (never on field[0][0]) so that isSolvable can look for it
} while (!Field.isSolvable(field.field));

// TODO: Invoke method start(...) from the instance of game object
field.start();
