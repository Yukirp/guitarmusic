// src/state/GameState.js
// State Pattern: maquina de estados do jogo.

export const State = Object.freeze({
  IDLE: "IDLE",
  MOVING: "MOVING",
  FALLING: "FALLING",
  VICTORY: "VICTORY",
  ERROR: "ERROR",
});

const VALID_TRANSITIONS = {
  [State.IDLE]: [State.MOVING, State.FALLING, State.ERROR],
  [State.MOVING]: [State.IDLE, State.VICTORY, State.ERROR],
  [State.FALLING]: [State.IDLE, State.ERROR],
  [State.VICTORY]: [State.ERROR],
  [State.ERROR]: [],
};

export class GameStateMachine {
  constructor() {
    this.current = State.IDLE;
    this.moveStartedAt = -1;
  }

  get isIdle() {
    return this.current === State.IDLE;
  }

  get isMoving() {
    return this.current === State.MOVING;
  }

  get isFalling() {
    return this.current === State.FALLING;
  }

  get isVictory() {
    return this.current === State.VICTORY;
  }

  get isError() {
    return this.current === State.ERROR;
  }

  get canAcceptInput() {
    return this.current === State.IDLE;
  }

  canTransitionTo(nextState) {
    const allowed = VALID_TRANSITIONS[this.current];
    return allowed && allowed.includes(nextState);
  }

  transitionTo(nextState) {
    if (!this.canTransitionTo(nextState)) {
      return false;
    }

    this.current = nextState;

    if (nextState === State.MOVING) {
      this.moveStartedAt = performance.now();
    } else {
      this.moveStartedAt = -1;
    }

    return true;
  }

  reset() {
    this.current = State.IDLE;
    this.moveStartedAt = -1;
  }

  isMovementStuck(now, timeoutMs = 2200) {
    return (
      this.isMoving &&
      this.moveStartedAt > 0 &&
      now - this.moveStartedAt > timeoutMs
    );
  }
}
