package main

import (
	"sync"

	"github.com/gorilla/websocket"
)

const STATUS_DISCONNECTED = -1
const STATUS_CONNECTING = 0
const STATUS_LOBBY = 1
const STATUS_GAME = 2

const TYPE_LOGIN = 0
const TYPE_LOGINSUCCESS = 1
const TYPE_KICKED = 2
const TYPE_USERCONNECTED = 3
const TYPE_USERDISCONNECTED = 4
const TYPE_CHATMESSAGE = 5
const TYPE_WAITTIMER = 6
const TYPE_STARTTIMER = 7
const TYPE_GAMESTART = 8
const TYPE_POSITION = 9
const TYPE_BOMB = 10
const TYPE_EXPLOSION = 11
const TYPE_LIVES = 12
const TYPE_GAMEEND = 13
const TYPE_POWERUPS = 14

const STATE_LOBBY = 0
const STATE_WAITING = 1
const STATE_STARTING = 2
const STATE_GAME = 3

type ChatMessage struct {
	User    string
	Message string
}

type Message struct {
	Type int
	Data string
}

type User struct {
	Nickname string
	Conn     *websocket.Conn
	Status   int
	Mu       sync.Mutex
}
