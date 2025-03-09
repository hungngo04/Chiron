"use client";

import React from "react";
import styles from "@/components/ui/student/chat-with-docs/ChatWithDocs.module.css";
import PDFContainer from "../../common/pdf-viewer/PDFContainer";
import ChatContainer from "../../common/pdf-viewer/ChatContainer";
import { useChatState } from "../../../../hooks/useChatState";
import { usePdfState } from "../../../../hooks/usePdfState";

const ChatWithDocs: React.FC = () => {
  const {
    chatThreadId,
    messages,
    errorMessage,
    handleSendMessage,
    handleNewChat,
  } = useChatState();

  const {
    pdfUrl,
    originalFileName,
    highlightAreas,
    pageJumpNumber,
    jumpTrigger,
    handleSourceClick,
    handlePageSizeChange,
    resetPdfState,
  } = usePdfState();

  // Call resetPdfState when starting a new chat
  const handleNewChatWithReset = () => {
    resetPdfState();
    handleNewChat();
  };

  // Wrapper for handleSourceClick that passes the messages
  const handleSourceClickWithMessages = (sourceIndex: number, messageId: number) => {
    handleSourceClick(sourceIndex, messageId, messages);
  };

  return (
    <div className={`${styles.container} ${!pdfUrl ? styles.noPdf : ''}`}>
      {errorMessage && <div className={styles.error}>{errorMessage}</div>}

      {pdfUrl && (
        <PDFContainer
          pdfUrl={pdfUrl}
          originalFileName={originalFileName}
          highlightAreas={highlightAreas}
          pageJumpNumber={pageJumpNumber}
          jumpTrigger={jumpTrigger}
          onPageSizeChange={handlePageSizeChange}
        />
      )}

      {pdfUrl && (
        <div className={styles.divider}></div>
      )}

      <ChatContainer
        messages={messages}
        onSendMessage={handleSendMessage}
        onSourceClick={handleSourceClickWithMessages}
        onNewChat={handleNewChatWithReset}
        threadId={chatThreadId}
        fullWidth={!pdfUrl}
      />
    </div>
  );
};

export default ChatWithDocs;
