import type { Answer, Answerer, AnswerInput } from "../../src/conversation/answerer.ts";

/** Stands in for the AI in tests: always gives the same answer, and keeps what it was given. */
export class StandInAnswerer implements Answerer {
  readonly inputs: AnswerInput[] = [];
  private readonly reply: Answer;

  constructor(text = "stand-in answer", extra: Omit<Answer, "text"> = {}) {
    this.reply = { text, ...extra };
  }

  async answer(input: AnswerInput): Promise<Answer> {
    this.inputs.push(input);
    return this.reply;
  }
}
