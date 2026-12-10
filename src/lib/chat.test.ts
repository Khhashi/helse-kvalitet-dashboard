import { describe, expect, it } from "vitest";
import { parseMessages, trimHistory, type ChatMessage } from "./chat";

const conversation = (length: number): ChatMessage[] =>
  Array.from({ length }, (_, index) => ({
    role: index % 2 === 0 ? "user" : "assistant",
    content: String(index),
  }));

describe("samtalen", () => {
  it("kortes ned til noe serveren godtar", () => {
    for (const length of [1, 3, 9, 11, 41]) {
      const messages = trimHistory(conversation(length));
      expect(parseMessages({ messages })).toEqual(messages);
      expect(messages.at(-1)?.content).toBe(String(length - 1));
    }
  });

  it("avviser feil form", () => {
    for (const body of [
      null,
      {},
      { messages: [] },
      { messages: conversation(2) },
      { messages: [1] },
    ]) {
      expect(parseMessages(body)).toBeNull();
    }
  });
});
