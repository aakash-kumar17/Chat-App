import io from 'socket.io-client'

let socket = null

export const initSocket = (token) => {
  if (socket) return socket

  socket = io('http://localhost:5000', {
    auth: { token },
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    reconnectionAttempts: 5
  })

  return socket
}

export const getSocket = () => socket

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect()
    socket = null
  }
}

export const emitSetup = (userId) => {
  if (socket) {
    socket.emit('setup', userId)
  }
}

export const emitSendMessage = (data) => {
  if (socket) {
    socket.emit('sendMessage', data)
  }
}

export const emitTyping = (data) => {
  if (socket) {
    socket.emit('typing', data)
  }
}

export const emitStopTyping = (data) => {
  if (socket) {
    socket.emit('stopTyping', data)
  }
}

export const onReceiveMessage = (callback) => {
  if (socket) {
    socket.on('receiveMessage', callback)
  }
}

export const onUserOnline = (callback) => {
  if (socket) {
    socket.on('userOnline', callback)
  }
}

export const onUserOffline = (callback) => {
  if (socket) {
    socket.on('userOffline', callback)
  }
}

export const onUserTyping = (callback) => {
  if (socket) {
    socket.on('userTyping', callback)
  }
}

export const onUserStopTyping = (callback) => {
  if (socket) {
    socket.on('userStopTyping', callback)
  }
}

export const offReceiveMessage = () => {
  if (socket) {
    socket.off('receiveMessage')
  }
}

export const offUserOnline = () => {
  if (socket) {
    socket.off('userOnline')
  }
}

export const offUserOffline = () => {
  if (socket) {
    socket.off('userOffline')
  }
}

export const offUserTyping = () => {
  if (socket) {
    socket.off('userTyping')
  }
}

export const offUserStopTyping = () => {
  if (socket) {
    socket.off('userStopTyping')
  }
}
