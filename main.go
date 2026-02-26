package main

import (
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"time"

	"github.com/gorilla/websocket"
)

var upgrader = websocket.Upgrader{
	ReadBufferSize:  1024,
	WriteBufferSize: 1024,
}

var pingTime = time.Second

var users []*User

var gameState int = STATE_LOBBY

func main() {

	http.Handle("/", http.FileServer(http.Dir("frontend")))
	http.HandleFunc("/ws", ws)

	log.Printf("Serving localhost:8080")
	log.Fatal(http.ListenAndServe(":8080", nil))
}

func ws(w http.ResponseWriter, r *http.Request) {
	conn, _ := upgrader.Upgrade(w, r, nil)
	user := User{
		Conn:   conn,
		Status: STATUS_CONNECTING,
	}
	users = append(users, &user)
	conn.SetReadDeadline(time.Now().Add(pingTime))
	conn.SetPongHandler(func(string) error { conn.SetReadDeadline(time.Now().Add(pingTime)); return nil })
	go user.Ping()
	for {
		// Read message from browser
		msgType, msg, err := conn.ReadMessage()
		if err != nil {
			fmt.Println(err)
			removeUser(&user)
			return
		}
		if msgType == 1 {
			var message Message
			err := json.Unmarshal(msg, &message)
			if err != nil {
				fmt.Println("Error parsing message: ", err)
				fmt.Println(string(msg))
			} else {
				user.ReadMessage(message)
			}
		}

	}
}

func (u *User) Ping() {
	ticker := time.NewTicker((pingTime * 9) / 10)
	defer func() {
		ticker.Stop()
		u.Conn.Close()
	}()
	for {
		select {
		case <-ticker.C:
			if err := u.Conn.WriteMessage(websocket.PingMessage, []byte{}); err != nil {
				return
			}
		}
	}
}

func removeUser(s *User) {
	k := -1
	for i, u := range users {
		if u == s {
			k = i
			break
		}
	}
	if len(users) == 1 {
		users = []*User{}
	} else if k != -1 {
		users = append(users[:k], users[k+1:]...)
	}
	left := Message{
		Type: TYPE_USERDISCONNECTED,
		Data: s.Nickname,
	}
	fmt.Println(s.Nickname, "left")
	if s.Status != STATUS_CONNECTING {
		Broadcast(left)
	}
	if s.Status == STATUS_GAME {
		for _, p := range gamePlayers {

			if p.Name == s.Nickname {
				livesData, _ := json.Marshal(LivesNotification{
					Name:  p.Name,
					Lives: 0,
				})
				Broadcast(Message{
					Type: TYPE_LIVES,
					Data: string(livesData),
				})

				removePlayer(p)

			}
		}

	}
	s.Status = STATUS_DISCONNECTED

	PlayerCountChanged()
}

func PlayerCount() int {
	count := 0
	for _, p := range users {
		if p.Status != STATUS_CONNECTING && p.Status != STATUS_DISCONNECTED {
			count++
		}
	}
	return count
}

func (u *User) ReadMessage(msg Message) {
	switch msg.Type {
	case TYPE_LOGIN:
		Login(u, msg.Data)
	case TYPE_CHATMESSAGE:
		Chat(u, msg.Data)
	case TYPE_POSITION:
		var position []float32
		json.Unmarshal([]byte(msg.Data), &position)
		UpdatePosition(u.Nickname, position)
	case TYPE_BOMB:
		var data []int
		json.Unmarshal([]byte(msg.Data), &data)
		createBomb(data[0], data[1], data[2])
	}

}

func (u *User) SendMessage(msg Message) {
	u.Mu.Lock()
	data, _ := json.Marshal(msg)
	u.Conn.WriteMessage(1, data)
	u.Mu.Unlock()
}

func Broadcast(msg Message) {
	for _, i := range users {
		if i.Status != STATUS_CONNECTING && i.Status != STATUS_DISCONNECTED {
			i.SendMessage(msg)
		}
	}
}
