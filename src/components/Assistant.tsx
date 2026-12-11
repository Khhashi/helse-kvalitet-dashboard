"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { askClaude } from "@/lib/askClaude";
import type { Answer } from "@/lib/assistant";
import { MAX_QUESTION_LENGTH, trimHistory, type ChatMessage } from "@/lib/chat";

const suggestions = [
  "Hvem er svakere enn snittet?",
  "Sammenlign UNN og Bergen",
  "Hva er mandler, og hvorfor fjernes de?",
];

/** `onAsk` oppdaterer tabellen og kartet, og gir svaret som brukes hvis språkmodellen ikke svarer. */
export function Assistant({ onAsk }: { onAsk: (question: string) => Answer }) {
  const [isOpen, setIsOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isThinking, setIsThinking] = useState(false);
  const [failedQuestion, setFailedQuestion] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const openRef = useRef<HTMLButtonElement>(null);
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) inputRef.current?.focus({ preventScroll: true });
  }, [isOpen]);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [messages, isThinking]);

  async function ask(text: string) {
    const content = text.trim();
    if (!content || isThinking) return;
    setFailedQuestion(null);
    const history: ChatMessage[] = [...messages, { role: "user", content }];
    const reply = (answer: string) =>
      setMessages([...history, { role: "assistant", content: answer }]);
    setMessages(history);
    setQuestion("");

    const fallback = onAsk(content);
    if (fallback.isFixed) return reply(fallback.text);

    setIsThinking(true);
    try {
      reply(await askClaude(trimHistory(history)));
    } catch (error) {
      const reason = error instanceof Error ? error.message : "Ukjent feil.";
      setFailedQuestion(content);
      reply(`KI-en kunne ikke svare: ${reason}\n\nDette fant jeg i tallene:\n${fallback.text}`);
    } finally {
      setIsThinking(false);
    }
  }

  function close() {
    setIsOpen(false);
    // Knappen finnes først når panelet er lukket.
    requestAnimationFrame(() => openRef.current?.focus({ preventScroll: true }));
  }

  if (!isOpen) {
    return (
      <button
        ref={openRef}
        type="button"
        onClick={() => setIsOpen(true)}
        className="fixed right-4 bottom-4 z-40 min-h-14 cursor-pointer rounded-full bg-brand px-6 font-medium text-white shadow-xl shadow-brand/25 hover:bg-accent"
      >
        Spør KI
      </button>
    );
  }

  return (
    <section
      aria-label="Spør KI"
      onKeyDown={(event) => event.key === "Escape" && close()}
      className="fixed inset-x-3 bottom-3 z-40 flex max-h-[min(30rem,70dvh)] flex-col rounded-4xl bg-white p-4 shadow-2xl shadow-brand/25 sm:right-4 sm:left-auto sm:w-96"
    >
      <div className="flex items-center justify-between pl-2">
        <h2 className="text-lg font-semibold text-brand">Spør KI</h2>
        <button
          type="button"
          onClick={close}
          className="min-h-11 cursor-pointer rounded-full px-4 font-medium text-brand hover:bg-brand-soft"
        >
          Lukk
        </button>
      </div>

      <div
        ref={logRef}
        role="log"
        aria-label="Samtale"
        tabIndex={0}
        className="my-2 grid min-h-0 content-start gap-2 overflow-y-auto rounded-2xl p-1"
      >
        <p className="mr-6 rounded-3xl bg-brand-soft px-4 py-3">
          Hei! Spør om sykehusene, tallene eller hva du vil.
        </p>
        {messages.map((message, index) => (
          <p
            key={index}
            className={`rounded-3xl px-4 py-3 wrap-anywhere whitespace-pre-line ${
              message.role === "user"
                ? "ml-10 justify-self-end bg-brand text-white"
                : "mr-6 bg-brand-soft"
            }`}
          >
            {message.content}
          </p>
        ))}
        {isThinking && <p className="mr-6 rounded-3xl bg-brand-soft px-4 py-3">Tenker …</p>}
        {failedQuestion && !isThinking && (
          <button
            type="button"
            onClick={() => ask(failedQuestion)}
            className="min-h-10 justify-self-start rounded-full border border-accent px-4 text-sm font-medium text-brand hover:bg-brand-soft"
          >
            Prøv spørsmålet igjen
          </button>
        )}
        {messages.length === 0 &&
          suggestions.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => ask(suggestion)}
              className="min-h-11 cursor-pointer justify-self-start rounded-full border border-accent px-4 text-left font-medium text-brand hover:bg-brand hover:text-white"
            >
              {suggestion}
            </button>
          ))}
      </div>

      <form
        onSubmit={(event: FormEvent) => {
          event.preventDefault();
          ask(question);
        }}
        className="flex gap-2"
      >
        <input
          ref={inputRef}
          aria-label="Skriv et spørsmål"
          placeholder="Skriv et spørsmål"
          value={question}
          maxLength={MAX_QUESTION_LENGTH}
          autoComplete="off"
          onChange={(event) => setQuestion(event.target.value)}
          className="h-12 min-w-0 flex-1 rounded-full bg-ground px-5 placeholder:text-muted"
        />
        <button
          type="submit"
          disabled={isThinking}
          className="min-h-12 cursor-pointer rounded-full bg-brand px-5 font-medium text-white hover:bg-accent disabled:bg-muted"
        >
          Spør
        </button>
      </form>
      <p className="mt-2 px-2 text-sm text-muted">
        Svar fra KI kan være feil. Ikke skriv navn eller helseopplysninger.
      </p>
    </section>
  );
}
