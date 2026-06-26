// // "use client";

// // import React, { useState, useRef, useEffect } from "react";
// // import { Textarea } from "@/components/ui/textarea";
// // import { Button } from "@/components/ui/button";
// // import { Send, Mic, Volume2 } from "lucide-react"; // Assuming lucide-react for icons
// // import Groq from "groq-sdk";

// // const groq = new Groq({
// //   apiKey: process.env.NEXT_PUBLIC_GROQ_API_KEY || "",
// //   dangerouslyAllowBrowser: true, // Allow running in browser
// // });

// // interface Message {
// //   id: number;
// //   text: string;
// //   sender: "user" | "bot";
// //   timestamp: string;
// // }

// // const VoicebotPanel = () => {
// //   const [chatInput, setChatInput] = useState("");
// //   const [isRecording, setIsRecording] = useState(false);
// //   const [audioUrl, setAudioUrl] = useState<string | null>(null);
// //   const scrollAreaRef = useRef<HTMLDivElement>(null);
// //   const mediaRecorderRef = useRef<MediaRecorder | null>(null);
// //   const audioChunksRef = useRef<Blob[]>([]);

// //   const [messages, setMessages] = useState<Message[]>([]);

// // // Load chat history from localStorage only on the client side
// // useEffect(() => {
// //   const savedMessages = localStorage.getItem("VoicechatHistory");
// //   if (savedMessages) {
// //     setMessages(JSON.parse(savedMessages));
// //   } else {
// //     setMessages([
// //       {
// //         id: 1,
// //         text: "Create a voice AI agent that guides callers through product selection and purchasing. Personality: - Friendly, persuasive, and confident—never pushy. Capabilities: - Ask conversational questions to understand needs and budget. - Explain product benefits in plain language",
// //         sender: "user",
// //         timestamp: "August 18, 2025 at 05:37 PM",
// //       },
// //       {
// //         id: 2,
// //         text: "Your assistant is ready. This helper chat will guide you with your agent setup, integrations, and platform help. Ask anything, like: \"How do I integrate with NLU?\"",
// //         sender: "bot",
// //         timestamp: "August 18, 2025 at 05:37 PM",
// //       },
// //       {
// //         id: 3,
// //         text: "Your agents ready! Shall we move to the next step?",
// //         sender: "bot",
// //         timestamp: "August 18, 2025 at 05:37 PM",
// //       },
// //     ]);
// //   }
// // }, []);

// //   // Save chat history to localStorage whenever messages change
// //   useEffect(() => {
// //     localStorage.setItem("VoicechatHistory", JSON.stringify(messages));
// //   }, [messages]);

// //   // Scroll to the bottom whenever messages update
// //   useEffect(() => {
// //     if (scrollAreaRef.current) {
// //       scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
// //     }
// //   }, [messages]);


// //   const startRecording = async () => {
// //     const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
// //     const mediaRecorder = new MediaRecorder(stream);
// //     mediaRecorderRef.current = mediaRecorder;
// //     audioChunksRef.current = [];

// //     mediaRecorder.ondataavailable = (event) => {
// //       audioChunksRef.current.push(event.data);
// //     };

// //     mediaRecorder.onstop = async () => {
// //       const audioBlob = new Blob(audioChunksRef.current, { type: "audio/wav" });
// //       const arrayBuffer = await audioBlob.arrayBuffer();
// //       const audioData = new Uint8Array(arrayBuffer);

// //       // Transcribe audio using Groq STT
// //       const transcription = await groq.audio.transcriptions.create({
// //         model: "whisper-large-v3-turbo",
// //         file: new Blob([audioData], { type: "audio/wav" }),
// //         response_format: "text",
// //       });

// //       if (transcription.text) {
// //         const newMessage: Message = {
// //           id: messages.length + 1,
// //           text: transcription.text,
// //           sender: "user",
// //           timestamp: new Date().toLocaleString("en-US", {
// //             year: "numeric",
// //             month: "long",
// //             day: "numeric",
// //             hour: "numeric",
// //             minute: "numeric",
// //             hour12: true,
// //           }),
// //         };

// //         setMessages((prev) => [...prev, newMessage]);

// //         // Generate response using Groq chat
// //         const chatHistoryForAPI = messages.map((msg) => ({
// //           role: msg.sender === "user" ? "user" : "assistant",
// //           content: msg.text,
// //         })).concat({ role: "user", content: newMessage.text });

// //         const chatCompletion = await groq.chat.completions.create({
// //           messages: chatHistoryForAPI,
// //           model: "llama-3.1-70b-versatile",
// //         });
// //         const botResponse = chatCompletion.choices[0]?.message?.content || "Sorry, I couldn't process that.";

// //         // Generate TTS using Groq
// //         const speechResponse = await groq.audio.speech.create({
// //           model: "playai-tts",
// //           voice: "Fritz-PlayAI",
// //           input: botResponse,
// //           response_format: "wav",
// //         });

// //         const audioBlobTTS = new Blob([speechResponse.read()], { type: "audio/wav" });
// //         const audioUrlTTS = URL.createObjectURL(audioBlobTTS);
// //         setAudioUrl(audioUrlTTS);

// //         const botMessage: Message = {
// //           id: messages.length + 2,
// //           text: botResponse,
// //           sender: "bot",
// //           timestamp: new Date().toLocaleString("en-US", {
// //             year: "numeric",
// //             month: "long",
// //             day: "numeric",
// //             hour: "numeric",
// //             minute: "numeric",
// //             hour12: true,
// //           }),
// //         };
// //         setMessages((prev) => [...prev, botMessage]);

// //         // Auto-play the response
// //         const audio = new Audio(audioUrlTTS);
// //         audio.play().catch((err) => console.error("Audio play failed:", err));
// //       }
// //     };

// //     mediaRecorder.start();
// //     setIsRecording(true);
// //   };

// //   const stopRecording = () => {
// //     if (mediaRecorderRef.current) {
// //       mediaRecorderRef.current.stop();
// //       setIsRecording(false);
// //     }
// //   };

// //   const handleSendMessage = async () => {
// //     if (chatInput.trim() === "") return;

// //     const newMessage: Message = {
// //       id: messages.length + 1,
// //       text: chatInput,
// //       sender: "user",
// //       timestamp: new Date().toLocaleString("en-US", {
// //         year: "numeric",
// //         month: "long",
// //         day: "numeric",
// //         hour: "numeric",
// //         minute: "numeric",
// //         hour12: true,
// //       }),
// //     };

// //     setMessages((prev) => [...prev, newMessage]);
// //     setChatInput("");

// //     try {
// //       const chatHistoryForAPI = messages.map((msg) => ({
// //         role: msg.sender === "user" ? "user" : "assistant",
// //         content: msg.text,
// //       })).concat({ role: "user", content: newMessage.text });

// //       const chatCompletion = await getGroqChatCompletion(chatHistoryForAPI);
// //       const botResponse = chatCompletion.choices[0]?.message?.content || "Sorry, I couldn't process that.";

// //       const botMessage: Message = {
// //         id: messages.length + 2,
// //         text: botResponse,
// //         sender: "bot",
// //         timestamp: new Date().toLocaleString("en-US", {
// //           year: "numeric",
// //           month: "long",
// //           day: "numeric",
// //           hour: "numeric",
// //           minute: "numeric",
// //           hour12: true,
// //         }),
// //       };
// //       setMessages((prev) => [...prev, botMessage]);
// //     } catch (error) {
// //       console.error("Error fetching Groq response:", error);
// //       const errorMessage: Message = {
// //         id: messages.length + 2,
// //         text: "Oops! Something went wrong. Please try again later.",
// //         sender: "bot",
// //         timestamp: new Date().toLocaleString("en-US", {
// //           year: "numeric",
// //           month: "long",
// //           day: "numeric",
// //           hour: "numeric",
// //           minute: "numeric",
// //           hour12: true,
// //         }),
// //       };
// //       setMessages((prev) => [...prev, errorMessage]);
// //     }
// //   };

// //   const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
// //     if (e.key === "Enter" && !e.shiftKey) {
// //       e.preventDefault();
// //       handleSendMessage();
// //     }
// //   };

// //   async function getGroqChatCompletion(history: { role: string; content: string }[]) {
// //     return groq.chat.completions.create({
// //       messages: history,
// //       model: "openai/gpt-oss-20b",
// //     });
// //   }

// //   return (
// //     <div className="w-1/1 p-4 bg-gray-800 flex flex-col">
// //       <h2 className="text-xl font-bold mb-4 text-white">Voice Chatbot</h2>
// //       <div ref={scrollAreaRef} className="flex-grow mb-4 overflow-y-auto" style={{ maxHeight: "60vh" }}>
// //         <div className="space-y-4">
// //           {messages.map((message) => (
// //             <div
// //               key={message.id}
// //               className={`p-3 rounded-lg ${
// //                 message.sender === "user" ? "bg-gray-700 text-gray-300 ml-8" : "bg-teal-500 text-white mr-8"
// //               }`}
// //             >
// //               <p>{message.text}</p>
// //               <p className="text-gray-400 text-sm mt-1">{message.timestamp}</p>
// //             </div>
// //           ))}
// //         </div>
// //       </div>
// //       <div className="flex gap-2">
// //         <Button
// //           onClick={isRecording ? stopRecording : startRecording}
// //           className={`bg-${isRecording ? "red" : "teal"}-500 hover:bg-${
// //             isRecording ? "red" : "teal"
// //           }-600 text-white`}
// //         >
// //           <Mic className="h-5 w-5 mr-2" />
// //           {isRecording ? "Stop" : "Start"} Recording
// //         </Button>
// //         {audioUrl && (
// //           <Button
// //             onClick={() => {
// //               const audio = new Audio(audioUrl);
// //               audio.play().catch((err) => console.error("Audio play failed:", err));
// //             }}
// //             className="bg-teal-500 hover:bg-teal-600 text-white"
// //           >
// //             <Volume2 className="h-5 w-5 mr-2" /> Play Response
// //           </Button>
// //         )}
// //         <Textarea
// //           value={chatInput}
// //           onChange={(e) => setChatInput(e.target.value)}
// //           onKeyPress={handleKeyPress}
// //           placeholder="Type your message..."
// //           className="w-full p-2 bg-gray-700 border border-gray-600 rounded text-white placeholder-gray-400"
// //         />
// //         <Button onClick={handleSendMessage} className="bg-teal-500 hover:bg-teal-600 text-white">
// //           <Send className="h-5 w-5" />
// //         </Button>
// //       </div>
// //     </div>
// //   );
// // };

// // export default VoicebotPanel;

// "use client";

// import React, { useState, useRef, useEffect } from "react";
// import { Textarea } from "@/components/ui/textarea";
// import { Button } from "@/components/ui/button";
// import { Send, Mic, Volume2 } from "lucide-react";
// import Groq from "groq-sdk";

// const groq = new Groq({
//   apiKey: process.env.NEXT_PUBLIC_GROQ_API_KEY || "",
//   dangerouslyAllowBrowser: true,
// });

// interface Message {
//   id: number;
//   text: string;
//   sender: "user" | "bot";
//   timestamp: string;
// }

// const VoicebotPanel = () => {
//   const [chatInput, setChatInput] = useState("");
//   const [isRecording, setIsRecording] = useState(false);
//   const [audioUrl, setAudioUrl] = useState<string | null>(null);
//   const scrollAreaRef = useRef<HTMLDivElement>(null);
//   const mediaRecorderRef = useRef<MediaRecorder | null>(null);
//   const audioChunksRef = useRef<Blob[]>([]);

//   const [messages, setMessages] = useState<Message[]>([]);

//   // Load chat history
//   useEffect(() => {
//     const savedMessages = localStorage.getItem("VoicechatHistory");
//     if (savedMessages) {
//       setMessages(JSON.parse(savedMessages));
//     } else {
//       setMessages([
//         {
//           id: 1,
//           text: "Create a voice AI agent that guides callers through product selection and purchasing.",
//           sender: "user",
//           timestamp: new Date().toLocaleString(),
//         },
//         {
//           id: 2,
//           text: "Your assistant is ready. Ask anything, like: 'How do I integrate with NLU?'",
//           sender: "bot",
//           timestamp: new Date().toLocaleString(),
//         },
//       ]);
//     }
//   }, []);

//   // Save chat history
//   useEffect(() => {
//     localStorage.setItem("VoicechatHistory", JSON.stringify(messages));
//   }, [messages]);

//   // Auto-scroll
//   useEffect(() => {
//     if (scrollAreaRef.current) {
//       scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
//     }
//   }, [messages]);

//   const startRecording = async () => {
//     const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
//     const mediaRecorder = new MediaRecorder(stream);
//     mediaRecorderRef.current = mediaRecorder;
//     audioChunksRef.current = [];

//     mediaRecorder.ondataavailable = (event) => {
//       audioChunksRef.current.push(event.data);
//     };

//     mediaRecorder.onstop = async () => {
//       const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });

//       // Transcribe audio using Groq STT
//       const transcription = await groq.audio.transcriptions.create({
//         model: "whisper-large-v3-turbo",
//         file: audioBlob, // works in browser
//         response_format: "text",
//       });

//       if (transcription.text) {
//         addMessage(transcription.text, "user");
//         await generateBotResponse(transcription.text);
//       }
//     };

//     mediaRecorder.start();
//     setIsRecording(true);
//   };

//   const stopRecording = () => {
//     if (mediaRecorderRef.current) {
//       mediaRecorderRef.current.stop();
//       setIsRecording(false);
//     }
//   };

//   const addMessage = (text: string, sender: "user" | "bot") => {
//     const newMessage: Message = {
//       id: Date.now(),
//       text,
//       sender,
//       timestamp: new Date().toLocaleString(),
//     };
//     setMessages((prev) => [...prev, newMessage]);
//   };

//   const generateBotResponse = async (userText: string) => {
//     const chatHistory = messages.map((msg) => ({
//       role: msg.sender === "user" ? "user" : "assistant",
//       content: msg.text,
//     })).concat({ role: "user", content: userText });

//     const chatCompletion = await groq.chat.completions.create({
//       messages: chatHistory,
//       model: "llama-3.3-70b-versatile",
//     });

//     const botResponse =
//       chatCompletion.choices[0]?.message?.content || "Sorry, I couldn’t process that.";

//     addMessage(botResponse, "bot");

//     // TTS using Groq
//     const ttsResponse = await groq.audio.speech.create({
//       model: "playai-tts",
//       voice: "Fritz-PlayAI",
//       input: botResponse,
//       response_format: "wav",
//     });

//     const audioBuffer = await ttsResponse.arrayBuffer();
//     const ttsBlob = new Blob([audioBuffer], { type: "audio/wav" });
//     const ttsUrl = URL.createObjectURL(ttsBlob);

//     setAudioUrl(ttsUrl);

//     // auto play
//     const audio = new Audio(ttsUrl);
//     audio.play().catch((err) => console.error("Audio play failed:", err));
//   };

//   const handleSendMessage = async () => {
//     if (!chatInput.trim()) return;
//     addMessage(chatInput, "user");
//     await generateBotResponse(chatInput);
//     setChatInput("");
//   };

//   const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
//     if (e.key === "Enter" && !e.shiftKey) {
//       e.preventDefault();
//       handleSendMessage();
//     }
//   };

//   return (
//     <div className="w-full p-4 bg-gray-800 flex flex-col">
//       <h2 className="text-xl font-bold mb-4 text-white">Voice Chatbot</h2>
//       <div ref={scrollAreaRef} className="flex-grow mb-4 overflow-y-auto max-h-[60vh]">
//         <div className="space-y-4">
//           {messages.map((message) => (
//             <div
//               key={message.id}
//               className={`p-3 rounded-lg ${
//                 message.sender === "user"
//                   ? "bg-gray-700 text-gray-300 ml-8"
//                   : "bg-teal-500 text-white mr-8"
//               }`}
//             >
//               <p>{message.text}</p>
//               <p className="text-gray-400 text-sm mt-1">{message.timestamp}</p>
//             </div>
//           ))}
//         </div>
//       </div>
//       <div className="flex gap-2">
//         <Button
//           onClick={isRecording ? stopRecording : startRecording}
//           className={`${isRecording ? "bg-red-500 hover:bg-red-600" : "bg-teal-500 hover:bg-teal-600"} text-white`}
//         >
//           <Mic className="h-5 w-5 mr-2" />
//           {isRecording ? "Stop" : "Start"} Recording
//         </Button>
//         {audioUrl && (
//           <Button
//             onClick={() => {
//               const audio = new Audio(audioUrl);
//               audio.play().catch((err) => console.error("Audio play failed:", err));
//             }}
//             className="bg-teal-500 hover:bg-teal-600 text-white"
//           >
//             <Volume2 className="h-5 w-5 mr-2" /> Play Response
//           </Button>
//         )}
//         <Textarea
//           value={chatInput}
//           onChange={(e) => setChatInput(e.target.value)}
//           onKeyPress={handleKeyPress}
//           placeholder="Type your message..."
//           className="w-full p-2 bg-gray-700 border border-gray-600 rounded text-white placeholder-gray-400"
//         />
//         <Button onClick={handleSendMessage} className="bg-teal-500 hover:bg-teal-600 text-white">
//           <Send className="h-5 w-5" />
//         </Button>
//       </div>
//     </div>
//   );
// };

// export default VoicebotPanel;


"use client";

import React, { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Mic, Volume2 } from "lucide-react";
import Groq from "groq-sdk";

const groq = new Groq({
  apiKey: process.env.NEXT_PUBLIC_GROQ_API_KEY || "",
  dangerouslyAllowBrowser: true,
});

const SpeechRecognition =
  (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

interface Message {
  role: "user" | "bot";
  text: string;
}

const VoiceBot = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isListening, setIsListening] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);

  const recognitionRef = useRef<any>(null);
  const currentAudioRef = useRef<HTMLAudioElement | null>(null);

  const addMessage = (role: "user" | "bot", text: string) => {
    setMessages((prev) => [...prev, { role, text }]);
  };

  const stopBotAudio = () => {
    if (currentAudioRef.current) {
      currentAudioRef.current.pause();
      currentAudioRef.current.currentTime = 0;
      currentAudioRef.current = null;
    }
    // also stop speech synthesis if browser TTS was ever used
    speechSynthesis.cancel();
  };

//   const generateBotResponse = async (userText: string) => {

//     try {
//       const chatHistory = messages.map((m) => ({
//         role: m.role === "user" ? "user" : "assistant",
//         content: m.text,
//       }));
//       chatHistory.push({ role: "user", content: userText });

//       // 🤖 Get response from Groq LLM
//       const res = await groq.chat.completions.create({
//         model: "llama-3.3-70b-versatile",
//         messages: chatHistory,
//       });

//       const botResponse =
//         res.choices[0]?.message?.content || "Sorry, I couldn’t process that.";
//       addMessage("bot", botResponse);

//       // 🔊 Groq TTS
//       const ttsRes = await groq.audio.speech.create({
//         model: "playai-tts",
//         voice: "Fritz-PlayAI",
//         input: botResponse,
//         response_format: "wav",
//       });

//       const audioBuffer = await ttsRes.arrayBuffer();
//       const blob = new Blob([audioBuffer], { type: "audio/wav" });
//       const url = URL.createObjectURL(blob);

//       setAudioUrl(url);

//       const audio = new Audio(url);
//       currentAudioRef.current = audio;

//       // Resume listening after response ends
//       audio.onended = () => {
//         if (!isListening) startListening();
//       };

//       audio.play().catch((err) => console.error("Audio play failed:", err));
//     } catch (err) {
//       console.error("Bot response error:", err);
//     }
//   };

  // 🎙️ Continuous listening with interruption
  
  const generateBotResponse = async (userText: string) => {
    try {
      const chatHistory = [
        {
          role: "system",
          content:
            "You are a friendly loan agent. Answer user questions about loans, EMI, interest rates, and eligibility. Keep answers short, max 150 characters.",
        },
        ...messages.map((m) => ({
          role: m.role === "user" ? "user" : "assistant",
          content: m.text,
        })),
        { role: "user", content: userText },
      ];
  
      // 🤖 Get response from Groq LLM
      const res = await groq.chat.completions.create({
        model: "llama-3.3-70b-versatile",
        messages: chatHistory,
      });
  
      let botResponse =
        res.choices[0]?.message?.content ||
        "Sorry, I couldn’t process that.";
  
      // ✂️ Ensure max 150 chars
      if (botResponse.length > 150) {
        botResponse = botResponse.slice(0, 150);
      }
  
      addMessage("bot", botResponse);
  
      // 🔊 TTS with Groq
      const ttsRes = await groq.audio.speech.create({
        model: "playai-tts",
        voice: "Fritz-PlayAI",
        input: botResponse,
        response_format: "wav",
      });
  
      const audioBuffer = await ttsRes.arrayBuffer();
      const blob = new Blob([audioBuffer], { type: "audio/wav" });
      const url = URL.createObjectURL(blob);
  
      setAudioUrl(url);
  
      const audio = new Audio(url);
      currentAudioRef.current = audio;
  
      audio.onended = () => {
        if (!isListening) startListening();
      };
  
      audio.play().catch((err) => console.error("Audio play failed:", err));
    } catch (err) {
      console.error("Bot response error:", err);
    }
  };
  
  const startListening = () => {
    if (!SpeechRecognition) {
      alert("SpeechRecognition not supported in this browser");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.continuous = true;

    recognition.onresult = async (event: any) => {
      const transcript = event.results[event.results.length - 1][0].transcript;

      // 🚨 Interrupt bot if speaking
      stopBotAudio();

      addMessage("user", transcript);
      await generateBotResponse(transcript);
    };

    recognition.onend = () => {
      if (isListening) recognition.start(); // keep alive
    };

    recognition.onerror = (e: any) =>
      console.error("Speech recognition error:", e.error);

    recognition.start();
    recognitionRef.current = recognition;
    setIsListening(true);
  };

  const stopListening = () => {
    recognitionRef.current?.stop();
    setIsListening(false);
  };

  return (
    <div className="w-full p-4 bg-gray-800 text-white flex flex-col h-screen">
      <h2 className="text-xl font-bold mb-4">Realtime Voice Bot (with Interruption)</h2>

      {/* Chat Window */}
      <div className="flex-grow overflow-y-auto space-y-3 mb-4 bg-gray-700 p-3 rounded">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`p-2 rounded-lg ${
              msg.role === "user" ? "bg-blue-500 ml-auto" : "bg-green-500 mr-auto"
            } w-fit max-w-[70%]`}
          >
            {msg.text}
          </div>
        ))}
      </div>

      {/* Controls */}
      <div className="flex gap-2">
        {!isListening ? (
          <Button onClick={startListening} className="bg-teal-500 text-white">
            <Mic className="h-5 w-5 mr-2" /> Start Conversation
          </Button>
        ) : (
          <Button onClick={stopListening} className="bg-red-500 text-white">
            Stop
          </Button>
        )}

        {audioUrl && (
          <Button
            onClick={() => {
              stopBotAudio();
              const audio = new Audio(audioUrl);
              currentAudioRef.current = audio;
              audio.play();
            }}
            className="bg-blue-500 text-white"
          >
            <Volume2 className="h-5 w-5 mr-2" /> Replay Last
          </Button>
        )}
      </div>
    </div>
  );
};

export default VoiceBot;
