import React, {
  useState,
  useRef,
  useEffect,
} from "react";

import ReactMarkdown from "react-markdown";
import { sendchat } from "../api";

function Chat() {
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] =
    useState("");
  const [isLoading, setIsLoading] =
    useState(false);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const query = inputValue.trim();

    if (!query || isLoading) {
      return;
    }

    const userMessage = {
      text: query,
      isUser: true,
    };

    setMessages((prev) => [
      ...prev,
      userMessage,
    ]);

    setInputValue("");
    setIsLoading(true);

    try {
      const token = localStorage.getItem(
        "fittrack-app-token"
      );

      if (!token) {
        throw new Error(
          "Authentication token not found"
        );
      }

      const response = await sendchat(
        token,
        {
          query,
        }
      );

      const botMessage = {
        text:
          response.data.response ||
          "I could not generate a response.",
        isUser: false,

        // RAG sources returned by backend
        sources:
          response.data.sources || [],
      };

      setMessages((prev) => [
        ...prev,
        botMessage,
      ]);
    } catch (error) {
      console.error(
        "Chat error:",
        error
      );

      const errorMessage = {
        text:
          error?.response?.data?.message ||
          "Sorry, I'm having trouble answering right now. Please try again.",
        isUser: false,
        isError: true,
        sources: [],
      };

      setMessages((prev) => [
        ...prev,
        errorMessage,
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="chat-container">
      {/* HEADER */}

      <div className="chat-header">
        <div>
          <h3>FitTrack AI</h3>
          <span className="chat-subtitle">
            Personalized fitness assistant
          </span>
        </div>

        <div className="status-indicator"></div>
      </div>

      {/* MESSAGES */}

      <div className="chat-messages">
        {messages.length === 0 ? (
          <div className="empty-state">
            <div className="welcome-bubble">
              <h4>Hello! 👋</h4>

              <p>
                Ask me about your workouts,
                progress, recovery, fitness or
                nutrition.
              </p>

              <p className="rag-note">
                Answers can use your workout
                history and FitTrack knowledge
                base.
              </p>
            </div>
          </div>
        ) : (
          messages.map(
            (msg, index) => (
              <div
                key={index}
                className={`message-bubble ${
                  msg.isUser
                    ? "user"
                    : "bot"
                } ${
                  msg.isError
                    ? "error-message"
                    : ""
                }`}
              >
                {msg.isUser ? (
                  <span>{msg.text}</span>
                ) : (
                  <>
                    {/* Render Gemini markdown */}

                    <div className="bot-response">
                      <ReactMarkdown>
                        {msg.text}
                      </ReactMarkdown>
                    </div>

                    {/* RAG SOURCES */}

                    {msg.sources &&
                      msg.sources.length >
                        0 && (
                        <div className="rag-sources">
                          <div className="sources-title">
                            Sources
                          </div>

                          {msg.sources.map(
                            (
                              source,
                              sourceIndex
                            ) => (
                              <div
                                className="source-card"
                                key={
                                  sourceIndex
                                }
                              >
                                <div className="source-name">
                                  {
                                    source.title
                                  }
                                </div>

                                <div className="source-meta">
                                  {source.category &&
                                    `Category: ${source.category}`}

                                  {source.score !=
                                    null && (
                                    <>
                                      {" • "}
                                      Match:{" "}
                                      {(
                                        source.score *
                                        100
                                      ).toFixed(
                                        1
                                      )}
                                      %
                                    </>
                                  )}
                                </div>

                                {source.source && (
                                  <div className="source-origin">
                                    {
                                      source.source
                                    }
                                  </div>
                                )}
                              </div>
                            )
                          )}
                        </div>
                      )}
                  </>
                )}
              </div>
            )
          )
        )}

        {/* TYPING INDICATOR */}

        {isLoading && (
          <div className="message-bubble bot">
            <div className="typing-label">
              FitTrack AI is thinking
            </div>

            <div className="typing-indicator">
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* INPUT */}

      <form
        onSubmit={handleSubmit}
        className="chat-input-area"
      >
        <input
          type="text"
          value={inputValue}
          onChange={(e) =>
            setInputValue(
              e.target.value
            )
          }
          placeholder="Ask about your fitness progress..."
          disabled={isLoading}
        />

        <button
          type="submit"
          disabled={
            !inputValue.trim() ||
            isLoading
          }
        >
          <i className="send-icon">
            ➤
          </i>
        </button>
      </form>
    </div>
  );
}

export default Chat;