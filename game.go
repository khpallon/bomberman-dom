package main

import (
	"encoding/json"
	"fmt"
	"math"
	"math/rand/v2"
	"time"
)

const TILE_WALL = 0
const TILE_BOX = 1
const TILE_AIR = 2

var gameMap []int

var bombTime time.Duration = time.Second * 3

var tileSize float32 = 32
var startPositions [4][2]int = [4][2]int{
	{1, 1},
	{1, 13},
	{13, 13},
	{13, 1},
}

type PlayerPosition struct {
	Player string
	X      float32
	Y      float32
}

type InitialGameState struct {
	Map      []int
	StartPos [2]int
}

type GamePlayer struct {
	Name  string
	X     float32
	Y     float32
	Lives int
}

type LivesNotification struct {
	Name  string
	Lives int
}

var gamePlayers []*GamePlayer = make([]*GamePlayer, 0)

func startGame() {
	gameMap = randomMap()
	count := 0
	for _, u := range users {
		if u.Status != STATUS_LOBBY {
			continue
		}
		u.Status = STATUS_GAME
		gamePlayer := GamePlayer{
			Name:  u.Nickname,
			X:     float32(startPositions[count][0]) * tileSize,
			Y:     float32(startPositions[count][0]) * tileSize,
			Lives: 3,
		}
		gamePlayers = append(gamePlayers, &gamePlayer)

		data, _ := json.Marshal(InitialGameState{
			Map:      gameMap,
			StartPos: startPositions[count],
		})
		u.SendMessage(Message{
			Type: TYPE_GAMESTART,
			Data: string(data),
		})
		count += 1
	}

}

func createBomb(explosionSize int, x int, y int) {
	bombData, _ := json.Marshal([]int{x, y})
	Broadcast(Message{
		Type: TYPE_BOMB,
		Data: string(bombData),
	})
	time.AfterFunc(bombTime, func() {
		tiles := explodedTiles(x, y, explosionSize)
		powerups := map[int]int{}
		for _, t := range tiles {
			if gameMap[t] == TILE_BOX && rand.IntN(6) == 0 {
				powerups[t] = rand.IntN(3)
			}
			gameMap[t] = TILE_AIR
		}
		explodeData, _ := json.Marshal(tiles)
		Broadcast(Message{
			Type: TYPE_EXPLOSION,
			Data: string(explodeData),
		})
		powerupData, _ := json.Marshal(powerups)
		Broadcast(Message{
			Type: TYPE_POWERUPS,
			Data: string(powerupData),
		})
		for _, t := range tiles {
			for _, p := range gamePlayers {
				px := math.Floor(float64((p.X + tileSize/2.0) / tileSize))
				py := math.Floor(float64((p.Y + tileSize/2.0) / tileSize))
				pt := int(py*15 + px)
				if t == pt {
					p.Lives -= 1
					livesData, _ := json.Marshal(LivesNotification{
						Name:  p.Name,
						Lives: p.Lives,
					})
					Broadcast(Message{
						Type: TYPE_LIVES,
						Data: string(livesData),
					})
					if p.Lives <= 0 {
						removePlayer(p)
					}

				}
			}
		}
	})
}

func checkWin() {
	if len(gamePlayers) == 1 {
		Broadcast(Message{
			Type: TYPE_GAMEEND,
			Data: gamePlayers[0].Name,
		})
		reset()
	}
}

func reset() {
	gamePlayers = []*GamePlayer{}
	gameState = STATE_LOBBY
	for _, u := range users {
		u.Conn.Close()
		removeUser(u)
	}
	fmt.Println("Game joever")
}

func removePlayer(p *GamePlayer) {
	k := -1
	for i, u := range gamePlayers {
		if u == p {
			k = i
			break
		}
	}
	gamePlayers = append(gamePlayers[:k], gamePlayers[k+1:]...)
	checkWin()
}

func explodedTiles(x int, y int, size int) []int {
	tiles := make([]int, 1)
	tiles[0] = y*15 + x

	for up := 1; up < size+1; up++ {
		if gameMap[(y-up)*15+x] == TILE_WALL {
			break
		}
		tiles = append(tiles, (y-up)*15+x)
		if gameMap[(y-up)*15+x] == TILE_BOX {
			break
		}
	}
	for down := 1; down < size+1; down++ {
		if gameMap[(y+down)*15+x] == TILE_WALL {
			break
		}
		tiles = append(tiles, (y+down)*15+x)
		if gameMap[(y+down)*15+x] == TILE_BOX {
			break
		}
	}
	for left := 1; left < size+1; left++ {
		if gameMap[(y)*15+x-left] == TILE_WALL {
			break
		}
		tiles = append(tiles, (y)*15+x-left)
		if gameMap[(y)*15+x-left] == TILE_BOX {
			break
		}
	}
	for right := 1; right < size+1; right++ {
		if gameMap[(y)*15+x+right] == TILE_WALL {
			break
		}
		tiles = append(tiles, (y)*15+x+right)
		if gameMap[(y)*15+x+right] == TILE_BOX {
			break
		}
	}
	return tiles
}

func UpdatePosition(player string, position []float32) {
	for _, p := range gamePlayers {

		if p.Name == player {

			p.X = position[0]
			p.Y = position[1]
		}
	}

	data, _ := json.Marshal(PlayerPosition{
		Player: player,
		X:      position[0],
		Y:      position[1],
	})

	Broadcast(Message{
		Type: TYPE_POSITION,
		Data: string(data),
	})
}

func randomMap() []int {
	newMap := make([]int, 15*15)
	for x := 0; x < 15; x++ {
		for y := 0; y < 15; y++ {
			if x == 0 || x == 14 || y == 0 || y == 14 { //Borders
				newMap[y*15+x] = TILE_WALL
			} else if x%2 == 0 && y%2 == 0 { //Midwalls
				newMap[y*15+x] = TILE_WALL
			} else {
				cx := int(math.Abs(float64(x - 7)))
				cy := int(math.Abs(float64(y - 7)))
				if cx < 5 || cy < 5 {
					if rand.IntN(4) == 0 {
						newMap[y*15+x] = TILE_AIR
					} else {
						newMap[y*15+x] = TILE_BOX
					}
				} else {
					newMap[y*15+x] = TILE_AIR
				}
			}
		}
	}
	return newMap
}
