import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { MessageCircle, Send, Bot, User } from "lucide-react";

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
  suggestions?: string[];
}

const ChatAssistant = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: "Hi! I'm your Rapid Rescue AI assistant. Describe your vehicle issue and I'll help classify it and connect you with the right service provider.",
      sender: 'bot',
      timestamp: new Date(),
      suggestions: [
        "My car won't start",
        "I have a flat tire",
        "I'm out of fuel",
        "Engine is overheating"
      ]
    }
  ]);
  const [inputText, setInputText] = useState('');

  const handleSendMessage = (text: string) => {
    if (!text.trim()) return;

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      text,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);

    // Simulate AI response
    setTimeout(() => {
      const botResponse = generateBotResponse(text);
      setMessages(prev => [...prev, botResponse]);
    }, 1000);

    setInputText('');
  };

  const generateBotResponse = (userText: string): Message => {
    const lowerText = userText.toLowerCase();
    
    if (lowerText.includes('start') || lowerText.includes('engine')) {
      return {
        id: (Date.now() + 1).toString(),
        text: "It sounds like you have an engine issue. This could be a battery problem, starter issue, or fuel delivery problem. I recommend requesting a mechanic service. Would you like me to connect you with a nearby mechanic?",
        sender: 'bot',
        timestamp: new Date(),
        suggestions: ["Yes, get a mechanic", "It might be the battery", "Check fuel level first"]
      };
    } else if (lowerText.includes('tire') || lowerText.includes('flat')) {
      return {
        id: (Date.now() + 1).toString(),
        text: "You have a tire issue! I can connect you with our tire change service. They'll come to your location with the right tools and can usually fix this in 15-20 minutes.",
        sender: 'bot',
        timestamp: new Date(),
        suggestions: ["Request tire service", "How much does it cost?", "How long will it take?"]
      };
    } else if (lowerText.includes('fuel') || lowerText.includes('gas') || lowerText.includes('petrol')) {
      return {
        id: (Date.now() + 1).toString(),
        text: "Out of fuel? No problem! Our fuel delivery service can bring petrol or diesel directly to your location. Usually takes 10-15 minutes to reach you.",
        sender: 'bot',
        timestamp: new Date(),
        suggestions: ["Order fuel delivery", "What's the cost?", "How do I pay?"]
      };
    } else if (lowerText.includes('overheat') || lowerText.includes('hot') || lowerText.includes('temperature')) {
      return {
        id: (Date.now() + 1).toString(),
        text: "Engine overheating is serious! Please turn off your engine immediately and move to a safe location. I'll connect you with a mechanic who can diagnose and fix cooling system issues.",
        sender: 'bot',
        timestamp: new Date(),
        suggestions: ["Get emergency mechanic", "What should I do now?", "Is it safe to drive?"]
      };
    } else if (lowerText.includes('battery') || lowerText.includes('dead')) {
      return {
        id: (Date.now() + 1).toString(),
        text: "Dead battery? Our battery jump service can get you running again! If the battery is completely dead, we can also arrange a replacement battery.",
        sender: 'bot',
        timestamp: new Date(),
        suggestions: ["Request battery jump", "I need a new battery", "How long does it take?"]
      };
    } else {
      return {
        id: (Date.now() + 1).toString(),
        text: "I understand you're having vehicle trouble. Can you provide more details about the specific issue? For example, is the car not starting, making strange noises, or showing any warning lights?",
        sender: 'bot',
        timestamp: new Date(),
        suggestions: [
          "Car won't start at all",
          "Strange noises from engine",
          "Warning lights on dashboard",
          "Something else"
        ]
      };
    }
  };

  return (
    <Card className="h-[500px] flex flex-col">
      <CardHeader>
        <CardTitle className="flex items-center">
          <Bot className="w-5 h-5 mr-2 text-secondary" />
          AI Assistant
        </CardTitle>
        <CardDescription>
          Describe your issue and get instant help recommendations
        </CardDescription>
      </CardHeader>
      
      <CardContent className="flex-1 flex flex-col">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto space-y-4 mb-4">
          {messages.map((message) => (
            <div key={message.id} className="space-y-2">
              <div
                className={`flex ${
                  message.sender === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                <div
                  className={`max-w-[80%] rounded-lg p-3 ${
                    message.sender === 'user'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted'
                  }`}
                >
                  <div className="flex items-start space-x-2">
                    {message.sender === 'bot' && (
                      <Bot className="w-4 h-4 mt-1 text-secondary" />
                    )}
                    {message.sender === 'user' && (
                      <User className="w-4 h-4 mt-1" />
                    )}
                    <p className="text-sm">{message.text}</p>
                  </div>
                </div>
              </div>
              
              {/* Suggestions */}
              {message.suggestions && (
                <div className="flex flex-wrap gap-2 justify-start">
                  {message.suggestions.map((suggestion, index) => (
                    <Badge
                      key={index}
                      variant="outline"
                      className="cursor-pointer hover:bg-secondary"
                      onClick={() => handleSendMessage(suggestion)}
                    >
                      {suggestion}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Input */}
        <div className="flex space-x-2">
          <Input
            placeholder="Describe your vehicle issue..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSendMessage(inputText)}
          />
          <Button
            size="icon"
            onClick={() => handleSendMessage(inputText)}
            disabled={!inputText.trim()}
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default ChatAssistant;