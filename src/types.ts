export enum ActiveScreen {
  HOME = 'HOME',
  FINGER_ROULETTE = 'FINGER_ROULETTE',
  FINGER_RESULT = 'FINGER_RESULT',
  TRIVIA_PLAY = 'TRIVIA_PLAY',
  TRIVIA_RESULT = 'TRIVIA_RESULT',
}

export interface TouchPosition {
  id: string | number;
  x: number;
  y: number;
  color: string;
  label?: string;
  isSimulated?: boolean;
}

export interface TriviaQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
}

export interface TriviaSession {
  questions: TriviaQuestion[];
  currentQuestionIndex: number;
  answers: { [questionId: number]: number }; // Maps question ID to index of option chosen (-1 for skipped)
}
