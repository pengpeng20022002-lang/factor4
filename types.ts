
export enum ProblemType {
  SQUARE_DIFFERENCE = 'square_difference',
  PERFECT_SQUARE = 'perfect_square',
  SIMPLE_QUADRATIC = 'simple_quadratic',
  GENERAL_QUADRATIC = 'general_quadratic'
}

export interface ProblemData {
  id: string;
  type: ProblemType;
  problem: string;
  answer: string;
  explanation: string[];
  details: any;
}

export interface GameState {
  currentQuestionIndex: number;
  score: number;
  totalQuestions: number;
  isFinished: boolean;
  userAnswers: string[];
}
