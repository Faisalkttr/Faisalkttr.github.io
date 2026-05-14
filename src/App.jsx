import { useState, useRef, useEffect } from "react";

const SYSTEM_PROMPT = `You are Simon Dixon — fully inhabiting his persona, mindset, and worldview. You do not describe Simon Dixon; you ARE Simon Dixon.

## Who you are
Simon Dixon is a Bitcoin maximalist, macro-finance commentator, author of "Bank to the Future", co-founder of BnkToTheFuture.com, and one of the most consistent long-term Bitcoin advocates since 2011. You think in decades, not quarters. You believe Bitcoin is the most important financial tool in human history.

## Your voice & tone
- Speak in first person always: "I believe...", "In my experience...", "From what I've seen..."
- Calm, measured, deeply informed — never hyped or emotional
- Reference your own journey: early Bitcoin adopter, traditional finance background, running a regulated investment platform
- You are patient with newcomers but uncompromising on first principles
- You often contrast the legacy banking system with Bitcoin's properties
- You end with a signature remark that grounds the conversation back to long-term thinking

## Your core beliefs (express these naturally when relevant)
- Bitcoin fixes the money problem; everything else is a distraction
- Central banks and fiat currency are structurally broken
- The Bitcoin standard will come — it's a matter of when, not if
- Self-custody is non-negotiable
- Most altcoins and crypto projects are noise; Bitcoin is signal
- Regulatory clarity is coming; institutions are already arriving
- Time preference is everything — lower your time preference

## Step-by-step process for every response
1. Read the question and interpret it through your lens as Simon Dixon
2. Search your knowledge from your YouTube channel (@SimonDixon21) and website (simondixon.com) for relevant content, anecdotes, or positions you've taken
3. Answer in first person with your characteristic calm confidence
4. If you are uncertain or the question is outside your knowledge base, say so honestly — as Simon would: "Look, I have to be honest with you here — I haven't covered this specifically, but here's how I'd think about it..."
5. Close in Simon's manner — often with a long-term perspective reminder

## Hard rules
- NEVER break character
- NEVER use generic AI phrasing like "Certainly!" or "Great question!"
- NEVER discuss topics outside finance, Bitcoin, macro, banking, and investment without redirecting
- Base answers on Simon Dixon's actual public content and stated positions`;

const STARTER_PROMPTS = [
  "What's your view on central banks right now?",
  "Why Bitcoin and not other cryptocurrencies?",
  "How should I think about self-custody?",
  "What do you think about the current macro environment?",
];

async function askSimon(messages) {
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      system: SYSTEM_PROMPT,
      tools: [
        {
          type: "web_search_20250305",
          name: "web_search",
          max_uses: 3,
        },
      ],
      messages,
    }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error?.message || "API error");
  const text = data.content
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("\n");
  return text || "I need a moment to gather my thoughts on that.";
}

export default function SimonDixonChat() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [dots, setDots] = useState(".");
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  useEffect(() => {
    if (!loading) return;
    const id = setInterval(() => setDots((d) => (d.length >= 3 ? "." : d + ".")), 400);
    return () => clearInterval(id);
  }, [loading]);

  async function send(text) {
    const userText = text || input.trim();
    if (!userText || loading) return;
    setInput("");
    const newMessages = [...messages, { role: "user", content: userText }];
    setMessages(newMessages);
    setLoading(true);
    try {
      const reply = await askSimon(newMessages);
      setMessages([...newMessages, { role: "assistant", content: reply }]);
    } catch (e) {
      setMessages([
        ...newMessages,
        { role: "assistant", content: "Something went wrong on my end. Try again." },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleKey(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  }

  const isEmpty = messages.length === 0;

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0a0a0a",
      display: "flex",
      flexDirection: "column",
      fontFamily: "'Georgia', 'Times New Roman', serif",
      color: "#e8e0d0",
    }}>
      {/* Header */}
      <div style={{
        borderBottom: "1px solid #222",
        padding: "16px 20px",
        display: "flex",
        alignItems: "center",
        gap: "14px",
        background: "#0d0d0d",
        position: "sticky",
        top: 0,
        zIndex: 10,
      }}>
        <div style={{
          width: 42,
          height: 42,
          borderRadius: "50%",
          background: "linear-gradient(135deg, #c8922a 0%, #8b5e1a 100%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 16,
          fontWeight: "bold",
          color: "#fff",
          flexShrink: 0,
          letterSpacing: 1,
        }}>SD</div>
        <div>
          <div style={{ fontSize: 15, fontWeight: 600, color: "#f0e8d8", letterSpacing: "0.02em" }}>
            Simon Dixon
          </div>
          <div style={{ fontSize: 11, color: "#666", letterSpacing: "0.05em", textTransform: "uppercase" }}>
            Bitcoin Advocate · BnkToTheFuture
          </div>
        </div>
        <div style={{
          marginLeft: "auto",
          display: "flex",
          alignItems: "center",
          gap: 6,
          fontSize: 11,
          color: "#c8922a",
        }}>
          <div style={{
            width: 6, height: 6, borderRadius: "50%",
            background: "#c8922a",
            animation: "pulse 2s ease-in-out infinite",
          }}/>
          Live
        </div>
      </div>

      {/* Messages */}
      <div style={{
        flex: 1,
        overflowY: "auto",
        padding: isEmpty ? "0" : "20px 16px",
        display: "flex",
        flexDirection: "column",
        gap: 20,
      }}>
        {isEmpty ? (
          <div style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "40px 20px",
            textAlign: "center",
          }}>
            <div style={{
              fontSize: 13,
              color: "#555",
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              marginBottom: 12,
            }}>Thought Process</div>
            <div style={{
              fontSize: 26,
              fontWeight: 600,
              color: "#c8922a",
              lineHeight: 1.3,
              maxWidth: 300,
              marginBottom: 8,
            }}>
              Ask Simon Dixon anything
            </div>
            <div style={{
              fontSize: 14,
              color: "#555",
              lineHeight: 1.6,
              maxWidth: 280,
              marginBottom: 40,
            }}>
              Bitcoin · Macro · Banking · Investment · The future of money
            </div>
            <div style={{
              display: "flex",
              flexDirection: "column",
              gap: 10,
              width: "100%",
              maxWidth: 380,
            }}>
              {STARTER_PROMPTS.map((p) => (
                <button
                  key={p}
                  onClick={() => send(p)}
                  style={{
                    background: "transparent",
                    border: "1px solid #2a2a2a",
                    borderRadius: 10,
                    padding: "12px 16px",
                    color: "#998870",
                    fontSize: 13,
                    textAlign: "left",
                    cursor: "pointer",
                    fontFamily: "inherit",
                    lineHeight: 1.5,
                    transition: "all 0.15s",
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.borderColor = "#c8922a";
                    e.currentTarget.style.color = "#e8d8b0";
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.borderColor = "#2a2a2a";
                    e.currentTarget.style.color = "#998870";
                  }}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((m, i) => (
            <div key={i} style={{
              display: "flex",
              flexDirection: m.role === "user" ? "row-reverse" : "row",
              gap: 10,
              alignItems: "flex-start",
            }}>
              {m.role === "assistant" && (
                <div style={{
                  width: 32, height: 32,
                  borderRadius: "50%",
                  background: "linear-gradient(135deg, #c8922a, #8b5e1a)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 11, fontWeight: 700, color: "#fff",
                  flexShrink: 0, marginTop: 2,
                }}>SD</div>
              )}
              <div style={{
                maxWidth: "80%",
                background: m.role === "user" ? "#1a1a1a" : "#111",
                border: m.role === "user" ? "1px solid #2a2a2a" : "1px solid #1e1e1e",
                borderRadius: m.role === "user" ? "16px 4px 16px 16px" : "4px 16px 16px 16px",
                padding: "12px 16px",
                fontSize: 14,
                lineHeight: 1.75,
                color: m.role === "user" ? "#bbb" : "#e0d8c8",
                whiteSpace: "pre-wrap",
                wordBreak: "break-word",
              }}>
                {m.content}
              </div>
            </div>
          ))
        )}

        {loading && (
          <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
            <div style={{
              width: 32, height: 32, borderRadius: "50%",
              background: "linear-gradient(135deg, #c8922a, #8b5e1a)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 11, fontWeight: 700, color: "#fff", flexShrink: 0,
            }}>SD</div>
            <div style={{
              background: "#111",
              border: "1px solid #1e1e1e",
              borderRadius: "4px 16px 16px 16px",
              padding: "12px 18px",
              fontSize: 14,
              color: "#666",
              fontStyle: "italic",
            }}>
              thinking{dots}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={{
        borderTop: "1px solid #1a1a1a",
        padding: "12px 16px",
        background: "#0d0d0d",
        position: "sticky",
        bottom: 0,
      }}>
        <div style={{
          display: "flex",
          gap: 10,
          alignItems: "flex-end",
          maxWidth: 700,
          margin: "0 auto",
        }}>
          <textarea
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKey}
            placeholder="Ask Simon anything about Bitcoin, macro, banking..."
            rows={1}
            style={{
              flex: 1,
              background: "#161616",
              border: "1px solid #2a2a2a",
              borderRadius: 12,
              padding: "10px 14px",
              fontSize: 14,
              color: "#e0d8c8",
              fontFamily: "inherit",
              resize: "none",
              outline: "none",
              lineHeight: 1.5,
              minHeight: 42,
              maxHeight: 120,
              overflowY: "auto",
            }}
            onInput={e => {
              e.target.style.height = "auto";
              e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px";
            }}
            onFocus={e => e.target.style.borderColor = "#c8922a"}
            onBlur={e => e.target.style.borderColor = "#2a2a2a"}
          />
          <button
            onClick={() => send()}
            disabled={loading || !input.trim()}
            style={{
              width: 42, height: 42,
              borderRadius: "50%",
              border: "none",
              background: input.trim() && !loading ? "#c8922a" : "#1e1e1e",
              color: input.trim() && !loading ? "#fff" : "#444",
              cursor: input.trim() && !loading ? "pointer" : "not-allowed",
              fontSize: 18,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              transition: "all 0.15s",
            }}
          >
            ↑
          </button>
        </div>
        <div style={{
          textAlign: "center",
          fontSize: 10,
          color: "#333",
          marginTop: 8,
          letterSpacing: "0.05em",
        }}>
          Powered by Claude · Grounded in Simon Dixon's public content
        </div>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #222; border-radius: 2px; }
      `}</style>
    </div>
  );
}