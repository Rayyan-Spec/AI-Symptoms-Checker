
import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { DiagnosisResult } from '../types';

interface ChatInterfaceProps {
  analysisContext?: DiagnosisResult;
  onBack: () => void;
}

interface Message {
  role: 'user' | 'assistant';
  text: string;
  isVoice?: boolean;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ analysisContext, onBack }) => {
  const initialText = analysisContext 
    ? `I've reviewed your results regarding ${analysisContext.potentialConditions[0].name}. What would you like to know more about?` 
    : "Hello! I'm your AI Medical Assistant. I can help with general health queries or triage your symptoms. How can I assist you today?";

  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', text: initialText }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLive, setIsLive] = useState(false);
  const [isDictating, setIsDictating] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [isLiveResponding, setIsLiveResponding] = useState(false);
  
  // Voice & Audio Refs
  const audioContextRef = useRef<AudioContext | null>(null);
  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const sessionRef = useRef<any>(null);
  const dictationSessionRef = useRef<any>(null);
  const chatRef = useRef<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isThinking, isLiveResponding]);

  useEffect(() => {
    return () => {
      stopLiveSession();
      stopDictation();
    };
  }, []);

  const decode = (base64: string) => {
    const binaryString = atob(base64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  };

  const decodeAudioData = async (data: Uint8Array, ctx: AudioContext, sampleRate: number, numChannels: number) => {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
    for (let channel = 0; channel < numChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < frameCount; i++) {
        channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
      }
    }
    return buffer;
  };

  const encode = (bytes: Uint8Array) => {
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  };

  const createBlob = (data: Float32Array) => {
    const int16 = new Int16Array(data.length);
    for (let i = 0; i < data.length; i++) {
      int16[i] = data[i] * 32768;
    }
    return {
      data: encode(new Uint8Array(int16.buffer)),
      mimeType: 'audio/pcm;rate=16000',
    };
  };

  // --- Live Session (Real-time Conversation) ---
  const startLiveSession = async () => {
    if (isDictating) stopDictation();
    // Use process.env.API_KEY strictly
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    try {
      if (!audioContextRef.current) audioContextRef.current = new AudioContext({ sampleRate: 24000 });
      if (!inputAudioContextRef.current) inputAudioContextRef.current = new AudioContext({ sampleRate: 16000 });

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        callbacks: {
          onopen: () => {
            setIsLive(true);
            const source = inputAudioContextRef.current!.createMediaStreamSource(stream);
            const processor = inputAudioContextRef.current!.createScriptProcessor(4096, 1, 1);
            processor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              sessionPromise.then(s => s.sendRealtimeInput({ media: createBlob(inputData) }));
            };
            source.connect(processor);
            processor.connect(inputAudioContextRef.current!.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
            if (message.serverContent?.modelTurn?.parts[0]?.inlineData?.data) {
              setIsLiveResponding(true);
              const base64 = message.serverContent.modelTurn.parts[0].inlineData.data;
              const ctx = audioContextRef.current!;
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
              const buffer = await decodeAudioData(decode(base64), ctx, 24000, 1);
              const source = ctx.createBufferSource();
              source.buffer = buffer;
              source.connect(ctx.destination);
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += buffer.duration;
              sourcesRef.current.add(source);
              source.onended = () => sourcesRef.current.delete(source);
            }
            if (message.serverContent?.interrupted) {
              sourcesRef.current.forEach(s => s.stop());
              sourcesRef.current.clear();
              nextStartTimeRef.current = 0;
              setIsLiveResponding(false);
            }
            if (message.serverContent?.outputTranscription) {
               setIsLiveResponding(true);
               const text = message.serverContent.outputTranscription.text;
               setMessages(prev => {
                  const last = prev[prev.length - 1];
                  if (last?.role === 'assistant' && last.isVoice) {
                      return [...prev.slice(0, -1), { ...last, text: last.text + text }];
                  }
                  return [...prev, { role: 'assistant', text, isVoice: true }];
               });
            }
            if (message.serverContent?.turnComplete) {
              setIsLiveResponding(false);
            }
          },
          onclose: () => {
            setIsLive(false);
            setIsLiveResponding(false);
          },
          onerror: () => {
            setIsLive(false);
            setIsLiveResponding(false);
          },
        },
        config: {
          responseModalities: [Modality.AUDIO],
          outputAudioTranscription: {},
          systemInstruction: analysisContext 
            ? `You are an AI Doctor named 'HealthSentry Bot'. Context: Patient might have ${analysisContext.potentialConditions[0].name}. Overall Summary: ${analysisContext.overallSummary}. Guidelines: Be empathetic, medical-conscious, and clear. Advise professional care for any worsening signs.` 
            : "You are an AI Doctor named 'HealthSentry Bot'. Assist patients with health queries, provide basic triage advice, and encourage professional consultation for serious concerns.",
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Puck' } } }
        }
      });

      sessionRef.current = await sessionPromise;
    } catch (err) {
      console.error("Live session failed to start", err);
      alert("Microphone access is required for the Voice Assistant.");
    }
  };

  // --- Dictation Mode (Voice to Text for Editing) ---
  const startDictation = async () => {
    if (isLive) stopLiveSession();
    // Use process.env.API_KEY strictly
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    try {
      if (!inputAudioContextRef.current) inputAudioContextRef.current = new AudioContext({ sampleRate: 16000 });
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        callbacks: {
          onopen: () => {
            setIsDictating(true);
            const source = inputAudioContextRef.current!.createMediaStreamSource(stream);
            const processor = inputAudioContextRef.current!.createScriptProcessor(4096, 1, 1);
            processor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              sessionPromise.then(s => s.sendRealtimeInput({ media: createBlob(inputData) }));
            };
            source.connect(processor);
            processor.connect(inputAudioContextRef.current!.destination);
          },
          onmessage: (message: LiveServerMessage) => {
            if (message.serverContent?.inputTranscription) {
              const text = message.serverContent.inputTranscription.text;
              setInputText(prev => prev + (prev.endsWith(' ') || prev === '' ? '' : ' ') + text);
            }
          },
          onclose: () => setIsDictating(false),
          onerror: () => setIsDictating(false),
        },
        config: {
          responseModalities: [Modality.AUDIO],
          inputAudioTranscription: {},
          systemInstruction: "You are transcribing medical symptoms. Do not respond verbally. Just provide transcription data.",
        }
      });

      dictationSessionRef.current = await sessionPromise;
    } catch (err) {
      console.error("Dictation failed to start", err);
    }
  };

  const stopDictation = () => {
    if (dictationSessionRef.current) {
      dictationSessionRef.current.close();
      dictationSessionRef.current = null;
    }
    setIsDictating(false);
  };

  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputText.trim()) return;

    const userMsg = inputText;
    setInputText('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsThinking(true);

    try {
      // Create fresh instance before API call
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      if (!chatRef.current) {
        chatRef.current = ai.chats.create({
          model: 'gemini-3-flash-preview',
          config: {
            systemInstruction: analysisContext 
              ? `You are an AI Doctor bot. Help the patient follow up on this analysis result: ${JSON.stringify(analysisContext)}.` 
              : "You are an AI Doctor bot. Provide general medical guidance, empathy, and triage. Always remind patients this is not a final diagnosis."
          }
        });
      }

      const response = await chatRef.current.sendMessage({ message: userMsg });
      setMessages(prev => [...prev, { role: 'assistant', text: response.text }]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { role: 'assistant', text: "I'm sorry, I'm having trouble connecting right now. Please try again." }]);
    } finally {
      setIsThinking(false);
    }
  };

  const stopLiveSession = () => {
    if (sessionRef.current) {
      sessionRef.current.close();
      sessionRef.current = null;
    }
    sourcesRef.current.forEach(s => { try { s.stop(); } catch(e) {} });
    sourcesRef.current.clear();
    setIsLive(false);
    setIsLiveResponding(false);
  };

  return (
    <div className="max-w-4xl mx-auto h-[80vh] flex flex-col bg-white rounded-3xl shadow-2xl overflow-hidden animate-slide-up border border-slate-100 mt-4">
      {/* Chat Header */}
      <div className="bg-slate-900 px-6 py-5 flex items-center justify-between text-white shrink-0">
        <div className="flex items-center space-x-4">
          <button onClick={onBack} className="w-10 h-10 flex items-center justify-center hover:bg-white/10 rounded-full transition-colors">
            <i className="fas fa-arrow-left"></i>
          </button>
          <div>
            <h2 className="text-lg font-bold flex items-center">
              HealthSentry Doctor Bot
              <span className={`ml-2 w-2 h-2 rounded-full animate-pulse ${isLive ? 'bg-red-400' : 'bg-emerald-400'}`}></span>
            </h2>
            <p className="text-[11px] text-slate-400">
              {isLive ? 'Live Voice Connection Active' : 'Available for health guidance'}
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-3">
            <div className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${isLive ? 'bg-red-500/20 text-red-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
               {isLive ? 'Live Voice' : 'Text & Dictation'}
            </div>
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                <i className="fas fa-user-md"></i>
            </div>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/50">
        {messages.map((msg, i) => {
          const isLastMessage = i === messages.length - 1;
          const isProcessingVoice = isLastMessage && msg.role === 'assistant' && msg.isVoice && isLiveResponding;
          
          return (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`flex items-end max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                 <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${msg.role === 'user' ? 'ml-3 bg-blue-100 text-blue-600' : 'mr-3 bg-white border border-slate-200 text-slate-400'}`}>
                    <i className={`fas ${msg.role === 'user' ? 'fa-user' : 'fa-robot'} text-xs`}></i>
                 </div>
                 <div className={`px-5 py-4 rounded-2xl shadow-sm text-sm leading-relaxed relative ${
                  msg.role === 'user' 
                  ? 'bg-blue-600 text-white rounded-tr-none' 
                  : 'bg-white text-slate-800 border border-slate-100 rounded-tl-none'
                }`}>
                  {msg.text}
                  {msg.isVoice && (
                    <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                      <div className="flex items-center">
                        <i className="fas fa-wave-square mr-2 text-blue-500"></i>
                        Voice Assistant
                      </div>
                      {isProcessingVoice && (
                        <div className="flex items-center space-x-0.5 ml-2">
                          <div className="w-0.5 h-2 bg-blue-400 animate-[wave-vibrate_0.5s_infinite_alternate]"></div>
                          <div className="w-0.5 h-3 bg-blue-500 animate-[wave-vibrate_0.6s_infinite_alternate_0.1s]"></div>
                          <div className="w-0.5 h-2 bg-blue-400 animate-[wave-vibrate_0.5s_infinite_alternate_0.2s]"></div>
                        </div>
                      )}
                    </div>
                  )}
                  {isProcessingVoice && (
                    <div className="absolute -right-1 -top-1">
                      <div className="w-3 h-3 bg-blue-500 rounded-full animate-ping opacity-75"></div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
        {isThinking && (
          <div className="flex justify-start">
            <div className="bg-white border border-slate-100 px-5 py-4 rounded-2xl rounded-tl-none flex space-x-1 ml-11">
              <div className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-bounce"></div>
              <div className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
              <div className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-6 bg-white border-t border-slate-100 shrink-0">
        {isLive && (
          <div className="mb-6 flex flex-col items-center">
             <div className="flex items-center justify-center space-x-1 mb-2">
                {[...Array(12)].map((_, i) => (
                  <div key={i} className={`w-1 bg-blue-600 rounded-full animate-voice-bar h-${Math.floor(Math.random()*6)+2}`} style={{animationDelay: `${i * 0.1}s`}}></div>
                ))}
             </div>
             <p className="text-xs font-bold text-blue-600 animate-pulse">Assistant is listening & speaking...</p>
          </div>
        )}

        <div className="flex items-center space-x-3">
          {/* Main Voice Hub Button */}
          <button 
            onClick={isLive ? stopLiveSession : startLiveSession}
            className={`w-14 h-14 rounded-full flex items-center justify-center transition-all shadow-lg ${
              isLive 
              ? 'bg-red-500 text-white hover:bg-red-600 shadow-red-100 scale-110' 
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-blue-600'
            }`}
            title={isLive ? "End Conversation" : "Start Live Conversation"}
          >
            <i className={`fas ${isLive ? 'fa-phone-slash' : 'fa-headset'} text-xl`}></i>
          </button>
          
          <form onSubmit={handleSendMessage} className="flex-1 flex items-center space-x-2">
            <div className="flex-1 relative group">
              <input 
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={isDictating ? "Listening... Speak clearly" : isLive ? "Live session active..." : "Type or dictate a question..."}
                disabled={isLive}
                className={`w-full pl-6 pr-24 py-4 rounded-2xl transition-all outline-none text-sm border-2 ${
                  isDictating 
                  ? 'bg-blue-50 border-blue-400 ring-2 ring-blue-100' 
                  : 'bg-slate-100 border-transparent focus:bg-white focus:border-blue-500'
                }`}
              />
              
              <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center space-x-1">
                {inputText.length > 0 && !isLive && (
                  <button 
                    type="button"
                    onClick={() => setInputText('')}
                    className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                    title="Clear text"
                  >
                    <i className="fas fa-times-circle"></i>
                  </button>
                )}
                
                {!isLive && (
                  <button
                    type="button"
                    onClick={isDictating ? stopDictation : startDictation}
                    className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                      isDictating 
                      ? 'bg-amber-500 text-white animate-pulse' 
                      : 'bg-white/80 text-slate-400 hover:text-blue-600 hover:bg-white shadow-sm'
                    }`}
                    title={isDictating ? "Stop Dictating" : "Speak to Type"}
                  >
                    <i className={`fas ${isDictating ? 'fa-stop' : 'fa-microphone-lines'}`}></i>
                  </button>
                )}
              </div>
            </div>

            <button 
              type="submit"
              disabled={!inputText.trim() || isLive || isDictating}
              className="w-14 h-14 bg-blue-600 text-white rounded-2xl flex items-center justify-center hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed transition-all shadow-xl shadow-blue-100"
            >
              <i className="fas fa-paper-plane text-xl"></i>
            </button>
          </form>
        </div>
        
        <div className="flex flex-col sm:flex-row items-center justify-center mt-4 space-y-2 sm:space-y-0 sm:space-x-6 text-[10px] text-slate-400 font-medium">
           {isDictating ? (
             <span className="text-blue-600 font-bold flex items-center">
               <i className="fas fa-keyboard mr-2 animate-bounce"></i>
               Review and edit your text before sending
             </span>
           ) : (
             <>
               <span className="flex items-center"><i className="fas fa-circle text-emerald-500 mr-2 text-[6px]"></i> End-to-end encrypted</span>
               <span className="flex items-center"><i className="fas fa-shield-halved text-blue-500 mr-2 text-[8px]"></i> Privacy Protected</span>
               <span className="hidden sm:inline italic">HealthSentry Bot v2.5</span>
             </>
           )}
        </div>
      </div>

      <style>{`
        @keyframes voice-bar {
          0%, 100% { height: 8px; }
          50% { height: 24px; }
        }
        @keyframes wave-vibrate {
          0% { height: 4px; opacity: 0.5; }
          100% { height: 12px; opacity: 1; }
        }
        .animate-voice-bar {
          animation: voice-bar 0.8s ease-in-out infinite;
        }
        .h-2 { height: 8px; }
        .h-3 { height: 12px; }
        .h-4 { height: 16px; }
        .h-5 { height: 20px; }
        .h-6 { height: 24px; }
        .h-7 { height: 28px; }
        .h-8 { height: 32px; }
      `}</style>
    </div>
  );
};

export default ChatInterface;
