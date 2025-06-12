import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MessageCircle, Send, Bot, User } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface QAMessage {
  id: string;
  type: "user" | "ai";
  content: string;
  timestamp: Date;
}

export default function QA() {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<QAMessage[]>([
    {
      id: "welcome", 
      type: "ai",
      content: "👋 Hi there! I'm ClimbBot, your AI climbing coach and route advisor. I can help you with climbing techniques, route beta, training advice, gear recommendations, and anything else about climbing. What would you like to know?",
      timestamp: new Date()
    }
  ]);
  const { toast } = useToast();

  const askQuestionMutation = useMutation({
    mutationFn: async (userQuestion: string) => {
      return await apiRequest("POST", "/api/qa/ask", { question: userQuestion });
    },
    onSuccess: (data: any) => {
      // Add AI response to messages
      setMessages(prev => [...prev, {
        id: Date.now().toString() + "_ai",
        type: "ai",
        content: data.answer,
        timestamp: new Date()
      }]);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to get answer. Please try again.",
        variant: "destructive",
      });
      console.error("Q&A error:", error);
    }
  });

  const handleSubmit = () => {
    if (!question.trim()) return;

    // Add user question to messages
    const userMessage: QAMessage = {
      id: Date.now().toString(),
      type: "user",
      content: question,
      timestamp: new Date()
    };
    
    setMessages(prev => [...prev, userMessage]);
    askQuestionMutation.mutate(question);
    setQuestion("");
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="h-full flex flex-col p-4 max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
          <MessageCircle className="w-8 h-8 text-blue-600" />
          Climbing Q&A
        </h1>
        <p className="text-muted-foreground">
          Ask me anything about climbing, workouts, techniques, or how to use this app!
        </p>
      </div>

      {/* Messages Area */}
      <Card className="flex-1 flex flex-col mb-4">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">Chat</CardTitle>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col">
          <ScrollArea className="flex-1 mb-4 pr-4">
            <div className="space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex gap-3 ${message.type === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div className={`flex gap-3 max-w-[80%] ${message.type === "user" ? "flex-row-reverse" : "flex-row"}`}>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                      message.type === "user" 
                        ? "bg-blue-600 text-white" 
                        : "bg-green-600 text-white"
                    }`}>
                      {message.type === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                    </div>
                    <div className={`rounded-lg p-3 ${
                      message.type === "user"
                        ? "bg-blue-600 text-white"
                        : "bg-muted"
                    }`}>
                      <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                      <p className={`text-xs mt-1 opacity-70`}>
                        {message.timestamp.toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
              {askQuestionMutation.isPending && (
                <div className="flex gap-3 justify-start">
                  <div className="flex gap-3 max-w-[80%]">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 bg-green-600 text-white">
                      <Bot className="w-4 h-4" />
                    </div>
                    <div className="rounded-lg p-3 bg-muted">
                      <div className="flex items-center gap-2">
                        <div className="animate-spin w-4 h-4 border-2 border-green-600 border-t-transparent rounded-full"></div>
                        <span className="text-sm">Thinking...</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          {/* Input Area */}
          <div className="flex gap-2">
            <Textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask anything about climbing, workouts, or app features..."
              className="flex-1 min-h-[60px] resize-none"
              disabled={askQuestionMutation.isPending}
            />
            <Button
              onClick={handleSubmit}
              disabled={!question.trim() || askQuestionMutation.isPending}
              size="lg"
              className="px-4"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Quick Question Examples */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Quick Examples</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {[
              "How do I improve my grip strength?",
              "What's the difference between V4 and V5 grades?",
              "How do I save routes in this app?",
              "What climbing techniques should beginners learn?",
              "How to train for overhangs?",
              "What gear do I need for outdoor climbing?"
            ].map((example, index) => (
              <Button
                key={index}
                variant="outline"
                size="sm"
                onClick={() => setQuestion(example)}
                className="text-left justify-start h-auto py-2 px-3"
                disabled={askQuestionMutation.isPending}
              >
                <span className="text-xs">{example}</span>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}