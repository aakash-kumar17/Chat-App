import { useState, useEffect, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import { userService, messageService } from "../services/apiService";
import io from "socket.io-client";
import "../styles/Chat.css";

export default function Chat() {
  const { user: currentUser } = useAuth();
  const [usersList, setUsersList] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [messages, setMessages] = useState({});
  const [messageInput, setMessageInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [onlineUsers, setOnlineUsers] = useState(new Set());
  const [typingUsers, setTypingUsers] = useState(new Set());
  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);

  // Initialize Socket.io connection
  useEffect(() => {
    if (!currentUser || !currentUser._id) return;

    const token = localStorage.getItem("authToken");
    if (!token) return;

    socketRef.current = io("http://localhost:5000", {
      auth: { token },
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 5,
    });

    socketRef.current.on("connect", () => {
      console.log("✅ Socket connected:", socketRef.current.id);
      socketRef.current.emit("setup", currentUser._id);
    });

    socketRef.current.on("connect_error", (error) => {
      console.error("❌ Socket connection error:", error);
    });

    socketRef.current.on("userOnline", (userId) => {
      console.log("🟢 User online:", userId);
      setOnlineUsers((prev) => new Set([...prev, userId]));
      setUsersList((prev) =>
        prev.map((u) => (u._id === userId ? { ...u, isOnline: true } : u)),
      );
    });

    socketRef.current.on("userOffline", (userId) => {
      console.log("🔴 User offline:", userId);
      setOnlineUsers((prev) => {
        const updated = new Set(prev);
        updated.delete(userId);
        return updated;
      });
      setUsersList((prev) =>
        prev.map((u) => (u._id === userId ? { ...u, isOnline: false } : u)),
      );
    });

    socketRef.current.on("receiveMessage", (message) => {
      console.log("📩 Message received:", message);
      setMessages((prev) => ({
        ...prev,
        [message.sender._id]: [...(prev[message.sender._id] || []), message],
      }));
    });

    socketRef.current.on("messageSent", (message) => {
      console.log("✅ Message saved to server:", message);
      // Replace temporary message with the server version  
      setMessages((prev) => ({
        ...prev,
        [selectedUserId]: (prev[selectedUserId] || []).map(m =>
          m._id.includes('temp_') ? { ...message, _id: message._id } : m
        ),
      }));
    });

    socketRef.current.on("userTyping", (data) => {
      console.log("⌨️ User typing:", data.senderId);
      setTypingUsers((prev) => new Set([...prev, data.senderId]));
    });

    socketRef.current.on("userStopTyping", (data) => {
      console.log("🛑 User stopped typing:", data.senderId);
      setTypingUsers((prev) => {
        const updated = new Set(prev);
        updated.delete(data.senderId);
        return updated;
      });
    });

    socketRef.current.on("error", (error) => {
      console.error("❌ Socket error:", error);
    });

    socketRef.current.on("disconnect", () => {
      console.log("🔌 Socket disconnected");
    });

    return () => {
      socketRef.current?.disconnect();
    };
  }, [currentUser._id, selectedUserId]);

  // Fetch users list
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        const response = await userService.getAllUsers();
        setUsersList(response);
        if (response.length > 0) {
          setSelectedUserId(response[0]._id);
        }
      } catch (err) {
        setError("Failed to load users");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  // Fetch chat history when selected user changes
  useEffect(() => {
    if (!selectedUserId) return;

    const fetchChatHistory = async () => {
      try {
        const response = await messageService.getChatHistory(selectedUserId);
        setMessages((prev) => ({
          ...prev,
          [selectedUserId]: response,
        }));
      } catch (err) {
        console.error("Failed to load chat history:", err);
      }
    };

    fetchChatHistory();
  }, [selectedUserId]);

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const selectedUser = usersList.find((u) => u._id === selectedUserId);
  const currentMessages = messages[selectedUserId] || [];
  const filteredUsers = usersList.filter(
    (user) =>
      user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!messageInput.trim() || !selectedUserId) return;

    try {
      const tempId = `temp_${Date.now()}`;
      const messageText = messageInput; // Store the message before clearing
      
      // Add message to local state immediately for better UX
      const newMessage = {
        _id: tempId,
        sender: { _id: currentUser._id, username: currentUser.username },
        receiver: { _id: selectedUserId },
        message: messageText,
        createdAt: new Date(),
      };
      
      setMessages((prev) => ({
        ...prev,
        [selectedUserId]: [...(prev[selectedUserId] || []), newMessage],
      }));
      
      setMessageInput("");
      console.log("📤 Sending message via Socket.io:", newMessage);

      // Emit message to server with the actual message text
      socketRef.current?.emit("sendMessage", {
        senderId: currentUser._id,
        receiverId: selectedUserId,
        message: messageText, // Use the stored text, not the cleared input
        clientTempId: tempId
      });

      // Stop typing indicator
      socketRef.current?.emit("stopTyping", { receiverId: selectedUserId });
    } catch (err) {
      console.error("❌ Failed to send message:", err);
    }
  };

  const handleTyping = () => {
    if (selectedUserId) {
      socketRef.current?.emit("typing", { receiverId: selectedUserId });
    }
  };

  const handleMessageInputChange = (e) => {
    setMessageInput(e.target.value);
    handleTyping();
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  return (
    <div className="chat-container">
      {/* Left Sidebar */}
      <aside className="chat-sidebar">
        {/* User Profile Section */}
        <div className="sidebar-profile">
          <div className="profile-avatar">👤</div>
          <div className="profile-info">
            <p className="profile-name">{currentUser?.username || "User"}</p>
            <p className="profile-email">
              {currentUser?.email || "email@example.com"}
            </p>
          </div>
        </div>

        {/* Search Section */}
        <div className="sidebar-search">
          <input
            type="text"
            placeholder="Search users..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
        </div>

        {/* Users List */}
        <div className="users-list">
          {loading ? (
            <div
              style={{ padding: "1rem", textAlign: "center", color: "#9ca3af" }}
            >
              Loading users...
            </div>
          ) : error ? (
            <div style={{ padding: "1rem", color: "#ef4444" }}>{error}</div>
          ) : filteredUsers.length === 0 ? (
            <div
              style={{ padding: "1rem", textAlign: "center", color: "#9ca3af" }}
            >
              No users found
            </div>
          ) : (
            filteredUsers.map((user) => (
              <div
                key={user._id}
                className={`user-item ${selectedUserId === user._id ? "active" : ""}`}
                onClick={() => setSelectedUserId(user._id)}
              >
                <div className="user-avatar">👤</div>
                <div className="user-details">
                  <p className="user-name">{user.username}</p>
                  <p className="user-last-message">{user.email}</p>
                </div>
                <div
                  className={`online-indicator ${user.isOnline ? "online" : "offline"}`}
                />
              </div>
            ))
          )}
        </div>
      </aside>

      {/* Right Main Section */}
      <main className="chat-main">
        {selectedUser ? (
          <>
            {/* Chat Header */}
            <header className="chat-header">
              <div className="chat-header-info">
                <h2 className="chat-user-name">{selectedUser.username}</h2>
                <p
                  className={`chat-user-status ${selectedUser.isOnline ? "online" : "offline"}`}
                >
                  {selectedUser.isOnline ? "Active now" : "Offline"}
                </p>
              </div>
              <div className="chat-header-actions">
                <button className="header-action-btn" title="Call">
                  📞
                </button>
                <button className="header-action-btn" title="Info">
                  ℹ️
                </button>
              </div>
            </header>

            {/* Messages Area */}
            <div className="messages-container">
              {currentMessages.map((message) => (
                <div
                  key={message._id}
                  className={`message ${message.sender._id === currentUser._id ? "message-out" : "message-in"}`}
                >
                  <div className="message-bubble">
                    <p className="message-text">{message.message}</p>
                    <span className="message-time">
                      {formatTime(message.createdAt)}
                    </span>
                  </div>
                </div>
              ))}
              {typingUsers.has(selectedUserId) && (
                <div className="message message-in">
                  <div className="message-bubble">
                    <p className="message-text" style={{ color: "#9ca3af" }}>
                      typing...
                    </p>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Message Input */}
            <form
              className="message-input-container"
              onSubmit={handleSendMessage}
            >
              <input
                type="text"
                placeholder="Type a message..."
                value={messageInput}
                onChange={handleMessageInputChange}
                className="message-input"
              />
              <button
                type="submit"
                className="send-button"
                title="Send message"
              >
                ➤
              </button>
            </form>
          </>
        ) : (
          <div className="empty-chat">
            <p>Select a user to start chatting</p>
          </div>
        )}
      </main>
    </div>
  );
}
