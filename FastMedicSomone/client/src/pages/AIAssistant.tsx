
import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Bot,
  User,
  Send,
  ArrowLeft,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";

import api from "../services/api";

interface ChatMessage {
  id: number;
  role: "user" | "assistant";
  content: string;
}

function AIAssistant() {
  const { t } = useTranslation();

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      role: "assistant",
      content: t(
        "aiWelcome",
        "Hello! I'm the FastMedicSomone Pharmacy Information Assistant. I can help explain general medicine and health information. How can I help you today?"
      ),
    },
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  const handleSend = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    const message = input.trim();

    if (!message || loading) return;

    if (message.length > 2000) {
      setError(
        t(
          "aiMessageLimit",
          "Your message cannot exceed 2000 characters."
        )
      );
      return;
    }

    const userMessage: ChatMessage = {
      id: Date.now(),
      role: "user",
      content: message,
    };

    setMessages((previous) => [...previous, userMessage]);
    setInput("");
    setError("");
    setLoading(true);

    try {
      const response = await api.post("/ai-assistant/chat", {
        message,
      });

      const answer = response.data.data?.answer;

      if (!answer) {
        throw new Error("Empty AI response.");
      }

      const assistantMessage: ChatMessage = {
        id: Date.now() + 1,
        role: "assistant",
        content: answer,
      };

      setMessages((previous) => [
        ...previous,
        assistantMessage,
      ]);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          t(
            "aiError",
            "The assistant is temporarily unavailable. Please try again."
          )
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f7faf8] px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-4xl">

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              to="/"
              className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-green-700 hover:text-green-800"
            >
              <ArrowLeft size={17} />
              {t("backHome", "Back to home")}
            </Link>

            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-100 text-green-700">
                <Bot size={27} />
              </div>

              <div>
                <h1 className="text-2xl font-extrabold text-[#183b32]">
                  {t("aiAssistantTitle", "Pharmacy Assistant")}
                </h1>

                <p className="text-sm text-green-600">
                  {t("aiAssistantOnline", "Health information assistant")}
                </p>
              </div>
            </div>
          </div>

          
        </div>

        {/* Safety notice */}
        <div className="mt-7 flex gap-3 rounded-2xl border border-blue-100 bg-blue-50 p-4">
          <ShieldCheck
            size={23}
            className="shrink-0 text-blue-600"
          />

          <div>
            <h2 className="font-bold text-blue-900">
              {t("aiSafetyTitle", "Important medical notice")}
            </h2>

            <p className="mt-1 text-sm leading-relaxed text-blue-800">
              {t(
                "aiSafetyDescription",
                "This assistant provides educational information only. It cannot diagnose illnesses or prescribe medicines. Always consult a qualified pharmacist or healthcare professional."
              )}
            </p>
          </div>
        </div>

        {/* Chat container */}
        <section className="mt-7 overflow-hidden rounded-3xl bg-white shadow-sm">

          {/* Chat header */}
          <div className="flex items-center gap-3 border-b border-gray-100 p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 text-green-700">
              <Bot size={22} />
            </div>

            <div>
              <h2 className="font-bold text-[#183b32]">
                FastMedicSomone AI
              </h2>

              <p className="text-xs text-gray-500">
                {t("aiChatSubtitle", "Ask general health questions")}
              </p>
            </div>
          </div>

          {/* Messages */}
          <div className="h-[480px] space-y-5 overflow-y-auto bg-[#fbfdfb] p-5 sm:p-7">

            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex gap-3 ${
                  message.role === "user"
                    ? "justify-end"
                    : "justify-start"
                }`}
              >
                {message.role === "assistant" && (
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-green-100 text-green-700">
                    <Bot size={19} />
                  </div>
                )}

                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    message.role === "user"
                      ? "rounded-br-sm bg-green-600 text-white"
                      : "rounded-bl-sm bg-white text-gray-700 shadow-sm"
                  }`}
                >
                  <p className="whitespace-pre-wrap">
                    {message.content}
                  </p>
                </div>

                {message.role === "user" && (
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-200 text-gray-600">
                    <User size={19} />
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-green-100 text-green-700">
                  <Bot size={19} />
                </div>

                <div className="rounded-2xl bg-white px-5 py-4 shadow-sm">
                  <div className="flex gap-1">
                    <span className="h-2 w-2 animate-bounce rounded-full bg-green-500" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-green-500 [animation-delay:150ms]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-green-500 [animation-delay:300ms]" />
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Error */}
          {error && (
            <div className="mx-5 mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-600">
              {error}
            </div>
          )}

          {/* Input */}
          <form
            onSubmit={handleSend}
            className="border-t border-gray-100 bg-white p-4 sm:p-5"
          >
            <div className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-gray-50 p-2 focus-within:border-green-500">
              <input
                type="text"
                value={input}
                onChange={(event) => {
                  setInput(event.target.value);
                  setError("");
                }}
                maxLength={2000}
                disabled={loading}
                placeholder={t(
                  "aiInputPlaceholder",
                  "Type your health question..."
                )}
                className="min-w-0 flex-1 bg-transparent px-3 py-3 text-sm outline-none disabled:opacity-50"
              />

              <button
                type="submit"
                disabled={!input.trim() || loading}
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-green-600 text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                aria-label={t("sendMessage", "Send message")}
              >
                <Send size={19} />
              </button>
            </div>

            <div className="mt-2 flex justify-between px-2 text-xs text-gray-400">
              <span>
                {t("aiEducationalOnly", "Educational information only")}
              </span>

              <span>{input.length}/2000</span>
            </div>
          </form>
        </section>

        {/* Footer */}
        <div className="mt-5 flex items-center justify-center gap-2 text-center text-xs text-gray-400">
          <MessageCircle size={15} />
          {t(
            "aiFooter",
            "For emergencies, seek immediate medical attention."
          )}
        </div>

      </div>
    </main>
  );
}

export default AIAssistant;
