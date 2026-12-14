"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { askClaude } from "@/lib/askClaude";
import type { Answer } from "@/lib/assistant";
import { MAX_QUESTION_LENGTH, trimHistory, type ChatMessage } from "@/lib/chat";

const suggestions = [
  "Hvem er svakere enn snittet?",
  "Hvordan går det med Bergen?",
  "Sammenlign UNN og Bergen",
  "Hva er mandler, og hvorfor fjernes de?",
];

const BULLET = /^\s*[-•*]\s+/;

/** Viser linjer som begynner med «- » som punktliste og tomme linjer som avsnitt. Bare tekst, aldri HTML. */
function MessageText({ text }: { text: string }) {
  // Linjer som hører sammen: enten en punktliste eller vanlig tekst.
  const groups: { isList: boolean; lines: string[] }[] = [];
  for (const line of text.split("\n")) {
    if (line.trim() === "") {
      groups.push({ isList: false, lines: [] });
      continue;
    }
    const isList = BULLET.test(line);
    const last = groups.at(-1);
    if (last && last.isList === isList && last.lines.length > 0) last.lines.push(line);
    else groups.push({ isList, lines: [line] });
  }
  return groups
    .filter((group) => group.lines.length > 0)
    .map((group, index) =>
      group.isList ? (
        <ul key={index} className="mt-1 list-disc space-y-0.5 pl-5 marker:text-accent first:mt-0">
          {group.lines.map((line, lineIndex) => (
            <li key={lineIndex}>{line.replace(BULLET, "")}</li>
          ))}
        </ul>
      ) : (
        <p key={index} className="mt-3 whitespace-pre-line first:mt-0">
          {group.lines.join("\n")}
        </p>
      ),
    );
}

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
    const log = logRef.current;
    if (!log) return;
    // Når svaret kommer, vises spørsmålet øverst, så man leser svaret fra starten.
    const questions = log.querySelectorAll<HTMLElement>("[data-role=user]");
    const lastQuestion = questions[questions.length - 1];
    const isAnswered = messages.at(-1)?.role === "assistant";
    if (isAnswered && lastQuestion) {
      log.scrollTo({ top: lastQuestion.offsetTop - log.offsetTop - 4 });
    } else {
      log.scrollTo({ top: log.scrollHeight });
    }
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
    } catch {
      setFailedQuestion(content);
      reply(`KI-en svarte ikke akkurat nå. Dette fant jeg i tallene:\n\n${fallback.text}`);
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
        className="flex h-14 w-full cursor-pointer items-center gap-3 rounded-full bg-white pr-5 pl-2 text-left shadow-sm transition-colors hover:bg-brand-soft lg:fixed lg:right-4 lg:bottom-4 lg:z-40 lg:w-auto lg:bg-brand lg:pr-6 lg:text-white lg:shadow-xl lg:shadow-brand/25 lg:hover:bg-accent"
      >
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand text-white lg:bg-white/15"
        >
          <svg viewBox="0 0 20 20" className="size-5 fill-current">
            <path d="M10 2.5c.4 2.9 1.6 4.6 5 5.5-3.4.9-4.6 2.6-5 5.5-.4-2.9-1.6-4.6-5-5.5 3.4-.9 4.6-2.6 5-5.5Z" />
            <path d="M15.5 12.5c.2 1.4.8 2.2 2.3 2.6-1.5.4-2.1 1.2-2.3 2.6-.2-1.4-.8-2.2-2.3-2.6 1.5-.4 2.1-1.2 2.3-2.6Z" />
          </svg>
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold text-brand lg:text-white">Spør KI</span>
          <span className="block truncate text-sm text-muted lg:hidden">Still et spørsmål om tallene</span>
        </span>
        <svg
          viewBox="0 0 20 20"
          aria-hidden="true"
          className="size-5 shrink-0 fill-none stroke-brand stroke-2 lg:hidden"
        >
          <path d="m8 5 5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    );
  }

  return (
    <section
      aria-label="Spør KI"
      onKeyDown={(event) => event.key === "Escape" && close()}
      className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 flex max-h-[min(40rem,80dvh)] flex-col rounded-4xl bg-white p-4 shadow-2xl shadow-brand/25 sm:right-4 sm:left-auto sm:w-[28rem]"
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
          Hei! Jeg kan svare på spørsmål om resultatene etter mandeloperasjon ved norske sykehus:
          blødning, smerter og hvor mange som ble kvitt plagene. Du kan også spørre om hva du vil.
        </p>
        {messages.map((message, index) =>
          message.role === "user" ? (
            <p
              key={index}
              data-role="user"
              className="ml-10 justify-self-end rounded-3xl bg-brand px-4 py-3 wrap-anywhere whitespace-pre-line text-white"
            >
              {message.content}
            </p>
          ) : (
            <div
              key={index}
              className="mr-2 rounded-3xl bg-brand-soft px-4 py-3 leading-relaxed wrap-anywhere"
            >
              <MessageText text={message.content} />
            </div>
          ),
        )}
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
