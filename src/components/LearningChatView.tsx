import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  Brain,
  HelpCircle,
  ImagePlus,
  Loader2,
  MessageSquarePlus,
  RefreshCw,
  RotateCcw,
  ScanEye,
  Send,
  X,
} from 'lucide-react';
import {
  ChatMessage,
  Projection,
  StructuredImageAnalysis,
} from '../db/schema';
import { useTranslation } from '../i18n/LanguageContext';
import { postApiJson } from '../utils/api';
import { prepareImageForUpload } from '../utils/imageUpload';

export interface ActiveChatImageContext {
  imageDataUrl: string;
  mimeType: string;
  analysis: StructuredImageAnalysis;
}

interface LearningChatViewProps {
  activeImageContext: ActiveChatImageContext | null;
  activeProjectionContext: Projection | null;
  onClearImageContext: () => void;
  onClearProjectionContext: () => void;
  onBack: () => void;
}

interface PendingAttachment {
  dataUrl: string;
  mimeType: string;
}

interface FailedTurn {
  historyBeforeTurn: ChatMessage[];
  userMsg: ChatMessage;
  imageToSend: PendingAttachment | null;
}

function renderInlineSpans(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-[#101D30]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          dir="ltr"
          className="px-1.5 py-0.5 rounded bg-slate-200/70 text-[#101D30] font-mono-tech text-[0.9em]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

const FormattedAiMessage: React.FC<{ text: string }> = ({ text }) => {
  const lines = text.split('\n');
  const blocks: React.ReactNode[] = [];
  let listItems: Array<{ ordered: boolean; num?: string; content: string }> = [];

  const flushList = (keyPrefix: string) => {
    if (listItems.length === 0) return;
    const isOrdered = listItems[0].ordered;
    blocks.push(
      <ul
        key={`list-${keyPrefix}`}
        className={`space-y-1.5 ps-4 ${isOrdered ? 'list-none ps-1' : 'list-disc'}`}
      >
        {listItems.map((item, idx) => (
          <li key={idx} className="leading-relaxed text-slate-700" dir="auto">
            {item.ordered && item.num ? (
              <span className="font-semibold text-[#101D30] me-1.5 tabular-nums">
                {item.num}
              </span>
            ) : null}
            {renderInlineSpans(item.content)}
          </li>
        ))}
      </ul>
    );
    listItems = [];
  };

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(`empty-${idx}`);
      return;
    }

    const headingMatch = line.match(/^#{1,3}\s+(.+)$/);
    if (headingMatch) {
      flushList(`h-${idx}`);
      blocks.push(
        <h4
          key={`h-${idx}`}
          className="text-xs sm:text-sm font-bold text-[#101D30] pt-1"
          dir="auto"
        >
          {renderInlineSpans(headingMatch[1])}
        </h4>
      );
      return;
    }

    const bulletMatch = line.match(/^[-*•]\s+(.+)$/);
    if (bulletMatch) {
      listItems.push({ ordered: false, content: bulletMatch[1] });
      return;
    }

    const orderedMatch = line.match(/^(\d+[.)])\s+(.+)$/);
    if (orderedMatch) {
      listItems.push({
        ordered: true,
        num: orderedMatch[1],
        content: orderedMatch[2],
      });
      return;
    }

    flushList(`p-${idx}`);
    blocks.push(
      <p key={`p-${idx}`} className="leading-relaxed text-slate-800" dir="auto">
        {renderInlineSpans(line)}
      </p>
    );
  });

  flushList('end');

  return <div className="space-y-2 text-xs sm:text-sm">{blocks}</div>;
};

export const LearningChatView: React.FC<LearningChatViewProps> = ({
  activeImageContext,
  activeProjectionContext,
  onClearImageContext,
  onClearProjectionContext,
  onBack,
}) => {
  const { t, language, isRtl } = useTranslation();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const isSendingRef = useRef(false);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [pendingImage, setPendingImage] = useState<PendingAttachment | null>(
    null
  );
  const [isSending, setIsSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [failedTurn, setFailedTurn] = useState<FailedTurn | null>(null);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (el) {
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    }
  }, [messages, isSending, errorMsg]);

  const resizeTextarea = (el: HTMLTextAreaElement | null) => {
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 136)}px`;
  };

  const handleAttachFile = async (file: File) => {
    setErrorMsg(null);
    try {
      const prepared = await prepareImageForUpload(file, language);
      setPendingImage({
        dataUrl: prepared.dataUrl,
        mimeType: prepared.mimeType,
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : t.chat.attachError);
    }
  };

  const executeChatRequest = async (turn: FailedTurn) => {
    if (isSendingRef.current) return;
    isSendingRef.current = true;
    setIsSending(true);
    setErrorMsg(null);
    setFailedTurn(null);

    try {
      const res = await postApiJson(
        '/api/chat',
        {
          messages: turn.historyBeforeTurn.map((m) => ({
            role: m.role,
            text: m.text,
          })),
          userMessage: turn.userMsg.text,
          imageBase64: turn.imageToSend?.dataUrl,
          mimeType: turn.imageToSend?.mimeType,
          analysisContext: activeImageContext?.analysis ?? undefined,
          projectionContext: activeProjectionContext ?? undefined,
          language,
        },
        language
      );

      let payload: { reply?: string; error?: string } = {};
      try {
        payload = await res.json();
      } catch {
        throw new Error(t.chat.failedToSend);
      }

      if (!res.ok) {
        throw new Error(payload?.error || t.chat.genericError);
      }

      const replyText = typeof payload?.reply === 'string' ? payload.reply.trim() : '';
      if (!replyText) {
        throw new Error(t.chat.genericError);
      }

      const aiMsg: ChatMessage = {
        id: `msg_${Date.now()}_a`,
        role: 'assistant',
        text: replyText,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : t.chat.genericError);
      setFailedTurn(turn);
    } finally {
      isSendingRef.current = false;
      setIsSending(false);
    }
  };

  const sendMessage = async (overrideText?: string) => {
    const textToSend = (overrideText ?? inputText).trim();
    if ((!textToSend && !pendingImage) || isSendingRef.current) return;

    // Exclude an un-answered failed turn if the user submits a new message directly
    const cleanHistory = failedTurn ? failedTurn.historyBeforeTurn : messages;

    const userMsg: ChatMessage = {
      id: `msg_${Date.now()}_u`,
      role: 'user',
      text: textToSend || t.chat.defaultImagePrompt,
      imageDataUrl: pendingImage?.dataUrl,
      mimeType: pendingImage?.mimeType,
      timestamp: new Date().toISOString(),
    };

    const imageToSend = pendingImage;
    setMessages([...cleanHistory, userMsg]);
    setInputText('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
    setPendingImage(null);

    await executeChatRequest({
      historyBeforeTurn: cleanHistory,
      userMsg,
      imageToSend,
    });
  };

  const handleRetry = () => {
    if (!failedTurn || isSendingRef.current) return;
    void executeChatRequest(failedTurn);
  };

  const handleNewChat = () => {
    if (isSendingRef.current) return;
    setMessages([]);
    setErrorMsg(null);
    setFailedTurn(null);
    setPendingImage(null);
    setInputText('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const suggestionIconMap = {
    explain: { Icon: ScanEye, badgeClass: 'bg-[#EEF3FD] text-[#6389E8]' },
    concept: { Icon: BookOpen, badgeClass: 'bg-[#E8F8F5] text-[#0F8C7D]' },
    quiz: { Icon: HelpCircle, badgeClass: 'bg-[#EEF2F7] text-[#101D30]' },
    anything: { Icon: MessageSquarePlus, badgeClass: 'bg-[#E8F8F5] text-[#20B8A6]' },
  };

  return (
    <div className="flex flex-col h-[calc(100dvh-164px)] lg:h-[calc(100dvh-132px)] min-h-[460px] max-h-[820px] gap-3">
      {/* Compact Sub-Header */}
      <div className="flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-[#101D30] hover:bg-slate-50 transition-colors shrink-0"
            aria-label={t.common.backToHome}
          >
            <ArrowLeft className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
          </button>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-bold text-[#101D30] truncate">
              {t.chat.title}
            </h1>
            <p className="text-xs text-[#64748B] truncate">{t.chat.subtitle}</p>
          </div>
        </div>

        {(messages.length > 0 || errorMsg) && (
          <button
            type="button"
            disabled={isSending}
            onClick={handleNewChat}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-[#101D30] hover:bg-slate-50 disabled:opacity-50 transition-colors min-h-[40px] whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#20B8A6]" />
            <span>{t.chat.newChat}</span>
          </button>
        )}
      </div>

      {/* Active Analysis or Positioning Guide Context Bar */}
      {(activeImageContext || activeProjectionContext) && (
        <div className="shrink-0 flex flex-wrap gap-2">
          {activeImageContext && (
            <div className="flex items-center gap-2.5 bg-white border border-[#20B8A6]/45 rounded-xl px-3 py-2 text-xs">
              <img
                src={activeImageContext.imageDataUrl}
                alt="Active analyzed context"
                referrerPolicy="no-referrer"
                className="w-8 h-8 rounded-lg object-cover bg-[#101D30]"
              />
              <div className="min-w-0">
                <p
                  className="font-semibold text-[#101D30] truncate max-w-[200px]"
                  dir="auto"
                >
                  {t.chat.contextPrefix}:{' '}
                  {activeImageContext.analysis.identifiedProjection.value}
                </p>
                <p className="text-[11px] text-[#0F8C7D]">
                  {t.chat.contextDesc}
                </p>
              </div>
              <button
                type="button"
                onClick={onClearImageContext}
                className="w-7 h-7 rounded-lg hover:bg-slate-100 flex items-center justify-center text-[#64748B]"
                aria-label="Detach image analysis context"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {activeProjectionContext && (
            <div className="flex items-center gap-2.5 bg-white border border-[#6389E8]/45 rounded-xl px-3 py-2 text-xs">
              <div className="min-w-0">
                <p className="font-semibold text-[#101D30]" dir="auto">
                  {t.chat.guidePrefix}: {activeProjectionContext.positionName}
                </p>
                <p className="text-[11px] text-[#4B72D6]">
                  {t.chat.guideDesc}
                </p>
              </div>
              <button
                type="button"
                onClick={onClearProjectionContext}
                className="w-7 h-7 rounded-lg hover:bg-slate-100 flex items-center justify-center text-[#64748B]"
                aria-label="Detach positioning guide context"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Main Conversation Pane */}
      <div
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto rounded-2xl bg-white border border-slate-200/80 p-4 sm:p-6 space-y-4"
      >
        {messages.length === 0 ? (
          /* Initial Compact Welcome Screen */
          <div className="h-full flex flex-col items-center justify-center text-center py-4 space-y-6">
            <div className="space-y-2.5 max-w-md">
              <div className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-[#101D30] text-white mx-auto shadow-sm">
                <Brain className="w-4 h-4 text-[#20B8A6]" />
                <span className="text-xs font-bold tracking-wide">
                  {t.chat.brandName}
                </span>
              </div>

              <h2 className="text-lg sm:text-xl font-bold text-[#101D30] pt-1">
                {t.chat.emptyTitle}
              </h2>
              <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">
                {t.chat.emptyDesc}
              </p>
            </div>

            {/* 4 Compact Suggestion Cards */}
            <div className="w-full max-w-xl grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-start">
              {t.chat.suggestions.map((item) => {
                const { Icon, badgeClass } = suggestionIconMap[item.id];
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={isSending}
                    onClick={() => {
                      if (item.prompt) {
                        void sendMessage(item.prompt);
                      } else {
                        textareaRef.current?.focus();
                      }
                    }}
                    className="group rounded-xl bg-[#F5F8FC] hover:bg-[#EBF1FA] border border-slate-200/70 hover:border-[#6389E8]/50 p-3.5 flex items-start gap-3 transition-colors text-start"
                  >
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${badgeClass}`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-semibold text-[#101D30] leading-snug">
                        {item.title}
                      </p>
                      <p className="text-[11px] text-[#64748B] leading-snug mt-0.5">
                        {item.desc}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          /* Active Conversation Thread */
          <div className="space-y-4">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[90%] sm:max-w-[80%] rounded-2xl px-4 py-3 space-y-2 ${
                      isUser
                        ? 'bg-[#101D30] text-white rounded-ee-sm'
                        : 'bg-[#F5F8FC] text-[#101D30] border border-slate-200/80 rounded-es-sm'
                    }`}
                  >
                    {!isUser && (
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#0F8C7D]">
                        <Brain className="w-3.5 h-3.5" />
                        <span>{t.chat.brandName}</span>
                      </div>
                    )}

                    {msg.imageDataUrl && (
                      <img
                        src={msg.imageDataUrl}
                        alt="Chat attachment"
                        referrerPolicy="no-referrer"
                        className="max-h-52 rounded-xl object-contain bg-black/20"
                      />
                    )}

                    {isUser ? (
                      <p
                        className="text-xs sm:text-sm leading-relaxed whitespace-pre-wrap"
                        dir="auto"
                      >
                        {msg.text}
                      </p>
                    ) : (
                      <FormattedAiMessage text={msg.text} />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {isSending && (
          <div className="flex justify-start">
            <div className="rounded-2xl rounded-es-sm bg-[#F5F8FC] border border-slate-200/80 px-4 py-3 flex items-center gap-2.5 text-xs font-medium text-[#64748B]">
              <Loader2 className="w-4 h-4 animate-spin text-[#20B8A6]" />
              <span>{t.chat.thinking}</span>
            </div>
          </div>
        )}

        {errorMsg && (
          <div className="rounded-xl bg-red-50 border border-red-200 p-3 flex flex-wrap items-center justify-between gap-3 text-xs text-red-800">
            <div className="flex items-start gap-2 min-w-0">
              <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span className="leading-relaxed" dir="auto">
                {errorMsg}
              </span>
            </div>

            {failedTurn && (
              <button
                type="button"
                disabled={isSending}
                onClick={handleRetry}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#101D30] text-white font-semibold hover:bg-[#1a2f4d] disabled:opacity-50 transition-colors shrink-0 min-h-[34px]"
              >
                <RefreshCw className="w-3.5 h-3.5 text-[#20B8A6]" />
                <span>{t.chat.retryBtn}</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Prominent Composer Area */}
      <div className="shrink-0 bg-white rounded-2xl border border-slate-200/90 p-2.5 sm:p-3 space-y-2 shadow-sm">
        {pendingImage && (
          <div className="flex items-center gap-2.5 px-1">
            <div className="relative inline-block">
              <img
                src={pendingImage.dataUrl}
                alt="Pending upload"
                referrerPolicy="no-referrer"
                className="w-14 h-14 rounded-xl object-cover border border-slate-200 bg-[#101D30]"
              />
              <button
                type="button"
                onClick={() => setPendingImage(null)}
                className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#101D30] text-white flex items-center justify-center shadow"
                aria-label="Remove attached image"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
            <span className="text-xs text-[#64748B]">{t.chat.imageAttached}</span>
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendMessage();
          }}
          className="flex items-end gap-2"
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void handleAttachFile(f);
              e.target.value = '';
            }}
          />

          <button
            type="button"
            disabled={isSending}
            onClick={() => fileInputRef.current?.click()}
            className="w-11 h-11 rounded-xl bg-[#F5F8FC] text-[#64748B] hover:text-[#101D30] hover:bg-slate-200/70 disabled:opacity-50 flex items-center justify-center shrink-0 transition-colors"
            aria-label={t.chat.attachAria}
            title={t.chat.attachAria}
          >
            <ImagePlus className="w-5 h-5" />
          </button>

          <textarea
            ref={textareaRef}
            rows={1}
            value={inputText}
            onChange={(e) => {
              setInputText(e.target.value);
              resizeTextarea(e.target);
            }}
            onKeyDown={(e) => {
              if (
                e.key === 'Enter' &&
                !e.shiftKey &&
                !e.nativeEvent.isComposing
              ) {
                e.preventDefault();
                void sendMessage();
              }
            }}
            placeholder={t.chat.placeholder}
            dir="auto"
            className="flex-1 min-w-0 px-3 py-2.5 text-sm text-[#101D30] placeholder:text-[#64748B] bg-transparent focus:outline-none resize-none max-h-[136px] leading-relaxed"
          />

          <button
            type="submit"
            disabled={isSending || (!inputText.trim() && !pendingImage)}
            className="w-11 h-11 rounded-xl bg-[#101D30] text-white hover:bg-[#192c47] disabled:opacity-40 flex items-center justify-center shrink-0 transition-colors"
            aria-label={t.chat.sendAria}
            title={t.chat.sendAria}
          >
            {isSending ? (
              <Loader2 className="w-4 h-4 animate-spin text-[#20B8A6]" />
            ) : (
              <Send
                className={`w-4 h-4 text-[#20B8A6] ${isRtl ? '-scale-x-100' : ''}`}
              />
            )}
          </button>
        </form>

        <p className="hidden sm:block text-[11px] text-[#64748B] px-1">
          {t.chat.hintEnter}
        </p>
      </div>
    </div>
  );
};
