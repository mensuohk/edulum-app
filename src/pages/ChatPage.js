import React, { useState, useEffect } from "react";
import axios from "axios";

const ChatPage = () => {
  const [parents, setParents] = useState([]); // Sidebar list
  const [searchQuery, setSearchQuery] = useState(""); // Search input for parents
  const [selectedParent, setSelectedParent] = useState(null); // Currently chatting with
  const [messages, setMessages] = useState([]); // Chat messages
  const [newMessage, setNewMessage] = useState(""); // New message input

  // Fetch parents (sidebar data) on page load
  useEffect(() => {
    const fetchParents = async () => {
      try {
        const response = await axios.get("http://localhost:3000/chat/users/parents", {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });
        setParents(response.data);
      } catch (error) {
        console.error("Error fetching parents:", error);
      }
    };
    fetchParents();
  }, []);

  // Fetch messages when a parent is selected
  useEffect(() => {
    if (selectedParent) {
      fetchMessages();
      const interval = setInterval(fetchMessages, 60000); // Poll every minute
      return () => clearInterval(interval);
    }
  }, [selectedParent]);

  const fetchMessages = async () => {
    try {
      const response = await axios.get(
        `http://localhost:3000/chat/messages?chatWithEmail=${selectedParent.email}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      setMessages(response.data);
    } catch (error) {
      console.error("Error fetching messages:", error);
    }
  };

  const handleSendMessage = async () => {
    if (newMessage.trim() === "") return;

    try {
      await axios.post(
        "http://localhost:3000/chat/send",
        {
          recipientEmail: selectedParent.email,
          message: newMessage,
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      setNewMessage("");
      fetchMessages(); // Update chat immediately
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  // Filter parents based on search query
  const filteredParents = parents.filter((parent) =>
    parent.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="w-1/3 bg-white shadow-md p-4 flex flex-col">
        <h2 className="text-xl font-bold mb-4">Parents</h2>

        {/* Search bar */}
        <input
          type="text"
          placeholder="Search parents..."
          className="mb-4 p-2 border border-gray-300 rounded"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />

        {/* Parent list */}
        <ul className="overflow-y-auto flex-grow">
          {filteredParents.length === 0 ? (
            <p className="text-gray-500">No parents found</p>
          ) : (
            filteredParents.map((parent) => (
              <li
                key={parent.id}
                className={`p-3 mb-2 cursor-pointer rounded-md transition ${
                  selectedParent?.id === parent.id
                    ? "bg-yellow-100 font-bold"
                    : "hover:bg-gray-100"
                }`}
                onClick={() => setSelectedParent(parent)}
              >
                {parent.name}
              </li>
            ))
          )}
        </ul>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col p-6">
        {selectedParent ? (
          <>
            {/* Chat Header */}
            <div className="bg-white shadow-md p-4 rounded-md mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold">{selectedParent.name}</h3>
                <p className="text-sm text-gray-500">{selectedParent.email}</p>
              </div>
            </div>

            {/* Message List */}
            <div className="flex-1 bg-white shadow-md p-4 mb-4 rounded-md overflow-y-auto">
              {messages.length === 0 ? (
                <p className="text-gray-500 text-center mt-10">No messages yet</p>
              ) : (
                messages.map((msg, index) => (
                  <div
                    key={index}
                    className={`mb-4 max-w-lg ${
                      msg.sender === localStorage.getItem("email")
                        ? "ml-auto text-right"
                        : "mr-auto text-left"
                    }`}
                  >
                    <div
                      className={`inline-block p-3 rounded-lg ${
                        msg.sender === localStorage.getItem("email")
                          ? "bg-yellow-100 text-gray-800"
                          : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      <p>{msg.message}</p>
                      <span className="text-xs text-gray-500">
                        {new Date(msg.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Input Area */}
            <div className="flex items-center">
              <input
                type="text"
                className="flex-grow p-3 border border-gray-300 rounded-l-lg"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Type your message..."
              />
              <button
                className="bg-yellow-600 text-white px-6 py-3 rounded-r-lg transition hover:bg-yellow-700"
                onClick={handleSendMessage}
              >
                Send
              </button>
            </div>
          </>
        ) : (
          <p className="text-gray-500 text-center mt-10">
            Select a parent to start chatting.
          </p>
        )}
      </div>
    </div>
  );
};

export default ChatPage;
