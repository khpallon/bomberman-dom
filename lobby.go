package main

import (
	"encoding/json"
	"fmt"
	"strings"
	"time"
)

var waitTimer *time.Timer
var startTimer *time.Timer

var waitTimerTime time.Duration = 3 * time.Second
var startTimerTime time.Duration = 3 * time.Second

func Login(u *User, data string) {
	data = strings.Trim(data, " ")
	if u.Status != STATUS_CONNECTING {
		u.SendMessage(Message{
			Type: TYPE_KICKED,
			Data: "You are already connected, go away, stop spamming me",
		})
		u.Conn.Close()
		removeUser(u)
		return
	}
	if data == "" {
		u.SendMessage(Message{
			Type: TYPE_KICKED,
			Data: "Can't join with an empty nickname",
		})
		u.Conn.Close()
		removeUser(u)
		return
	}
	if gameState == STATE_GAME {
		u.SendMessage(Message{
			Type: TYPE_KICKED,
			Data: "Game is ongoing, try again later",
		})
		u.Conn.Close()
		removeUser(u)
		return
	}
	if PlayerCount() == 4 {
		u.SendMessage(Message{
			Type: TYPE_KICKED,
			Data: "Max player count reached, try again later",
		})
		u.Conn.Close()
		removeUser(u)
		return
	}

	for _, i := range users {
		if i.Nickname == data {
			u.SendMessage(Message{
				Type: TYPE_KICKED,
				Data: "Username already taken",
			})
			u.Conn.Close()
			removeUser(u)
			return
		}
	}
	for _, i := range users {
		if i.Status == STATUS_LOBBY {
			joined := Message{
				Type: TYPE_USERCONNECTED,
				Data: i.Nickname,
			}
			u.SendMessage(joined)
		}
	}

	u.Nickname = data
	u.Status = STATUS_LOBBY
	response := Message{
		Type: TYPE_LOGINSUCCESS,
		Data: "",
	}
	u.SendMessage(response)

	joined := Message{
		Type: TYPE_USERCONNECTED,
		Data: data,
	}
	Broadcast(joined)
	PlayerCountChanged()
}

func Chat(u *User, text string) {
	message := ChatMessage{
		User:    u.Nickname,
		Message: text,
	}
	data, _ := json.Marshal(message)
	Broadcast(Message{
		Type: TYPE_CHATMESSAGE,
		Data: string(data),
	})
	fmt.Println(text)
}

func waitForWaitTimer() {
	<-waitTimer.C
	fmt.Println("Wait timer ran out")
	waitTimer.Stop()
	startStartTimer()
}

func waitForStartTimer() {
	<-startTimer.C
	fmt.Println("Start timer ran out")
	waitTimer.Stop()
	gameState = STATE_GAME
	startGame()
}

func startWaitTimer() {
	gameState = STATE_WAITING
	fmt.Println("Starting wait timer")
	waitTimer = time.NewTimer(waitTimerTime)
	go waitForWaitTimer()

	Broadcast(Message{
		Type: TYPE_WAITTIMER,
		Data: fmt.Sprint(waitTimerTime),
	})
}

func cancelWaitTimer() {
	fmt.Println("Stopping wait timer")
	waitTimer.Stop()

	Broadcast(Message{
		Type: TYPE_WAITTIMER,
		Data: "-1",
	})
}

func cancelStartTimer() {
	fmt.Println("Stopping start timer")
	startTimer.Stop()

	Broadcast(Message{
		Type: TYPE_STARTTIMER,
		Data: "-1",
	})
}

func startStartTimer() {
	gameState = STATE_STARTING
	fmt.Println("Starting start timer")
	startTimer = time.NewTimer(startTimerTime)
	go waitForStartTimer()

	Broadcast(Message{
		Type: TYPE_STARTTIMER,
		Data: fmt.Sprint(startTimerTime),
	})
}

func PlayerCountChanged() {
	count := PlayerCount()
	if gameState == STATE_LOBBY && count == 3 {
		startWaitTimer()

	} else if gameState == STATE_WAITING && count < 3 {
		gameState = STATE_LOBBY
		cancelWaitTimer()
	} else if gameState == STATE_STARTING && count < 4 {
		cancelStartTimer()
		if count == 3 {
			startWaitTimer()
		} else {
			gameState = STATE_LOBBY
		}

	} else if gameState == STATE_GAME && count == 1 {
		//everyone left, someone won
	} else if gameState == STATE_WAITING && count > 3 {
		cancelWaitTimer()
		startStartTimer()
	}
}
