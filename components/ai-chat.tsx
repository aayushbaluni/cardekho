"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { useAIStore, useFilterStore, useShortlistStore } from "@/lib/store";
import { MessageCircle, X, Send, Loader2, Bot, User } from "lucide-react";
import { MarkdownContent } from "@/components/markdown-content";
import type { Message } from "@/lib/store/ai";

export function AIChat() {
  const {
    chatMessages,
    isLoadingChat,
    isChatOpen,
    toggleChat,
    setChatOpen,
    addMessage,
    setLoadingChat,
    setError,
  } = useAIStore();
  const filters = useFilterStore();
  const { items: shortlistIds, sessionId } = useShortlistStore();
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatMessages]);

  const sendMessage = async () => {
    if (!input.trim() || isLoadingChat) return;

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: input.trim(),
      timestamp: Date.now(),
    };
    addMessage(userMessage);
    setInput("");
    setLoadingChat(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          message: userMessage.content,
          filters: {
            priceRange: filters.priceRange,
            bodyTypes: filters.bodyTypes,
            fuelTypes: filters.fuelTypes,
            transmission: filters.transmission,
            minSafetyStars: filters.minSafetyStars,
            useCaseTags: filters.useCaseTags,
            searchQuery: filters.searchQuery,
          },
          shortlistIds,
        }),
      });

      const data = await res.json();
      if (data.error) {
        setError(data.error);
        addMessage({
          id: crypto.randomUUID(),
          role: "assistant",
          content: "Sorry, I had trouble processing that. Could you try again?",
          timestamp: Date.now(),
        });
      } else {
        addMessage({
          id: crypto.randomUUID(),
          role: "assistant",
          content: data.response,
          timestamp: Date.now(),
        });
      }
    } catch {
      addMessage({
        id: crypto.randomUUID(),
        role: "assistant",
        content: "Connection error. Please check your network and try again.",
        timestamp: Date.now(),
      });
    } finally {
      setLoadingChat(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  if (!isChatOpen) {
    return (
      <Button
        onClick={toggleChat}
        className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-lg z-50"
        size="icon"
      >
        <MessageCircle className="h-6 w-6" />
      </Button>
    );
  }

  return (
    <Card className="fixed bottom-6 right-6 w-[380px] h-[520px] shadow-xl z-50 flex flex-col">
      <CardHeader className="p-4 border-b flex-none">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bot className="h-5 w-5 text-primary" />
            <CardTitle className="text-sm">CarDekho AI</CardTitle>
          </div>
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setChatOpen(false)}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
        {chatMessages.length === 0 && (
          <div className="text-center py-8">
            <Bot className="h-10 w-10 mx-auto text-muted-foreground/30 mb-3" />
            <p className="text-sm text-muted-foreground">
              Hi! I&apos;m your car buying advisor. Ask me anything about cars in your budget.
            </p>
            <div className="mt-4 space-y-2">
              {["Which SUV is best under 15L?", "Compare Creta vs Seltos", "Best car for family of 5?"].map((q) => (
                <button
                  key={q}
                  onClick={() => { setInput(q); }}
                  className="block w-full text-left text-xs px-3 py-2 rounded-md bg-muted hover:bg-muted/80 text-muted-foreground"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {chatMessages.map((msg) => (
          <div key={msg.id} className={`flex gap-2 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
            {msg.role === "assistant" && (
              <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <Bot className="h-3.5 w-3.5 text-primary" />
              </div>
            )}
            <div
              className={`max-w-[80%] rounded-lg px-3 py-2 text-sm ${
                msg.role === "user"
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted"
              }`}
            >
              {msg.role === "assistant" ? (
                <MarkdownContent content={msg.content} />
              ) : (
                msg.content
              )}
            </div>
            {msg.role === "user" && (
              <div className="h-6 w-6 rounded-full bg-secondary flex items-center justify-center shrink-0">
                <User className="h-3.5 w-3.5" />
              </div>
            )}
          </div>
        ))}

        {isLoadingChat && (
          <div className="flex gap-2 items-center">
            <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center">
              <Bot className="h-3.5 w-3.5 text-primary" />
            </div>
            <div className="bg-muted rounded-lg px-3 py-2">
              <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
            </div>
          </div>
        )}
      </div>

      <div className="p-3 border-t flex-none">
        <div className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about cars..."
            className="text-sm"
            disabled={isLoadingChat}
          />
          <Button size="icon" onClick={sendMessage} disabled={!input.trim() || isLoadingChat}>
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
}
