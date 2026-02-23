"use client";

import React, { useState, useEffect } from 'react';
import { BoardObject } from '@/lib/types';
import { aiPoweredExplanationAssistant, AIPoweredExplanationAssistantOutput } from '@/ai/flows/ai-powered-explanation-assistant';
import { X, Sparkles, Loader2, Lightbulb, Info } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';

interface AIPanelProps {
  isOpen: boolean;
  onClose: () => void;
  boardObjects: BoardObject[];
}

export default function AIAssistantPanel({ isOpen, onClose, boardObjects }: AIPanelProps) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AIPoweredExplanationAssistantOutput | null>(null);

  const generateAIContent = async () => {
    if (boardObjects.length === 0) return;
    
    setLoading(true);
    setResult(null);
    
    try {
      const textElements = boardObjects
        .filter(obj => obj.type === 'text' || obj.type === 'emoji')
        .map(obj => obj.content);
        
      const imageElements = boardObjects
        .filter(obj => obj.type === 'image')
        .map(obj => obj.content);

      const response = await aiPoweredExplanationAssistant({
        textElements,
        imageElements
      });
      
      setResult(response);
    } catch (error) {
      console.error('AI Error:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      generateAIContent();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="absolute right-6 top-6 bottom-6 w-96 bg-white/95 backdrop-blur-xl border border-white/20 rounded-3xl shadow-2xl z-[10001] flex flex-col overflow-hidden animate-in slide-in-from-right-8 duration-300">
      <div className="p-6 bg-primary text-white flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5" />
          <h3 className="font-headline font-bold text-lg">Lesson Assistant</h3>
        </div>
        <button 
          onClick={onClose}
          className="p-1 hover:bg-white/20 rounded-full transition-colors"
        >
          <X className="w-6 h-6" />
        </button>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-6 space-y-6">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
              <p className="text-muted-foreground font-medium animate-pulse">
                Analyzing board elements...
              </p>
            </div>
          ) : result ? (
            <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-500">
              {result.isHelpful ? (
                <>
                  <div className="flex items-start gap-3 p-4 bg-primary/5 rounded-2xl border border-primary/10">
                    <Lightbulb className="w-6 h-6 text-accent shrink-0 mt-1" />
                    <div>
                      <h4 className="font-bold text-primary mb-1">Teaching Analogy</h4>
                      <p className="text-foreground leading-relaxed">
                        {result.explanation}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 text-xs text-muted-foreground px-2">
                    <Info className="w-4 h-4" />
                    <span>AI-generated suggestions based on your lesson content.</span>
                  </div>
                </>
              ) : (
                <div className="text-center py-10">
                  <p className="text-muted-foreground">I'm having trouble finding a helpful analogy for this content right now. Try adding more context to the board.</p>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-20">
              <p className="text-muted-foreground">No analysis available.</p>
            </div>
          )}
        </div>
      </ScrollArea>

      <div className="p-6 border-t border-border bg-muted/30">
        <button 
          onClick={generateAIContent}
          disabled={loading}
          className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-3 rounded-xl transition-all disabled:opacity-50"
        >
          Refresh Suggestion
        </button>
      </div>
    </div>
  );
}