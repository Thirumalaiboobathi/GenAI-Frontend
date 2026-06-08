import { useState, useRef, useEffect } from "react";
import {
  Box,
  Typography,
  TextField,
  IconButton,
  Avatar,
  Chip,
  Divider,
  Tooltip,
} from "@mui/material";
import SendIcon from "@mui/icons-material/Send";
import SmartToyIcon from "@mui/icons-material/SmartToy";
import AddCommentOutlinedIcon from "@mui/icons-material/AddCommentOutlined";
import medicalBg from "../assets/medical-bg.png";

// ─── Constants ───────────────────────────────────────────────────────────────

const INITIAL_MESSAGE = {
  role: "assistant",
  text: "Welcome to **MiKenko AI** — your Clinical Intelligence Assistant.\n\nI am connected to your hospital systems and can help you with:\n\n• **Appointment Management** — view, schedule, and summarise appointments\n• **Prescription Records** — check and generate prescription summaries\n• **Pharmacy Inventory** — real-time stock and dispensing queries\n• **Clinical Knowledge Base** — evidence-based clinical decision support\n\nHow can I assist you today, Doctor?",
  time: getTime(),
  agents: ["Doctor Agent", "Knowledge Agent"],
};

const RECENT_CHATS = [
  { id: 1, title: "Today's Appointments", time: "2h ago" },
  { id: 2, title: "Prescription Summary", time: "5h ago" },
  { id: 3, title: "Pharmacy Inventory", time: "Yesterday" },
  { id: 4, title: "Patient Follow-ups", time: "Yesterday" },
];

const SUGGESTIONS = [
  "Show today's appointments",
  "Check pharmacy inventory",
  "Summarise pending prescriptions",
  "List critical patients",
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

function getTime() {
  return new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function parseMarkdown(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/\n/g, "<br/>");
}

// ─── Sub-components ──────────────────────────────────────────────────────────

function TypingIndicator() {
  return (
    <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5, mb: 3 }}>
      <Avatar sx={{ bgcolor: "#0F4C81", width: 36, height: 36 }}>
        <SmartToyIcon sx={{ fontSize: 18 }} />
      </Avatar>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: "5px",
          background: "rgba(255,255,255,0.8)",
          backdropFilter: "blur(12px)",
          border: "1px solid rgba(255,255,255,0.4)",
          borderRadius: "4px 16px 16px 16px",
          px: 2.5,
          py: 1.8,
          boxShadow: "0 4px 16px rgba(0,0,0,0.06)",
        }}
      >
        {[0, 1, 2].map((i) => (
          <Box
            key={i}
            sx={{
              width: 7,
              height: 7,
              borderRadius: "50%",
              bgcolor: "#0F4C81",
              animation: `bounce 1.2s ease-in-out ${i * 0.2}s infinite`,
              "@keyframes bounce": {
                "0%, 80%, 100%": { transform: "translateY(0)" },
                "40%": { transform: "translateY(-6px)" },
              },
            }}
          />
        ))}
      </Box>
    </Box>
  );
}

function MessageBubble({ msg, isNew }) {
  const isUser = msg.role === "user";
  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: isUser ? "flex-end" : "flex-start",
        alignItems: "flex-start",
        gap: 1.5,
        mb: 3,
        animation: isNew ? "fadeUp 0.3s ease" : "none",
        "@keyframes fadeUp": {
          from: { opacity: 0, transform: "translateY(10px)" },
          to: { opacity: 1, transform: "translateY(0)" },
        },
      }}
    >
      {!isUser && (
        <Avatar sx={{ bgcolor: "#0F4C81", width: 36, height: 36, mt: 0.5 }}>
          <SmartToyIcon sx={{ fontSize: 18 }} />
        </Avatar>
      )}

      <Box sx={{ maxWidth: "68%", display: "flex", flexDirection: "column", alignItems: isUser ? "flex-end" : "flex-start" }}>
        {/* Agent chips */}
        {!isUser && msg.agents && (
          <Box sx={{ display: "flex", gap: 0.75, mb: 0.75, flexWrap: "wrap" }}>
            {msg.agents.map((a) => (
              <Chip
                key={a}
                label={a}
                size="small"
                sx={{
                  fontSize: 10,
                  height: 20,
                  bgcolor: "rgba(15,76,129,0.1)",
                  color: "#0F4C81",
                  fontWeight: 600,
                  border: "1px solid rgba(15,76,129,0.2)",
                }}
              />
            ))}
          </Box>
        )}

        {/* Bubble */}
        <Box
          sx={
            isUser
              ? {
                  px: 2.5,
                  py: 1.5,
                  borderRadius: "16px 16px 4px 16px",
                  background: "linear-gradient(135deg, #0F4C81, #1976D2)",
                  color: "#fff",
                  fontSize: 14,
                  lineHeight: 1.65,
                  boxShadow: "0 4px 16px rgba(25,118,210,0.3)",
                }
              : {
                  px: 2.5,
                  py: 2,
                  borderRadius: "4px 16px 16px 16px",
                  background: "rgba(255,255,255,0.82)",
                  backdropFilter: "blur(12px)",
                  border: "1px solid rgba(255,255,255,0.5)",
                  fontSize: 14,
                  lineHeight: 1.65,
                  color: "#1a1a2e",
                  boxShadow: "0 4px 20px rgba(0,0,0,0.07)",
                }
          }
          dangerouslySetInnerHTML={{ __html: parseMarkdown(msg.text) }}
        />

        {/* Timestamp */}
        <Typography
          sx={{
            fontSize: 10,
            color: "#9ca3af",
            mt: 0.5,
            px: 0.5,
          }}
        >
          {msg.time}
        </Typography>
      </Box>

      {isUser && (
        <Avatar
          sx={{
            width: 36,
            height: 36,
            bgcolor: "#e8f0fe",
            color: "#0F4C81",
            fontSize: 13,
            fontWeight: 700,
            mt: 0.5,
          }}
        >
          DR
        </Avatar>
      )}
    </Box>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function ChatPage() {
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeChat, setActiveChat] = useState(null);
  const [newMsgIndex, setNewMsgIndex] = useState(null);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // ── Send handler (swap the fetch block for AWS Nova Pro later) ──
  const handleSend = async (text) => {
    const trimmed = (text || input).trim();
    if (!trimmed || loading) return;

    const userMsg = { role: "user", text: trimmed, time: getTime() };
    setMessages((prev) => [...prev, userMsg]);
    setNewMsgIndex(messages.length);
    setInput("");
    setLoading(true);

    try {
      // ┌─────────────────────────────────────────────────────────────┐
      // │  SWAP THIS BLOCK FOR AWS NOVA PRO / BEDROCK WHEN READY      │
      // └─────────────────────────────────────────────────────────────┘
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: `You are MiKenko AI, a Clinical Intelligence Assistant integrated with a hospital management system. You assist doctors with:
- Appointment scheduling and summaries
- Prescription management and drug interaction checks
- Pharmacy inventory queries
- Patient follow-up tracking
- Evidence-based clinical decision support

Be concise, professional, and structured. Use **bold** for key terms. Keep responses focused and actionable.`,
          messages: messages
            .concat(userMsg)
            .filter((m) => m !== INITIAL_MESSAGE)
            .map((m) => ({ role: m.role, content: m.text })),
        }),
      });

      const data = await res.json();
      const reply =
        data.content?.[0]?.text ||
        "I'm unable to retrieve a response. Please try again.";

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: reply,
          time: getTime(),
          agents: ["Doctor Agent", "Knowledge Agent"],
        },
      ]);
      setNewMsgIndex(messages.length + 1);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "Network error. Please check your connection and try again.",
          time: getTime(),
          agents: ["System"],
        },
      ]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleNewChat = () => {
    setMessages([INITIAL_MESSAGE]);
    setActiveChat(null);
    setInput("");
    inputRef.current?.focus();
  };

  // ─── Render ────────────────────────────────────────────────────────────────

  return (
    <Box
      sx={{
        height: "100vh",
        position: "relative",
        backgroundImage: `url(${medicalBg})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        "&::before": {
          content: '""',
          position: "absolute",
          inset: 0,
          background: "rgba(240,245,255,0.85)",
          backdropFilter: "blur(3px)",
        },
      }}
    >
      <Box
        sx={{
          position: "relative",
          zIndex: 1,
          height: "100%",
          display: "flex",
        }}
      >
        {/* ── SIDEBAR ─────────────────────────────────────────── */}
        <Box
          sx={{
            width: 268,
            flexShrink: 0,
            background: "linear-gradient(180deg, #0D3F6E 0%, #0A2F52 100%)",
            color: "#fff",
            display: "flex",
            flexDirection: "column",
            boxShadow: "4px 0 24px rgba(0,0,0,0.12)",
          }}
        >
          {/* Logo */}
          <Box sx={{ px: 3, pt: 3, pb: 2.5 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 0.5 }}>
              <Box
                sx={{
                  width: 34,
                  height: 34,
                  borderRadius: "10px",
                  background: "linear-gradient(135deg, #00b4d8, #0077b6)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 800,
                  fontSize: 16,
                  flexShrink: 0,
                }}
              >
                M
              </Box>
              <Box>
                <Typography sx={{ fontWeight: 700, fontSize: 16, lineHeight: 1.2 }}>
                  MiKenko AI
                </Typography>
                <Typography sx={{ fontSize: 10, opacity: 0.6, letterSpacing: "0.08em", textTransform: "uppercase" }}>
                  Clinical Intelligence
                </Typography>
              </Box>
            </Box>
          </Box>

          <Divider sx={{ borderColor: "rgba(255,255,255,0.1)" }} />

          {/* New Chat */}
          <Box sx={{ px: 2, pt: 2.5 }}>
            <Box
              onClick={handleNewChat}
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1.5,
                px: 2,
                py: 1.4,
                borderRadius: 2,
                border: "1px solid rgba(255,255,255,0.2)",
                cursor: "pointer",
                transition: "all 0.15s",
                "&:hover": {
                  background: "rgba(255,255,255,0.1)",
                  borderColor: "rgba(255,255,255,0.35)",
                },
              }}
            >
              <AddCommentOutlinedIcon sx={{ fontSize: 17, opacity: 0.85 }} />
              <Typography sx={{ fontSize: 13.5, fontWeight: 500 }}>
                New Conversation
              </Typography>
            </Box>
          </Box>

          {/* Recent chats */}
          <Box sx={{ px: 2, pt: 3, flex: 1, overflowY: "auto" }}>
            <Typography
              sx={{
                fontSize: 10,
                fontWeight: 600,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                opacity: 0.5,
                px: 1,
                mb: 1.5,
              }}
            >
              Recent
            </Typography>

            {RECENT_CHATS.map((chat) => (
              <Box
                key={chat.id}
                onClick={() => setActiveChat(chat.id)}
                sx={{
                  px: 2,
                  py: 1.3,
                  mb: 0.5,
                  borderRadius: 2,
                  cursor: "pointer",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  background:
                    activeChat === chat.id
                      ? "rgba(255,255,255,0.15)"
                      : "transparent",
                  transition: "all 0.15s",
                  "&:hover": {
                    background: "rgba(255,255,255,0.1)",
                  },
                }}
              >
                <Typography
                  sx={{
                    fontSize: 13,
                    fontWeight: activeChat === chat.id ? 600 : 400,
                    opacity: activeChat === chat.id ? 1 : 0.75,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    flex: 1,
                  }}
                >
                  {chat.title}
                </Typography>
                <Typography sx={{ fontSize: 10, opacity: 0.4, ml: 1, flexShrink: 0 }}>
                  {chat.time}
                </Typography>
              </Box>
            ))}
          </Box>

          {/* Status footer */}
          <Box
            sx={{
              px: 3,
              py: 2,
              borderTop: "1px solid rgba(255,255,255,0.08)",
              display: "flex",
              alignItems: "center",
              gap: 1,
            }}
          >
            <Box
              sx={{
                width: 7,
                height: 7,
                borderRadius: "50%",
                bgcolor: "#4ade80",
                boxShadow: "0 0 6px #4ade80",
                flexShrink: 0,
              }}
            />
            <Typography sx={{ fontSize: 11, opacity: 0.6 }}>
              All systems operational
            </Typography>
          </Box>
        </Box>

        {/* ── MAIN PANEL ──────────────────────────────────────── */}
        <Box
          sx={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
          }}
        >
          {/* Header */}
          <Box
            sx={{
              height: 64,
              px: 4,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              borderBottom: "1px solid rgba(229,231,235,0.6)",
              background: "rgba(255,255,255,0.7)",
              backdropFilter: "blur(16px)",
              flexShrink: 0,
            }}
          >
            <Box>
              <Typography sx={{ fontWeight: 700, fontSize: 15, color: "#0F172A" }}>
                MiKenko Clinical Intelligence Assistant
              </Typography>
              <Typography sx={{ fontSize: 11, color: "#6b7280" }}>
                Powered by multi-agent AI — Appointment · Pharmacy · Clinical KB
              </Typography>
            </Box>

            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              <Chip
                label="Doctor Portal"
                size="small"
                sx={{
                  bgcolor: "rgba(15,76,129,0.08)",
                  color: "#0F4C81",
                  fontWeight: 600,
                  fontSize: 11,
                  border: "1px solid rgba(15,76,129,0.2)",
                }}
              />
            </Box>
          </Box>

          {/* Messages */}
          <Box
            sx={{
              flex: 1,
              overflowY: "auto",
              px: { xs: 3, md: 5 },
              py: 4,
              "&::-webkit-scrollbar": { width: "4px" },
              "&::-webkit-scrollbar-thumb": {
                background: "rgba(0,0,0,0.12)",
                borderRadius: "4px",
              },
            }}
          >
            {messages.map((msg, i) => (
              <MessageBubble key={i} msg={msg} isNew={i === newMsgIndex} />
            ))}

            {loading && <TypingIndicator />}

            <div ref={bottomRef} />
          </Box>

          {/* Suggestion chips — only on first load */}
          {messages.length === 1 && !loading && (
            <Box
              sx={{
                px: 5,
                pb: 1.5,
                display: "flex",
                gap: 1,
                flexWrap: "wrap",
              }}
            >
              {SUGGESTIONS.map((s) => (
                <Chip
                  key={s}
                  label={s}
                  onClick={() => handleSend(s)}
                  size="small"
                  sx={{
                    fontSize: 12,
                    cursor: "pointer",
                    bgcolor: "rgba(255,255,255,0.75)",
                    border: "1px solid rgba(15,76,129,0.2)",
                    color: "#0F4C81",
                    backdropFilter: "blur(8px)",
                    "&:hover": {
                      bgcolor: "rgba(15,76,129,0.08)",
                    },
                  }}
                />
              ))}
            </Box>
          )}

          {/* Input bar */}
          <Box
            sx={{
              px: { xs: 3, md: 5 },
              py: 2.5,
              background: "rgba(255,255,255,0.72)",
              backdropFilter: "blur(16px)",
              borderTop: "1px solid rgba(229,231,235,0.5)",
              flexShrink: 0,
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "flex-end",
                gap: 1.5,
                background: "#fff",
                border: "1.5px solid",
                borderColor: loading ? "#0F4C81" : "rgba(209,213,219,0.8)",
                borderRadius: "16px",
                px: 2,
                py: 1,
                transition: "border-color 0.2s",
                boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
                "&:focus-within": {
                  borderColor: "#0F4C81",
                  boxShadow: "0 0 0 3px rgba(15,76,129,0.08)",
                },
              }}
            >
              <TextField
                inputRef={inputRef}
                fullWidth
                multiline
                maxRows={4}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask about appointments, prescriptions, patients…"
                variant="standard"
                disabled={loading}
                InputProps={{ disableUnderline: true }}
                sx={{
                  "& .MuiInputBase-root": {
                    fontSize: 14,
                    lineHeight: 1.6,
                    color: "#1a1a2e",
                    py: 0.8,
                  },
                  "& .MuiInputBase-input::placeholder": {
                    color: "#9ca3af",
                    opacity: 1,
                  },
                }}
              />

              <Tooltip title="Send (Enter)">
                <span>
                  <IconButton
                    onClick={() => handleSend()}
                    disabled={!input.trim() || loading}
                    sx={{
                      width: 42,
                      height: 42,
                      borderRadius: "12px",
                      background:
                        input.trim() && !loading
                          ? "linear-gradient(135deg, #0F4C81, #1976D2)"
                          : "rgba(0,0,0,0.04)",
                      color: input.trim() && !loading ? "#fff" : "#d1d5db",
                      flexShrink: 0,
                      transition: "all 0.2s",
                      "&:hover": {
                        background:
                          input.trim() && !loading
                            ? "linear-gradient(135deg, #0B3A62, #1565C0)"
                            : "rgba(0,0,0,0.04)",
                        transform:
                          input.trim() && !loading ? "scale(1.04)" : "none",
                      },
                    }}
                  >
                    <SendIcon sx={{ fontSize: 17 }} />
                  </IconButton>
                </span>
              </Tooltip>
            </Box>

            <Typography
              sx={{
                textAlign: "center",
                fontSize: 10.5,
                color: "#9ca3af",
                mt: 1.5,
              }}
            >
              MiKenko AI may make mistakes. Always verify clinical decisions with qualified professionals.
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}