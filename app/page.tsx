"use client";

import { useState, useEffect, useRef } from "react";
import { useAIAssistant } from "../hooks/useAIAssistant";
import knowledge from "../data/knowledge.json";

/* ---------------------------------------------------
   🔥 TYPE EXACTEMENT ADAPTÉ À TON JSON
---------------------------------------------------- */
type KnowledgeItem = {
  id: string | number;
  text: string;
  reponse_fr: string;
  reponse_ar: string;
  category: string;
  score?: number;   // ajouté automatiquement par l’IA
};

/* ---------------------------------------------------
   🔥 COMPOSANT PRINCIPAL
---------------------------------------------------- */
export default function AssistantPage() {
  const { isReady, results, search } = useAIAssistant();

  const [messages, setMessages] = useState<
    { type: string; text?: string; text_fr?: string; text_ar?: string; score?: number; category?: string }[]
  >([
    {
      type: "bot",
      text_fr: "Bonjour. Je suis l'assistant NIRD. Posez votre question.",
      text_ar: "مرحباً، أنا مساعد NIRD. ما هو سؤالك؟",
    },
  ]);

  const [input, setInput] = useState("");
  const [lang, setLang] = useState<"fr" | "ar">("fr");

  /* ---------------------------------------------------
     🔥 FIX SCROLL
  ---------------------------------------------------- */
  const bottomRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  /* ---------------------------------------------------
     🔥 QUAND L’IA RENVOIE UN RÉSULTAT
  ---------------------------------------------------- */
  useEffect(() => {
    if (!results || results.length === 0) return;

    const best = results[0] as KnowledgeItem;

    setMessages((prev) => [
      ...prev,
      {
        type: "bot",
        text_fr: best.reponse_fr,
        text_ar: best.reponse_ar,
        score: best.score,
        category: best.category,
      },
    ]);
  }, [results]);

  /* ---------------------------------------------------
     🔥 ENVOYER UN MESSAGE
  ---------------------------------------------------- */
  const handleSend = () => {
    if (!input.trim() || !isReady) return;

    setMessages((prev) => [...prev, { type: "user", text: input }]);

    // LE CAST QUI FIXE L'ERREUR TS SUR VERCEL
    search(input, knowledge as unknown as KnowledgeItem[]);

    setInput("");
  };

  /* ---------------------------------------------------
     🔥 STYLE
  ---------------------------------------------------- */
  const styles: Record<string, any> = {
    container: {
      backgroundColor: "#f0f2f5",
      height: "100vh",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
    },
    header: {
      width: "100%",
      backgroundColor: "#1e3a8a",
      color: "white",
      padding: "15px 0",
      boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
    },
    chatArea: {
      flex: 1,
      width: "100%",
      maxWidth: "800px",
      padding: "20px",
      overflowY: "auto",
      paddingBottom: "100px",
    },
    row: (isUser: boolean) => ({
      display: "flex",
      justifyContent: isUser ? "flex-end" : "flex-start",
      marginBottom: "20px",
    }),
    bubble: (isUser: boolean) => ({
      maxWidth: "80%",
      padding: "16px",
      borderRadius: "12px",
      background: isUser ? "#2563eb" : "white",
      color: isUser ? "white" : "#1f2937",
      lineHeight: "1.5",
      textAlign: lang === "ar" && !isUser ? "right" : "left",
    }),
    meta: {
      marginTop: "10px",
      borderTop: "1px solid #e5e7eb",
      paddingTop: "6px",
      fontSize: "12px",
      opacity: 0.7,
      display: "flex",
      justifyContent: "space-between",
    },
    inputArea: {
      position: "fixed",
      bottom: 0,
      width: "100%",
      background: "white",
      padding: "20px",
      borderTop: "1px solid #d1d5db",
      display: "flex",
      justifyContent: "center",
    },
  };

  /* ---------------------------------------------------
     🔥 RENDER
  ---------------------------------------------------- */
  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <div
          style={{
            maxWidth: "800px",
            margin: "0 auto",
            padding: "0 20px",
            display: "flex",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <span style={{ fontSize: "26px" }}>🏛️</span>
            <div>
              <div style={{ fontWeight: "bold" }}>Portail NIRD</div>
              <div style={{ opacity: 0.7, fontSize: "13px" }}>
                Assistant Administratif Intelligent
              </div>
            </div>
          </div>

          <button
            onClick={() => setLang(lang === "fr" ? "ar" : "fr")}
            style={{
              background: "transparent",
              border: "1px solid white",
              color: "white",
              padding: "4px 10px",
              borderRadius: "6px",
              cursor: "pointer",
            }}
          >
            {lang === "fr" ? "AR" : "FR"}
          </button>
        </div>
      </header>

      <div style={styles.chatArea}>
        {messages.map((msg, i) => (
          <div key={i} style={styles.row(msg.type === "user")}>
            <div style={styles.bubble(msg.type === "user")}>
              {msg.type === "user"
                ? msg.text
                : lang === "fr"
                ? msg.text_fr
                : msg.text_ar}

              {msg.score && (
                <div style={styles.meta}>
                  <span>{msg.category}</span>
                  <span>{(msg.score * 100).toFixed(1)}%</span>
                </div>
              )}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <div style={styles.inputArea}>
        <div
          style={{
            width: "100%",
            maxWidth: "800px",
            display: "flex",
            gap: "10px",
          }}
        >
          <input
            style={{
              flex: 1,
              padding: "14px",
              borderRadius: "8px",
              border: "1px solid #d1d5db",
            }}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder={
              lang === "fr"
                ? "Décrivez votre procédure (ex: passeport, bourse…) "
                : "اكتب سؤالك هنا…"
            }
          />
          <button
            onClick={handleSend}
            style={{
              background: isReady ? "#1e3a8a" : "#9ca3af",
              color: "white",
              padding: "0 20px",
              borderRadius: "8px",
            }}
          >
            {lang === "fr" ? "Envoyer" : "إرسال"}
          </button>
        </div>
      </div>
    </div>
  );
}
